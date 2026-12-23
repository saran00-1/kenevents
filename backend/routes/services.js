import express from 'express';
import { query, getOne } from '../config/db.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { upload, verifyUploadedImages, uploadedFileUrl } from '../middleware/upload.js';

const router = express.Router();

// GET /api/services
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    let sql = 'SELECT * FROM services WHERE is_active = TRUE';
    const params = [];
    if (category) { sql += ' AND category = $1'; params.push(category); }
    sql += ' ORDER BY sort_order ASC';
    const services = await query(sql, params);
    res.json({ success: true, data: services });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/services/:id
router.get('/:id', async (req, res) => {
  try {
    const service = await getOne('SELECT * FROM services WHERE id = $1 AND is_active = TRUE', [req.params.id]);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    const packages = await query('SELECT * FROM service_packages WHERE service_id = $1', [req.params.id]);
    res.json({ success: true, data: { ...service, packages } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/services — admin
router.post('/', protect, adminOnly, upload.single('photo'), verifyUploadedImages, async (req, res) => {
  try {
    const { title, category, description, price, price_unit, tags, sort_order } = req.body;
    if (!title || !category || !price)
      return res.status(400).json({ success: false, message: 'title, category, price required' });
    const photo = req.file ? uploadedFileUrl(req.file) : null;
    const rows = await query(
      `INSERT INTO services (title,category,description,price,price_unit,photo,tags,sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
      [title, category, description, price, price_unit || 'per event', photo, tags, sort_order || 0]
    );
    const service = await getOne('SELECT * FROM services WHERE id = $1', [rows[0].id]);
    res.status(201).json({ success: true, data: service });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/services/:id — admin
router.put('/:id', protect, adminOnly, upload.single('photo'), verifyUploadedImages, async (req, res) => {
  try {
    const allowed = ['title','category','description','price','price_unit','tags','sort_order','is_active'];
    const fields = {};
    for (const k of allowed) {
      if (req.body[k] !== undefined) fields[k] = req.body[k];
    }
    if (req.file) fields.photo = uploadedFileUrl(req.file);
    if (Object.keys(fields).length === 0)
      return res.status(400).json({ success: false, message: 'No fields to update' });

    const keys = Object.keys(fields);
    const vals = Object.values(fields);
    const sets = keys.map((k, i) => `${k} = $${i + 1}`).join(', ');
    await query(`UPDATE services SET ${sets} WHERE id = $${keys.length + 1}`, [...vals, req.params.id]);
    const updated = await getOne('SELECT * FROM services WHERE id = $1', [req.params.id]);
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/services/:id — admin (soft delete)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await query('UPDATE services SET is_active = FALSE WHERE id = $1', [req.params.id]);
    res.json({ success: true, message: 'Service deactivated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
