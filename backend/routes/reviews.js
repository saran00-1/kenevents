import express from 'express';
import { query, getOne } from '../config/db.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// POST /api/reviews
router.post('/', protect, async (req, res) => {
  try {
    const { type, ref_id, rating, title, comment } = req.body;
    if (!type || !ref_id || !rating)
      return res.status(400).json({ success: false, message: 'type, ref_id, rating required' });
    if (rating < 1 || rating > 5)
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    await query(
      'INSERT INTO reviews (user_id,type,ref_id,rating,title,comment) VALUES ($1,$2,$3,$4,$5,$6)',
      [req.user.id, type, ref_id, rating, title, comment]
    );
    res.status(201).json({ success: true, message: 'Review submitted, pending approval' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/reviews — admin
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const reviews = await query(
      `SELECT r.*, u.name AS user_name FROM reviews r
       JOIN users u ON u.id = r.user_id ORDER BY r.created_at DESC`
    );
    res.json({ success: true, data: reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/reviews/:id/approve
router.patch('/:id/approve', protect, adminOnly, async (req, res) => {
  try {
    await query('UPDATE reviews SET is_approved = TRUE WHERE id = $1', [req.params.id]);
    res.json({ success: true, message: 'Review approved' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/reviews/:id/reject
router.patch('/:id/reject', protect, adminOnly, async (req, res) => {
  try {
    await query('UPDATE reviews SET is_approved = FALSE WHERE id = $1', [req.params.id]);
    res.json({ success: true, message: 'Review rejected' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/reviews/:id
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await query('DELETE FROM reviews WHERE id = $1', [req.params.id]);
    res.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/reviews/public/:type/:ref_id
router.get('/public/:type/:ref_id', async (req, res) => {
  try {
    const reviews = await query(
      `SELECT r.rating, r.title, r.comment, r.created_at, u.name AS user_name
       FROM reviews r JOIN users u ON u.id = r.user_id
       WHERE r.type = $1 AND r.ref_id = $2 AND r.is_approved = TRUE
       ORDER BY r.created_at DESC`,
      [req.params.type, req.params.ref_id]
    );
    res.json({ success: true, data: reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
