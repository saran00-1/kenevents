import express from 'express';
import { query, getOne } from '../config/db.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// GET /api/cart
router.get('/', protect, async (req, res) => {
  try {
    const items = await query(
      `SELECT c.id, c.quantity, c.customization,
              p.id AS product_id, p.name, p.photo, p.price, p.sale_price, p.stock,
              p.is_customizable, COALESCE(p.customization_fee, 0) AS customization_fee
       FROM cart c JOIN products p ON p.id = c.product_id
       WHERE c.user_id = $1`,
      [req.user.id]
    );
    const total = items.reduce((s, i) => {
      const fee = i.customization ? Number(i.customization_fee || 0) : 0;
      return s + (Number(i.sale_price || i.price) + fee) * i.quantity;
    }, 0);
    res.json({ success: true, data: { items, total, count: items.length } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/cart — add or update item
router.post('/', protect, async (req, res) => {
  try {
    const { product_id, quantity = 1, customization } = req.body;
    if (!product_id) return res.status(400).json({ success: false, message: 'product_id required' });
    const product = await getOne('SELECT id, stock FROM products WHERE id = $1 AND is_active = TRUE', [product_id]);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    if (product.stock < quantity)
      return res.status(400).json({ success: false, message: 'Insufficient stock' });

    await query(
      `INSERT INTO cart (user_id, product_id, quantity, customization)
       VALUES ($1,$2,$3,$4)
       ON CONFLICT (user_id, product_id)
       DO UPDATE SET quantity = $3, customization = $4`,
      [req.user.id, product_id, quantity, customization || null]
    );
    res.json({ success: true, message: 'Cart updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/cart/:id — remove item
router.delete('/:id', protect, async (req, res) => {
  try {
    await query('DELETE FROM cart WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    res.json({ success: true, message: 'Item removed' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/cart — clear cart
router.delete('/', protect, async (req, res) => {
  try {
    await query('DELETE FROM cart WHERE user_id = $1', [req.user.id]);
    res.json({ success: true, message: 'Cart cleared' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
