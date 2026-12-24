import express from 'express';
import { query, getOne } from '../config/db.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { upload, verifyUploadedImages, uploadedFileUrl } from '../middleware/upload.js';
import { logAdminAction } from '../utils/audit.js';

const router = express.Router();

const toSlug = (str) =>
  String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

// GET /api/categories — public visible categories with product counts
router.get('/', async (req, res) => {
  try {
    const rows = await query(`
      SELECT c.*,
             COUNT(p.id) FILTER (WHERE p.is_active = TRUE AND p.status = 'published')::int AS product_count
      FROM categories c
      LEFT JOIN products p ON LOWER(p.category) = LOWER(c.name)
      WHERE c.is_visible = TRUE
      GROUP BY c.id
      ORDER BY c.sort_order ASC, c.name ASC
    `);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/categories/all — admin
router.get('/all', protect, adminOnly, async (req, res) => {
  try {
    const rows = await query(`
      SELECT c.*,
             COUNT(p.id) FILTER (WHERE p.is_active = TRUE)::int AS product_count
      FROM categories c
      LEFT JOIN products p ON LOWER(p.category) = LOWER(c.name)
      GROUP BY c.id
      ORDER BY c.sort_order ASC, c.name ASC
    `);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/categories — admin
router.post('/', protect, adminOnly, upload.single('image'), verifyUploadedImages, async (req, res) => {
  try {
    const { name, description, is_visible, sort_order } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }
    const slug = toSlug(req.body.slug || name);
    const image = req.file ? uploadedFileUrl(req.file) : null;
    const visible = is_visible === undefined ? true : is_visible === 'true' || is_visible === '1' || is_visible === true;

    const rows = await query(
      `INSERT INTO categories (name, slug, description, image, is_visible, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name.trim(), slug, description || null, image, visible, Number(sort_order) || 0]
    );
    await logAdminAction(req, 'CATEGORY_CREATED', 'category', rows[0].id, { name: rows[0].name });
    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ success: false, message: 'Category name or slug already exists' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/categories/:id — admin
router.put('/:id', protect, adminOnly, upload.single('image'), verifyUploadedImages, async (req, res) => {
  try {
    const existing = await getOne('SELECT * FROM categories WHERE id = $1', [req.params.id]);
    if (!existing) return res.status(404).json({ success: false, message: 'Category not found' });

    const name = req.body.name !== undefined ? req.body.name.trim() : existing.name;
    const slug = req.body.slug !== undefined ? toSlug(req.body.slug) : (req.body.name !== undefined ? toSlug(name) : existing.slug);
    const description = req.body.description !== undefined ? req.body.description : existing.description;
    const is_visible =
      req.body.is_visible !== undefined
        ? req.body.is_visible === 'true' || req.body.is_visible === '1' || req.body.is_visible === true
        : existing.is_visible;
    const sort_order = req.body.sort_order !== undefined ? Number(req.body.sort_order) || 0 : existing.sort_order;
    const image = req.file
      ? uploadedFileUrl(req.file)
      : req.body.remove_image === 'true'
      ? null
      : existing.image;

    const rows = await query(
      `UPDATE categories SET name = $1, slug = $2, description = $3, image = $4, is_visible = $5, sort_order = $6
       WHERE id = $7 RETURNING *`,
      [name, slug, description, image, is_visible, sort_order, req.params.id]
    );

    if (name !== existing.name) {
      await query('UPDATE products SET category = $1 WHERE LOWER(category) = LOWER($2)', [name, existing.name]);
    }

    await logAdminAction(req, 'CATEGORY_UPDATED', 'category', req.params.id, { name });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ success: false, message: 'Category name or slug already exists' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/categories/:id — admin (prevents deleting categories containing active products unless reassigned)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const existing = await getOne('SELECT * FROM categories WHERE id = $1', [req.params.id]);
    if (!existing) return res.status(404).json({ success: false, message: 'Category not found' });

    const countRow = await getOne(
      'SELECT COUNT(*)::int AS cnt FROM products WHERE is_active = TRUE AND LOWER(category) = LOWER($1)',
      [existing.name]
    );
    const productCount = countRow?.cnt || 0;
    const reassignTo = String(req.query.reassign_to || req.body?.reassign_to || '').trim();

    if (productCount > 0) {
      if (!reassignTo) {
        return res.status(409).json({
          success: false,
          message: `Cannot delete "${existing.name}" because ${productCount} active product(s) belong to it. Reassign them to another category first.`,
          productCount,
        });
      }
      if (reassignTo.toLowerCase() === existing.name.toLowerCase()) {
        return res.status(400).json({ success: false, message: 'Choose a different category to reassign products to.' });
      }
      await query(
        'UPDATE products SET category = $1 WHERE is_active = TRUE AND LOWER(category) = LOWER($2)',
        [reassignTo, existing.name]
      );
    }

    await query('DELETE FROM categories WHERE id = $1', [req.params.id]);
    await logAdminAction(req, 'CATEGORY_DELETED', 'category', req.params.id, {
      name: existing.name,
      reassignedTo: productCount > 0 ? reassignTo : null,
      reassignedCount: productCount,
    });
    res.json({ success: true, message: 'Category deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
