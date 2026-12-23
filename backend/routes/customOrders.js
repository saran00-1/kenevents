import express from 'express';
import { query, getOne } from '../config/db.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { upload, verifyUploadedImages, uploadedFileUrl } from '../middleware/upload.js';

const router = express.Router();
const genCode = () => 'CUST' + Date.now().toString().slice(-7);

// POST /api/custom-orders
router.post('/', protect, upload.single('photo'), verifyUploadedImages, async (req, res) => {
  try {
    const { product_type, recipient_name, custom_message, size, color,
            quantity, special_notes, budget } = req.body;
    if (!product_type)
      return res.status(400).json({ success: false, message: 'Product type required' });
    const photo_url  = req.file ? uploadedFileUrl(req.file) : null;
    const order_code = genCode();
    const rows = await query(
      `INSERT INTO custom_orders
         (order_code,user_id,product_type,recipient_name,custom_message,
          photo_url,size,color,quantity,special_notes,budget)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id`,
      [order_code, req.user.id, product_type, recipient_name, custom_message,
       photo_url, size, color, quantity || 1, special_notes, budget || null]
    );
    const order = await getOne('SELECT * FROM custom_orders WHERE id = $1', [rows[0].id]);
    res.status(201).json({ success: true, data: order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/custom-orders
router.get('/', protect, async (req, res) => {
  try {
    let rows;
    if (req.user.role === 'admin') {
      rows = await query(
        `SELECT co.*, u.name AS customer_name, u.phone AS customer_phone
         FROM custom_orders co JOIN users u ON u.id = co.user_id
         ORDER BY co.created_at DESC`
      );
    } else {
      rows = await query(
        'SELECT * FROM custom_orders WHERE user_id = $1 ORDER BY created_at DESC',
        [req.user.id]
      );
    }
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/custom-orders/:id — admin
router.patch('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { status, quoted_price, delivery_date } = req.body;
    await query(
      'UPDATE custom_orders SET status = $1, quoted_price = $2, delivery_date = $3 WHERE id = $4',
      [status, quoted_price || null, delivery_date || null, req.params.id]
    );
    res.json({ success: true, message: 'Custom order updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
