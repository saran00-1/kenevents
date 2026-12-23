import express from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { query, getOne, transaction } from '../config/db.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { sendGroupGiftFundedEmail } from '../utils/email.js';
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

const makeInviteCode = () => `GG-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

// POST /api/group-gifts — create a group gifting campaign
router.post('/', protect, async (req, res) => {
  try {
    const { product_id, title, recipient_name, occasion, message, target_amount, expires_at } = req.body;
    if (!product_id || !recipient_name?.trim() || !occasion?.trim()) {
      return res.status(400).json({ success: false, message: 'Product, recipient name, and occasion are required' });
    }
    const product = await getOne(
      "SELECT id, name, price, sale_price FROM products WHERE id = $1 AND is_active = TRUE AND status = 'published'",
      [product_id]
    );
    if (!product) return res.status(404).json({ success: false, message: 'Selected product not found' });

    const target = Number(target_amount || product.sale_price || product.price);
    if (!Number.isFinite(target) || target <= 0) {
      return res.status(400).json({ success: false, message: 'Target amount must be positive' });
    }

    const code = makeInviteCode();
    const campaignTitle = title?.trim() || `${recipient_name.trim()}'s ${occasion.trim()} Gift`;

    const rows = await query(
      `INSERT INTO group_campaigns
         (code, organiser_id, product_id, title, recipient_name, occasion, message, target_amount, expires_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING *`,
      [
        code,
        req.user.id,
        product.id,
        campaignTitle,
        recipient_name.trim(),
        occasion.trim(),
        message?.trim() || null,
        target,
        expires_at || null,
      ]
    );

    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/group-gifts/my — organiser's campaigns
