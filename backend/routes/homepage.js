import express from 'express';
import { query, getOne } from '../config/db.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { logAdminAction } from '../utils/audit.js';

const router = express.Router();

// GET /api/homepage — public live settings + featured/bestseller products
router.get('/', async (req, res) => {
  try {
    const promo = await getOne("SELECT value FROM homepage_settings WHERE key = 'promo_banner'");
    const featured = await query(
      `SELECT * FROM products
       WHERE is_active = TRUE AND status = 'published' AND featured = TRUE
       ORDER BY updated_at DESC LIMIT 8`
    );
    const bestsellers = await query(
      `SELECT * FROM products
       WHERE is_active = TRUE AND status = 'published' AND bestseller = TRUE
       ORDER BY updated_at DESC LIMIT 8`
    );
    res.json({
      success: true,
      data: {
        promo_banner: promo?.value || {
          enabled: false,
          eyebrow: '',
          title: '',
          subtitle: '',
          ctaLabel: 'Explore Boutique',
          ctaHref: '/shop',
        },
        featured,
        bestsellers,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/homepage — admin update promo banner / copy
router.put('/', protect, adminOnly, async (req, res) => {
  try {
    const { promo_banner } = req.body;
    if (!promo_banner || typeof promo_banner !== 'object') {
      return res.status(400).json({ success: false, message: 'promo_banner object required' });
    }
    const value = {
      enabled: Boolean(promo_banner.enabled),
      eyebrow: String(promo_banner.eyebrow || '').slice(0, 80),
      title: String(promo_banner.title || '').slice(0, 160),
      subtitle: String(promo_banner.subtitle || '').slice(0, 260),
      ctaLabel: String(promo_banner.ctaLabel || 'Explore Boutique').slice(0, 40),
      ctaHref: String(promo_banner.ctaHref || '/shop').slice(0, 120),
    };
    await query(
      `INSERT INTO homepage_settings (key, value, updated_at)
       VALUES ('promo_banner', $1::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE SET value = $1::jsonb, updated_at = NOW()`,
      [JSON.stringify(value)]
    );
    await logAdminAction(req, 'HOMEPAGE_UPDATED', 'homepage', 'promo_banner', value);
    res.json({ success: true, data: { promo_banner: value } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
