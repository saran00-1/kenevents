import express from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { query, getOne, transaction } from '../config/db.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { sendGiftCardEmail } from '../utils/email.js';
import { logAdminAction } from '../utils/audit.js';

const router = express.Router();

const isRazorpayConfigured = () => {
  const id = process.env.RAZORPAY_KEY_ID || '';
  const secret = process.env.RAZORPAY_KEY_SECRET || '';
  return Boolean(id && secret && !id.includes('placeholder') && !secret.includes('placeholder'));
};

const getRazorpay = () =>
  new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });

const generateGiftCardCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const seg = () =>
    Array.from(crypto.randomBytes(4))
      .map((b) => chars[b % chars.length])
      .join('');
  return `KENS-${seg()}-${seg()}-${seg()}`;
};

// GET /api/gift-cards/config — public amounts, designs, rules & payment availability
router.get('/config', async (req, res) => {
  try {
    const [settingsRow, designs] = await Promise.all([
      getOne("SELECT value FROM gift_card_settings WHERE key = 'config'"),
      query('SELECT * FROM gift_card_designs WHERE is_active = TRUE ORDER BY sort_order ASC, id ASC'),
    ]);
    res.json({
      success: true,
      data: {
        config: settingsRow?.value || {
          amounts: [250, 500, 1000, 2000],
          expiryDays: 365,
          minOrderToRedeem: 0,
          allowPartialRedemption: true,
          terms: 'Valid across the Kens Events Gift Boutique.',
        },
        designs,
        paymentsEnabled: isRazorpayConfigured(),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/gift-cards/check-balance — public lookup by code
router.post('/check-balance', async (req, res) => {
  try {
    const code = String(req.body.code || '').trim().toUpperCase();
    if (!code) return res.status(400).json({ success: false, message: 'Enter a gift card code' });

    const card = await getOne(
      `SELECT code, amount, balance, status, expires_at, issued_at, receiver_name
       FROM gift_cards WHERE UPPER(code) = $1`,
      [code]
    );
    if (!card) return res.status(404).json({ success: false, message: 'Gift card not found' });

    const expired = card.expires_at && new Date(card.expires_at) < new Date();
    res.json({
      success: true,
      data: {
        code: card.code,
        amount: Number(card.amount),
        balance: expired ? 0 : Number(card.balance),
        status: expired && card.status !== 'redeemed' ? 'expired' : card.status,
        expires_at: card.expires_at,
        issued_at: card.issued_at,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/gift-cards/validate — validate for checkout redemption
router.post('/validate', protect, async (req, res) => {
  try {
    const code = String(req.body.code || '').trim().toUpperCase();
    const orderAmount = Math.max(0, Number(req.body.order_amount || 0));
    if (!code) return res.status(400).json({ success: false, message: 'Gift card code is required' });

    const [card, settingsRow] = await Promise.all([
      getOne('SELECT * FROM gift_cards WHERE UPPER(code) = $1', [code]),
      getOne("SELECT value FROM gift_card_settings WHERE key = 'config'"),
    ]);
    if (!card || card.payment_status !== 'paid') {
      return res.status(404).json({ success: false, message: 'Gift card is invalid or not yet activated' });
    }
    if (card.status === 'cancelled' || card.status === 'expired' || card.status === 'redeemed') {
      return res.status(400).json({ success: false, message: `Gift card is ${card.status}` });
    }
    if (card.expires_at && new Date(card.expires_at) < new Date()) {
      return res.status(400).json({ success: false, message: 'Gift card has expired' });
    }
    const minOrder = Number(settingsRow?.value?.minOrderToRedeem || 0);
    if (orderAmount < minOrder) {
      return res.status(400).json({
        success: false,
        message: `Minimum order of ₹${minOrder.toLocaleString('en-IN')} required to redeem`,
      });
    }
    const balance = Number(card.balance);
    if (balance <= 0) return res.status(400).json({ success: false, message: 'Gift card has zero remaining balance' });

    const discount = Math.min(balance, orderAmount);
    res.json({
      success: true,
      data: { code: card.code, balance, applicable_discount: discount, expires_at: card.expires_at },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/gift-cards/create-order — creates pending gift card + Razorpay order (never activates before payment!)
router.post('/create-order', protect, async (req, res) => {
  try {
    if (!isRazorpayConfigured()) {
      return res.status(503).json({
        success: false,
        message:
          'Online payment gateway (Razorpay) is not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env to enable live gift card purchases.',
      });
    }

    const { amount, design_id, receiver_name, receiver_email, greeting, delivery_mode = 'immediate', scheduled_for } = req.body;
    const settingsRow = await getOne("SELECT value FROM gift_card_settings WHERE key = 'config'");
    const allowedAmounts = (settingsRow?.value?.amounts || [250, 500, 1000, 2000]).map(Number);
    const numAmount = Number(amount);

    if (!allowedAmounts.includes(numAmount)) {
      return res.status(400).json({ success: false, message: `Amount must be one of: ${allowedAmounts.join(', ')}` });
    }
    if (!receiver_name?.trim() || !receiver_email?.trim() || !receiver_email.includes('@')) {
      return res.status(400).json({ success: false, message: 'Valid receiver name and email are required' });
    }
    if (delivery_mode === 'scheduled' && !scheduled_for) {
      return res.status(400).json({ success: false, message: 'Select a scheduled delivery date' });
    }

    const rzp = getRazorpay();
    const rzpOrder = await rzp.orders.create({
      amount: Math.round(numAmount * 100),
      currency: 'INR',
      receipt: `GC-${Date.now().toString().slice(-8)}`,
    });

    const rows = await query(
      `INSERT INTO gift_cards
         (purchaser_id, design_id, amount, balance, receiver_name, receiver_email, greeting,
          delivery_mode, scheduled_for, status, payment_status, razorpay_order_id)
       VALUES ($1,$2,$3,0,$4,$5,$6,$7,$8,'pending_payment','pending',$9)
       RETURNING id, amount, receiver_name, receiver_email, razorpay_order_id, status`,
      [
        req.user.id,
        design_id || null,
        numAmount,
        receiver_name.trim(),
        receiver_email.trim().toLowerCase(),
        greeting?.trim() || null,
        delivery_mode === 'scheduled' ? 'scheduled' : 'immediate',
        delivery_mode === 'scheduled' ? scheduled_for : null,
        rzpOrder.id,
      ]
    );

    res.status(201).json({
      success: true,
      data: {
        gift_card_id: rows[0].id,
        razorpay_order_id: rzpOrder.id,
        razorpay_key_id: process.env.RAZORPAY_KEY_ID,
        amount: numAmount,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/gift-cards/verify-payment — HMAC-SHA256 verification activates card & generates unique code
router.post('/verify-payment', protect, async (req, res) => {
  try {
    const { gift_card_id, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!gift_card_id || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Incomplete payment verification details' });
    }
    if (!isRazorpayConfigured()) {
      return res.status(503).json({ success: false, message: 'Payment gateway not configured' });
    }

    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');
    if (expected !== razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Payment signature verification failed' });
    }

    const activated = await transaction(async (client) => {
      const { rows } = await client.query(
        'SELECT * FROM gift_cards WHERE id = $1 AND razorpay_order_id = $2 FOR UPDATE',
        [gift_card_id, razorpay_order_id]
      );
      const card = rows[0];
      if (!card) throw new Error('Gift card order not found');
      if (card.payment_status === 'paid') return card; // Idempotent guard against duplicate calls

      const settingsRes = await client.query("SELECT value FROM gift_card_settings WHERE key = 'config'");
      const expiryDays = Math.max(30, Number(settingsRes.rows[0]?.value?.expiryDays || 365));
      const expiresAt = new Date(Date.now() + expiryDays * 24 * 60 * 60 * 1000);
      const code = generateGiftCardCode();

      const updated = await client.query(
        `UPDATE gift_cards
         SET code = $1, balance = amount, status = 'active', payment_status = 'paid',
             razorpay_payment_id = $2, issued_at = NOW(), expires_at = $3
         WHERE id = $4
         RETURNING *`,
        [code, razorpay_payment_id, expiresAt, card.id]
      );
      return updated.rows[0];
    });

    if (activated.delivery_mode === 'immediate') {
      sendGiftCardEmail(activated, req.user.name).catch(() => {});
    }

    res.json({ success: true, data: activated });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// GET /api/gift-cards/my — customer's purchased gift cards
router.get('/my', protect, async (req, res) => {
  try {
    const rows = await query(
      `SELECT gc.*, d.name AS design_name, d.bg_style, d.accent_color, d.text_color
       FROM gift_cards gc
       LEFT JOIN gift_card_designs d ON d.id = gc.design_id
       WHERE gc.purchaser_id = $1
       ORDER BY gc.created_at DESC`,
      [req.user.id]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── ADMIN ENDPOINTS ──────────────────────────────────────────
router.get('/admin/all', protect, adminOnly, async (req, res) => {
  try {
    const [cards, redemptions, settingsRow, designs] = await Promise.all([
      query(
        `SELECT gc.*, u.name AS purchaser_name, u.email AS purchaser_email, d.name AS design_name
         FROM gift_cards gc
         JOIN users u ON u.id = gc.purchaser_id
         LEFT JOIN gift_card_designs d ON d.id = gc.design_id
         ORDER BY gc.created_at DESC`
      ),
      query(
        `SELECT r.*, gc.code, u.name AS user_name, o.order_code
         FROM gift_card_redemptions r
         JOIN gift_cards gc ON gc.id = r.gift_card_id
         JOIN users u ON u.id = r.user_id
         LEFT JOIN orders o ON o.id = r.order_id
         ORDER BY r.redeemed_at DESC LIMIT 100`
      ),
      getOne("SELECT value FROM gift_card_settings WHERE key = 'config'"),
      query('SELECT * FROM gift_card_designs ORDER BY sort_order ASC, id ASC'),
    ]);
    res.json({
      success: true,
      data: {
        cards,
        redemptions,
        config: settingsRow?.value || { amounts: [250, 500, 1000, 2000], expiryDays: 365 },
        designs,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/admin/settings', protect, adminOnly, async (req, res) => {
  try {
    const { amounts, expiryDays, minOrderToRedeem, allowPartialRedemption, terms } = req.body;
    const cleanAmounts = Array.isArray(amounts)
      ? [...new Set(amounts.map(Number).filter((n) => Number.isFinite(n) && n > 0))].sort((a, b) => a - b)
      : [250, 500, 1000, 2000];
    if (!cleanAmounts.length) {
      return res.status(400).json({ success: false, message: 'Provide at least one valid gift card amount' });
    }
    const value = {
      amounts: cleanAmounts,
      expiryDays: Math.max(30, Number(expiryDays || 365)),
      minOrderToRedeem: Math.max(0, Number(minOrderToRedeem || 0)),
      allowPartialRedemption: allowPartialRedemption !== false,
      terms: String(terms || '').slice(0, 400),
    };
    await query(
      `INSERT INTO gift_card_settings (key, value, updated_at)
       VALUES ('config', $1::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE SET value = $1::jsonb, updated_at = NOW()`,
      [JSON.stringify(value)]
    );
    await logAdminAction(req, 'GIFT_CARD_SETTINGS_UPDATED', 'gift_card_settings', 'config', value);
    res.json({ success: true, data: value });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/admin/designs', protect, adminOnly, async (req, res) => {
  try {
    const { name, theme = 'custom', bg_style, accent_color = '#D1B883', text_color = '#F4F1EA' } = req.body;
    if (!name?.trim() || !bg_style?.trim()) {
      return res.status(400).json({ success: false, message: 'Design name and background style are required' });
    }
    const rows = await query(
      `INSERT INTO gift_card_designs (name, theme, bg_style, accent_color, text_color, is_active)
       VALUES ($1,$2,$3,$4,$5,TRUE) RETURNING *`,
      [name.trim(), theme, bg_style.trim(), accent_color, text_color]
    );
    await logAdminAction(req, 'GIFT_CARD_DESIGN_CREATED', 'gift_card_design', rows[0].id, { name });
    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/admin/designs/:id', protect, adminOnly, async (req, res) => {
  try {
    await query('DELETE FROM gift_card_designs WHERE id = $1', [req.params.id]);
    await logAdminAction(req, 'GIFT_CARD_DESIGN_DELETED', 'gift_card_design', req.params.id);
    res.json({ success: true, message: 'Design deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/admin/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['active', 'cancelled', 'expired'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const rows = await query('UPDATE gift_cards SET status = $1 WHERE id = $2 RETURNING *', [status, req.params.id]);
    await logAdminAction(req, 'GIFT_CARD_STATUS_UPDATED', 'gift_card', req.params.id, { status });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
