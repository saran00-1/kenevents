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

const toBool = (v, fallback = false) => {
  if (v === undefined || v === null || v === '') return fallback;
  if (typeof v === 'boolean') return v;
  return v === 'true' || v === '1' || v === 1;
};

function parsePhotosField(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
  } catch {
    return [];
  }
}

function hydrateProduct(p) {
  if (!p) return null;
  const photos = parsePhotosField(p.photos);
  if (p.photo && !photos.includes(p.photo)) photos.unshift(p.photo);
  return {
    ...p,
    photos,
    photo: p.photo || photos[0] || null,
    is_available: p.is_available !== false && Number(p.stock) > 0,
  };
}

// GET /api/products — public storefront catalog (published & active only)
router.get('/', async (req, res) => {
  try {
    const { category, featured, bestseller, search, sort } = req.query;
    let sql = `SELECT * FROM products WHERE is_active = TRUE AND status = 'published'`;
    const params = [];
    let i = 1;

    if (category && category !== 'All') {
      sql += ` AND LOWER(category) = LOWER($${i++})`;
      params.push(category);
    }
    if (featured === 'true' || featured === '1') {
      sql += ` AND featured = TRUE`;
    }
    if (bestseller === 'true' || bestseller === '1') {
      sql += ` AND bestseller = TRUE`;
    }
    if (search && search.trim()) {
      sql += ` AND (name ILIKE $${i} OR description ILIKE $${i} OR category ILIKE $${i} OR COALESCE(tags,'') ILIKE $${i})`;
      params.push(`%${search.trim()}%`);
      i++;
    }

    if (sort === 'price-asc') sql += ' ORDER BY COALESCE(sale_price, price) ASC';
    else if (sort === 'price-desc') sql += ' ORDER BY COALESCE(sale_price, price) DESC';
    else if (sort === 'name') sql += ' ORDER BY name ASC';
    else sql += ' ORDER BY featured DESC, bestseller DESC, created_at DESC';

    const products = await query(sql, params);
    res.json({ success: true, data: products.map(hydrateProduct) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/products/categories — public category names from categories table + products
router.get('/categories', async (req, res) => {
  try {
    const catRows = await query(
      'SELECT name FROM categories WHERE is_visible = TRUE ORDER BY sort_order ASC, name ASC'
    );
    if (catRows.length > 0) {
      return res.json({ success: true, data: catRows.map((c) => c.name) });
    }
    const cats = await query(
      `SELECT DISTINCT category FROM products WHERE is_active = TRUE AND status = 'published' ORDER BY category`
    );
    res.json({ success: true, data: cats.map((c) => c.category) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/products/admin/all — admin full product list (drafts, published, search, sort, pagination)
router.get('/admin/all', protect, adminOnly, async (req, res) => {
  try {
    const { search, category, status, sort, page = 1, limit = 20 } = req.query;
    const where = ['is_active = TRUE'];
    const params = [];
    let i = 1;

    if (search && search.trim()) {
      where.push(`(name ILIKE $${i} OR COALESCE(sku,'') ILIKE $${i} OR category ILIKE $${i})`);
      params.push(`%${search.trim()}%`);
      i++;
    }
    if (category && category !== 'All') {
      where.push(`LOWER(category) = LOWER($${i++})`);
      params.push(category);
    }
    if (status && status !== 'all') {
      if (status === 'low_stock') {
        where.push('stock > 0 AND stock <= low_stock_threshold');
      } else if (status === 'out_of_stock') {
        where.push('stock <= 0');
      } else if (status === 'draft' || status === 'published') {
        where.push(`status = $${i++}`);
        params.push(status);
      }
    }

    const orderMap = {
      newest: 'created_at DESC',
      oldest: 'created_at ASC',
      'price-asc': 'COALESCE(sale_price, price) ASC',
      'price-desc': 'COALESCE(sale_price, price) DESC',
      'stock-asc': 'stock ASC',
      'stock-desc': 'stock DESC',
      name: 'name ASC',
    };
    const orderBy = orderMap[sort] || 'created_at DESC';

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const offset = (pageNum - 1) * limitNum;

    const whereSql = where.join(' AND ');
    const countRows = await query(`SELECT COUNT(*)::int AS total FROM products WHERE ${whereSql}`, params);
    const total = countRows[0]?.total || 0;

    const rows = await query(
      `SELECT * FROM products WHERE ${whereSql} ORDER BY ${orderBy} LIMIT $${i++} OFFSET $${i++}`,
      [...params, limitNum, offset]
    );

    res.json({
      success: true,
      data: rows.map(hydrateProduct),
      pagination: { total, page: pageNum, limit: limitNum, pages: Math.max(1, Math.ceil(total / limitNum)) },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/products/customization-upload — customer image upload for personalised gifts
router.post('/customization-upload', protect, upload.single('photo'), verifyUploadedImages, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Image file is required' });
    }
    res.status(201).json({ success: true, data: { url: uploadedFileUrl(req.file) } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/products/:slug — public product detail
router.get('/:slug', async (req, res) => {
  try {
    const product = await getOne(
      `SELECT * FROM products WHERE slug = $1 AND is_active = TRUE AND status = 'published'`,
      [req.params.slug]
    );
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    const reviews = await query(
      `SELECT r.*, u.name AS user_name FROM reviews r
       JOIN users u ON u.id = r.user_id
       WHERE r.type = 'product' AND r.ref_id = $1 AND r.is_approved = TRUE
       ORDER BY r.created_at DESC`,
      [product.id]
    );
    res.json({ success: true, data: { ...hydrateProduct(product), reviews } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Multi-image upload handler (accepts both 'photos' array and legacy 'photo' single file)
const uploadProductImages = upload.fields([
  { name: 'photos', maxCount: 8 },
  { name: 'photo', maxCount: 1 },
]);

function collectUploadedPaths(files) {
  const urls = [];
  if (files?.photo) {
    for (const f of files.photo) urls.push(uploadedFileUrl(f));
  }
  if (files?.photos) {
    for (const f of files.photos) urls.push(uploadedFileUrl(f));
  }
  return urls;
}

// POST /api/products — admin create product
router.post('/', protect, adminOnly, uploadProductImages, verifyUploadedImages, async (req, res) => {
  try {
    const {
      name,
      category,
      description,
      sku,
      price,
      sale_price,
      stock,
      low_stock_threshold,
      tags,
      customization_options,
      customization_fee,
      status,
    } = req.body;

    if (!name?.trim() || !category?.trim() || price === undefined || price === '') {
      return res.status(400).json({ success: false, message: 'Product name, category, and regular price are required' });
    }

    const numericPrice = Number(price);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      return res.status(400).json({ success: false, message: 'Price must be a valid non-negative number' });
    }

    const numericSale = sale_price !== undefined && sale_price !== '' && sale_price !== null ? Number(sale_price) : null;
    if (numericSale !== null && (Number.isNaN(numericSale) || numericSale < 0 || numericSale > numericPrice)) {
      return res.status(400).json({ success: false, message: 'Discount price must be between 0 and regular price' });
    }

    const numericStock = Math.max(0, parseInt(stock, 10) || 0);
    const threshold = Math.max(0, parseInt(low_stock_threshold, 10) || 5);
    const baseSlug = toSlug(req.body.slug || name);
    const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
    const uploaded = collectUploadedPaths(req.files);
    const primaryPhoto = uploaded[0] || null;
    const isAvailable = numericStock > 0 ? toBool(req.body.is_available, true) : false;
    const prodStatus = status === 'draft' ? 'draft' : 'published';
    const customFee = Math.max(0, Number(customization_fee || 0) || 0);

    const rows = await query(
      `INSERT INTO products
         (name, slug, sku, category, description, price, sale_price, stock, low_stock_threshold,
          photo, photos, tags, is_customizable, customization_options, customization_fee, featured, bestseller,
          is_available, status, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,TRUE)
       RETURNING *`,
      [
        name.trim(),
        slug,
        sku?.trim() || null,
        category.trim(),
        description || null,
        numericPrice,
        numericSale,
        numericStock,
        threshold,
        primaryPhoto,
        JSON.stringify(uploaded),
        tags || null,
        toBool(req.body.is_customizable, false),
        customization_options || null,
        customFee,
        toBool(req.body.featured, false),
        toBool(req.body.bestseller, false),
        isAvailable,
        prodStatus,
      ]
    );

    // Ensure category exists in categories table
    await query(
      `INSERT INTO categories (name, slug) VALUES ($1, $2) ON CONFLICT (name) DO NOTHING`,
      [category.trim(), toSlug(category)]
    );

    await logAdminAction(req, 'PRODUCT_CREATED', 'product', rows[0].id, { name: rows[0].name, price: numericPrice, stock: numericStock });
    res.status(201).json({ success: true, data: hydrateProduct(rows[0]) });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ success: false, message: 'A product with this SKU or slug already exists' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/products/:id — admin update product
router.put('/:id', protect, adminOnly, uploadProductImages, verifyUploadedImages, async (req, res) => {
  try {
    const existing = await getOne('SELECT * FROM products WHERE id = $1', [req.params.id]);
    if (!existing) return res.status(404).json({ success: false, message: 'Product not found' });

    const name = req.body.name !== undefined ? req.body.name.trim() : existing.name;
    const category = req.body.category !== undefined ? req.body.category.trim() : existing.category;
    const description = req.body.description !== undefined ? req.body.description : existing.description;
    const sku = req.body.sku !== undefined ? (req.body.sku.trim() || null) : existing.sku;
    const price = req.body.price !== undefined ? Number(req.body.price) : Number(existing.price);
    const sale_price =
      req.body.sale_price !== undefined
        ? req.body.sale_price === '' || req.body.sale_price === null
          ? null
          : Number(req.body.sale_price)
        : existing.sale_price;
    const stock = req.body.stock !== undefined ? Math.max(0, parseInt(req.body.stock, 10) || 0) : existing.stock;
    const low_stock_threshold =
      req.body.low_stock_threshold !== undefined
        ? Math.max(0, parseInt(req.body.low_stock_threshold, 10) || 0)
        : existing.low_stock_threshold;
    const tags = req.body.tags !== undefined ? req.body.tags : existing.tags;
    const is_customizable =
      req.body.is_customizable !== undefined ? toBool(req.body.is_customizable) : existing.is_customizable;
    const customization_options =
      req.body.customization_options !== undefined ? req.body.customization_options : existing.customization_options;
    const customization_fee =
      req.body.customization_fee !== undefined
        ? Math.max(0, Number(req.body.customization_fee || 0) || 0)
        : Number(existing.customization_fee || 0);
    const featured = req.body.featured !== undefined ? toBool(req.body.featured) : existing.featured;
    const bestseller = req.body.bestseller !== undefined ? toBool(req.body.bestseller) : existing.bestseller;
    const status =
      req.body.status !== undefined ? (req.body.status === 'draft' ? 'draft' : 'published') : existing.status;
    const is_available =
      stock <= 0
        ? false
        : req.body.is_available !== undefined
        ? toBool(req.body.is_available)
        : existing.is_available;

    // Combine retained existing images + newly uploaded images
    const retained =
      req.body.existing_photos !== undefined
        ? parsePhotosField(req.body.existing_photos)
        : parsePhotosField(existing.photos).length
        ? parsePhotosField(existing.photos)
        : existing.photo
        ? [existing.photo]
        : [];
    const uploaded = collectUploadedPaths(req.files);
    const mergedPhotos = [...retained, ...uploaded];
    const primaryPhoto = mergedPhotos[0] || null;

    const rows = await query(
      `UPDATE products
       SET name=$1, sku=$2, category=$3, description=$4, price=$5, sale_price=$6, stock=$7,
           low_stock_threshold=$8, photo=$9, photos=$10, tags=$11, is_customizable=$12,
           customization_options=$13, customization_fee=$14,
           featured=$15, bestseller=$16, is_available=$17, status=$18
       WHERE id=$19
       RETURNING *`,
      [
        name,
        sku,
        category,
        description,
        price,
        sale_price,
        stock,
        low_stock_threshold,
        primaryPhoto,
        JSON.stringify(mergedPhotos),
        tags,
        is_customizable,
        customization_options,
        customization_fee,
        featured,
        bestseller,
        is_available,
        status,
        req.params.id,
      ]
    );

    await logAdminAction(req, 'PRODUCT_UPDATED', 'product', req.params.id, { name, price, stock, status });
    res.json({ success: true, data: hydrateProduct(rows[0]) });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ success: false, message: 'SKU or slug already exists on another product' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/products/:id/stock — safe atomic stock adjustment (add / reduce / set)
router.patch('/:id/stock', protect, adminOnly, async (req, res) => {
  try {
    const { mode = 'set', quantity = 0, is_available } = req.body;
    const qty = Math.max(0, parseInt(quantity, 10) || 0);

    const existing = await getOne('SELECT * FROM products WHERE id = $1', [req.params.id]);
    if (!existing) return res.status(404).json({ success: false, message: 'Product not found' });

    let nextStock = existing.stock;
    if (mode === 'add') nextStock = existing.stock + qty;
    else if (mode === 'reduce') nextStock = Math.max(0, existing.stock - qty);
    else nextStock = qty;

    const nextAvailable =
      nextStock <= 0
        ? false
        : is_available !== undefined
        ? Boolean(is_available)
        : existing.is_available || existing.stock === 0;

    const rows = await query(
      `UPDATE products SET stock = $1, is_available = $2 WHERE id = $3 RETURNING *`,
      [nextStock, nextAvailable, req.params.id]
    );

    await logAdminAction(req, 'STOCK_UPDATED', 'product', req.params.id, {
      name: existing.name,
      mode,
      from: existing.stock,
      to: nextStock,
    });
    res.json({ success: true, data: hydrateProduct(rows[0]) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/products/:id — admin soft-delete (preserves order history integrity)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const existing = await getOne('SELECT * FROM products WHERE id = $1', [req.params.id]);
    if (!existing) return res.status(404).json({ success: false, message: 'Product not found' });

    await query('UPDATE products SET is_active = FALSE, status = $1 WHERE id = $2', ['draft', req.params.id]);
    await logAdminAction(req, 'PRODUCT_DELETED', 'product', req.params.id, { name: existing.name });
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
