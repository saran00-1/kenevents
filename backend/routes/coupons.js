import express from 'express';
import { query, getOne } from '../config/db.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { logAdminAction } from '../utils/audit.js';

const router = express.Router();

// POST /api/coupons/validate — validate coupon on backend for cart/checkout
router.post('/validate', async (req, res) => {
  try {
    const code = String(req.body.code || '').trim().toUpperCase();
    const subtotal = Number(req.body.subtotal || 0);
    if (!code) return res.status(400).json({ success: false, message: 'Enter a coupon code' });

    const coupon = await getOne('SELECT * FROM coupons WHERE UPPER(code) = $1', [code]);
    if (!coupon || !coupon.is_active) {
      return res.status(404).json({ success: false, message: 'Coupon code is invalid or inactive' });
    }

    const today = new Date().toISOString().split('T')[0];
    if (coupon.valid_from && String(coupon.valid_from).slice(0, 10) > today) {
      return res.status(400).json({ success: false, message: 'This coupon is not active yet' });
    }
    if (coupon.valid_until && String(coupon.valid_until).slice(0, 10) < today) {
      return res.status(400).json({ success: false, message: 'This coupon has expired' });
    }
    if (coupon.used_count >= coupon.max_uses) {
      return res.status(400).json({ success: false, message: 'This coupon has reached its usage limit' });
    }
    if (subtotal < Number(coupon.min_order || 0)) {
      return res.status(400).json({
        success: false,
        message: `Minimum order of ₹${Number(coupon.min_order).toLocaleString('en-IN')} required`,
      });
    }

    const discount =
      coupon.type === 'percent'
        ? Math.min(subtotal, Math.round((subtotal * Number(coupon.value)) / 100))
        : Math.min(subtotal, Number(coupon.value));

    res.json({
      success: true,
      data: {
        code: coupon.code,
        type: coupon.type,
        value: Number(coupon.value),
        discount,
        min_order: Number(coupon.min_order),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/coupons — admin
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const rows = await query('SELECT * FROM coupons ORDER BY created_at DESC');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/coupons — admin
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const code = String(req.body.code || '').trim().toUpperCase();
    const type = req.body.type === 'flat' ? 'flat' : 'percent';
    const value = Number(req.body.value);
    const min_order = Number(req.body.min_order || 0);
    const max_uses = Math.max(1, Number(req.body.max_uses || 100));
    const valid_from = req.body.valid_from || new Date().toISOString().split('T')[0];
    const valid_until = req.body.valid_until;
    const is_active = req.body.is_active === undefined ? true : Boolean(req.body.is_active);

    if (!code || !value || value <= 0 || !valid_until) {
      return res.status(400).json({ success: false, message: 'Code, positive value, and expiry date are required' });
    }
    if (type === 'percent' && value > 100) {
      return res.status(400).json({ success: false, message: 'Percentage discount cannot exceed 100%' });
    }

    const rows = await query(
      `INSERT INTO coupons (code, type, value, min_order, max_uses, valid_from, valid_until, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [code, type, value, min_order, max_uses, valid_from, valid_until, is_active]
    );
    await logAdminAction(req, 'COUPON_CREATED', 'coupon', rows[0].id, { code, type, value });
    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ success: false, message: 'Coupon code already exists' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/coupons/:id — admin
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const existing = await getOne('SELECT * FROM coupons WHERE id = $1', [req.params.id]);
    if (!existing) return res.status(404).json({ success: false, message: 'Coupon not found' });

    const code = req.body.code !== undefined ? String(req.body.code).trim().toUpperCase() : existing.code;
    const type = req.body.type !== undefined ? (req.body.type === 'flat' ? 'flat' : 'percent') : existing.type;
    const value = req.body.value !== undefined ? Number(req.body.value) : Number(existing.value);
    const min_order = req.body.min_order !== undefined ? Number(req.body.min_order) : Number(existing.min_order);
    const max_uses = req.body.max_uses !== undefined ? Math.max(1, Number(req.body.max_uses)) : existing.max_uses;
    const valid_from = req.body.valid_from || existing.valid_from;
    const valid_until = req.body.valid_until || existing.valid_until;
    const is_active = req.body.is_active !== undefined ? Boolean(req.body.is_active) : existing.is_active;

    const rows = await query(
      `UPDATE coupons
       SET code=$1, type=$2, value=$3, min_order=$4, max_uses=$5, valid_from=$6, valid_until=$7, is_active=$8
       WHERE id=$9 RETURNING *`,
      [code, type, value, min_order, max_uses, valid_from, valid_until, is_active, req.params.id]
    );
    await logAdminAction(req, 'COUPON_UPDATED', 'coupon', req.params.id, { code, is_active });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/coupons/:id — admin
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const existing = await getOne('SELECT * FROM coupons WHERE id = $1', [req.params.id]);
    if (!existing) return res.status(404).json({ success: false, message: 'Coupon not found' });
    await query('DELETE FROM coupons WHERE id = $1', [req.params.id]);
    await logAdminAction(req, 'COUPON_DELETED', 'coupon', req.params.id, { code: existing.code });
    res.json({ success: true, message: 'Coupon deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