router.get('/my', protect, async (req, res) => {
  try {
    const rows = await query(
      `SELECT gc.*, p.name AS product_name, p.photo AS product_photo,
              COUNT(c.id) FILTER (WHERE c.payment_status = 'paid')::int AS contributor_count
       FROM group_campaigns gc
       JOIN products p ON p.id = gc.product_id
       LEFT JOIN group_contributions c ON c.campaign_id = gc.id
       WHERE gc.organiser_id = $1
       GROUP BY gc.id, p.name, p.photo
       ORDER BY gc.created_at DESC`,
      [req.user.id]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/group-gifts/admin/all — admin campaign & contribution monitor
router.get('/admin/all', protect, adminOnly, async (req, res) => {
  try {
    const [campaigns, contributions] = await Promise.all([
      query(
        `SELECT gc.*, u.name AS organiser_name, u.email AS organiser_email,
                p.name AS product_name, p.photo AS product_photo,
                COUNT(c.id) FILTER (WHERE c.payment_status = 'paid')::int AS contributor_count
         FROM group_campaigns gc
         JOIN users u ON u.id = gc.organiser_id
         JOIN products p ON p.id = gc.product_id
         LEFT JOIN group_contributions c ON c.campaign_id = gc.id
         GROUP BY gc.id, u.name, u.email, p.name, p.photo
         ORDER BY gc.created_at DESC`
      ),
      query(
        `SELECT c.*, gc.code AS campaign_code, gc.title AS campaign_title
         FROM group_contributions c
         JOIN group_campaigns gc ON gc.id = c.campaign_id
         ORDER BY c.created_at DESC LIMIT 150`
      ),
    ]);
    res.json({ success: true, data: { campaigns, contributions } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/group-gifts/admin/:id/status — admin manage expired/cancelled/completed campaigns
router.patch('/admin/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['active', 'funded', 'completed', 'expired', 'cancelled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const rows = await query('UPDATE group_campaigns SET status = $1 WHERE id = $2 RETURNING *', [status, req.params.id]);
    await logAdminAction(req, 'GROUP_CAMPAIGN_STATUS_UPDATED', 'group_campaign', req.params.id, { status });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/group-gifts/:code — public invite page view
router.get('/:code', async (req, res) => {
  try {
    const campaign = await getOne(
      `SELECT gc.*, u.name AS organiser_name,
              p.name AS product_name, p.photo AS product_photo, p.description AS product_description,
              p.price AS product_price, p.sale_price AS product_sale_price
       FROM group_campaigns gc
       JOIN users u ON u.id = gc.organiser_id
       JOIN products p ON p.id = gc.product_id
       WHERE UPPER(gc.code) = UPPER($1)`,
      [req.params.code]
    );
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });

    const contributions = await query(
      `SELECT id, contributor_name, amount, message, paid_at
       FROM group_contributions
       WHERE campaign_id = $1 AND payment_status = 'paid'
       ORDER BY paid_at DESC`,
      [campaign.id]
    );

    res.json({
      success: true,
      data: {
        ...campaign,
        remaining_amount: Math.max(0, Number(campaign.target_amount) - Number(campaign.collected_amount)),
        contributions,
        paymentsEnabled: isRazorpayConfigured(),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/group-gifts/:code/contribute — create pending contribution + Razorpay order
router.post('/:code/contribute', async (req, res) => {
  try {
    if (!isRazorpayConfigured()) {
      return res.status(503).json({
        success: false,
        message:
          'Online payments (Razorpay) are not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env to accept live contributions.',
      });
    }

    const { contributor_name, contributor_email, amount, message } = req.body;
    const numAmount = Number(amount);
    if (!contributor_name?.trim() || !contributor_email?.trim() || !contributor_email.includes('@')) {
      return res.status(400).json({ success: false, message: 'Contributor name and valid email are required' });
    }
    if (!Number.isFinite(numAmount) || numAmount < 50) {
      return res.status(400).json({ success: false, message: 'Minimum contribution is ₹50' });
    }

    const campaign = await getOne('SELECT * FROM group_campaigns WHERE UPPER(code) = UPPER($1)', [req.params.code]);
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    if (campaign.status !== 'active') {
      return res.status(400).json({ success: false, message: `Campaign is ${campaign.status}` });
    }
    if (campaign.expires_at && new Date(campaign.expires_at) < new Date()) {
      return res.status(400).json({ success: false, message: 'Campaign has expired' });
    }

    const rzp = getRazorpay();
    const rzpOrder = await rzp.orders.create({
      amount: Math.round(numAmount * 100),
      currency: 'INR',
      receipt: `GG-${Date.now().toString().slice(-8)}`,
    });

    const rows = await query(
      `INSERT INTO group_contributions
         (campaign_id, contributor_name, contributor_email, amount, message, payment_status, razorpay_order_id)
       VALUES ($1,$2,$3,$4,$5,'pending',$6)
       RETURNING id`,
      [campaign.id, contributor_name.trim(), contributor_email.trim().toLowerCase(), numAmount, message?.trim() || null, rzpOrder.id]
    );

    res.status(201).json({
      success: true,
      data: {
        contribution_id: rows[0].id,
        razorpay_order_id: rzpOrder.id,
        razorpay_key_id: process.env.RAZORPAY_KEY_ID,
        amount: numAmount,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/group-gifts/:code/verify-payment — HMAC-SHA256 verification updates progress atomically
router.post('/:code/verify-payment', async (req, res) => {
  try {
    const { contribution_id, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!contribution_id || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Incomplete payment verification data' });
    }
    if (!isRazorpayConfigured()) {
      return res.status(503).json({ success: false, message: 'Payment gateway not configured' });
    }

    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');
    if (expected !== razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Payment verification failed' });
    }

    const outcome = await transaction(async (client) => {
      const { rows: contribRows } = await client.query(
        'SELECT * FROM group_contributions WHERE id = $1 AND razorpay_order_id = $2 FOR UPDATE',
        [contribution_id, razorpay_order_id]
      );
      const contrib = contribRows[0];
      if (!contrib) throw new Error('Contribution record not found');
      if (contrib.payment_status === 'paid') {
        const cur = await client.query('SELECT * FROM group_campaigns WHERE id = $1', [contrib.campaign_id]);
        return { campaign: cur.rows[0], justFunded: false };
      }

      await client.query(
        `UPDATE group_contributions
         SET payment_status = 'paid', razorpay_payment_id = $1, paid_at = NOW()
         WHERE id = $2`,
        [razorpay_payment_id, contrib.id]
      );

      const { rows: campRows } = await client.query(
        'SELECT * FROM group_campaigns WHERE id = $1 FOR UPDATE',
        [contrib.campaign_id]
      );
      const camp = campRows[0];
      const nextCollected = Number(camp.collected_amount) + Number(contrib.amount);
      const reachedTarget = nextCollected >= Number(camp.target_amount);
      const nextStatus = reachedTarget ? 'funded' : camp.status;

      const updatedCamp = await client.query(
        `UPDATE group_campaigns
         SET collected_amount = $1, status = $2, notified_funded = CASE WHEN $3 THEN TRUE ELSE notified_funded END
         WHERE id = $4
         RETURNING *`,
        [nextCollected, nextStatus, reachedTarget && !camp.notified_funded, camp.id]
      );
      return { campaign: updatedCamp.rows[0], justFunded: reachedTarget && !camp.notified_funded };
    });

    if (outcome.justFunded) {
      const organiser = await getOne('SELECT name, email FROM users WHERE id = $1', [outcome.campaign.organiser_id]);
      if (organiser) sendGroupGiftFundedEmail(organiser, outcome.campaign).catch(() => {});
    }

    res.json({ success: true, data: outcome.campaign });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

export default router;
