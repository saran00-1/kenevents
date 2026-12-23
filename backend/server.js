import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import authRoutes from './routes/auth.js';
import serviceRoutes from './routes/services.js';
import bookingRoutes from './routes/bookings.js';
import productRoutes from './routes/products.js';
import categoryRoutes from './routes/categories.js';
import couponRoutes from './routes/coupons.js';
import homepageRoutes from './routes/homepage.js';
import giftCardRoutes from './routes/giftCards.js';
import groupGiftRoutes from './routes/groupGifts.js';
import orderRoutes from './routes/orders.js';
import cartRoutes from './routes/cart.js';
import customOrderRoutes from './routes/customOrders.js';
import adminRoutes from './routes/admin.js';
import reviewRoutes from './routes/reviews.js';
import pool from './config/db.js';
import { runMigrations } from './db/migrate.js';
import { validateEnv, isProduction, ensureCsrfCookie } from './utils/security.js';
import { apiLimiter, authLimiter, lookupLimiter } from './middleware/rateLimiters.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });
validateEnv();

const app = express();
const PORT = process.env.PORT || 5000;

if (isProduction()) {
  app.set('trust proxy', 1);

  // ── Production HTTP -> HTTPS 301 redirect (never redirects localhost) ──
  app.use((req, res, next) => {
    const host = (req.headers.host || '').split(':')[0].toLowerCase();
    const isLocalHost = host === 'localhost' || host === '127.0.0.1' || host === '::1';
    const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
    if (!isLocalHost && forwardedProto === 'http') {
      return res.redirect(301, `https://${req.headers.host}${req.originalUrl}`);
    }
    next();
  });
}

// ── Security Headers (Helmet + tailored CSP) ──────────────────
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' }, // Required for Google OAuth popup
    hsts: isProduction() ? { maxAge: 31536000, includeSubDomains: true } : false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", 'https://accounts.google.com', 'https://checkout.razorpay.com'],
        frameSrc: ["'self'", 'https://accounts.google.com', 'https://api.razorpay.com'],
        connectSrc: [
          "'self'",
          'https://accounts.google.com',
          'https://oauth2.googleapis.com',
          'https://api.razorpay.com',
          'https://lumberjack.razorpay.com',
        ],
        imgSrc: [
          "'self'",
          'data:',
          'blob:',
          'https://lh3.googleusercontent.com',
          'https://images.unsplash.com',
          'https://*.supabase.co',
        ],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com', 'https://accounts.google.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        upgradeInsecureRequests: isProduction() ? [] : null,
      },
    },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  })
);

// Additional Permissions-Policy header
app.use((_req, res, next) => {
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

// ── CORS ──────────────────────────────────────────────────────
const configuredOrigins = String(process.env.ALLOWED_ORIGINS || process.env.CLIENT_URL || '')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const allowedOrigins = isProduction()
  ? configuredOrigins
  : [...new Set([...configuredOrigins, 'http://localhost:5173', 'http://127.0.0.1:5173'])];

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin.replace(/\/+$/, ''))) return cb(null, true);
      cb(new Error('CORS policy blocked this origin'));
    },
    credentials: true,
  })
);

// ── Parsers & Cookies ─────────────────────────────────────────
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());
app.use(ensureCsrfCookie);

// ── Static uploads (nosniff enforced) ─────────────────────────
const uploadsDir = path.join(__dirname, 'uploads');
app.use(
  '/uploads',
  express.static(uploadsDir, {
    dotfiles: 'ignore',
    index: false,
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
    },
  })
);

// ── Rate Limiters & Routes ────────────────────────────────────
app.use('/api', apiLimiter);
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/coupons/validate', lookupLimiter);
app.use('/api/gift-cards/check-balance', lookupLimiter);
app.use('/api/gift-cards/validate', lookupLimiter);

app.use('/api/services', serviceRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/homepage', homepageRoutes);
app.use('/api/gift-cards', giftCardRoutes);
app.use('/api/group-gifts', groupGiftRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/custom-orders', customOrderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', reviewRoutes);

// ── Root & Health check endpoints (public, no auth required) ──
app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'Kens Events backend is running successfully',
    status: 'online',
  });
});

const healthHandler = async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', db: 'connected' });
  } catch {
    res.status(500).json({ status: 'error', db: 'disconnected' });
  }
};

app.get('/health', healthHandler);
app.get('/api/health', healthHandler);

// ── 404 ───────────────────────────────────────────────────────
app.use((req, res) =>
  res.status(404).json({ success: false, message: 'Route not found' })
);

// ── Hardened error handler (no stack/DB leaks in production) ──
app.use((err, _req, res, _next) => {
  if (!isProduction()) {
    console.error(err.stack);
  } else {
    console.error('Server error:', err.message);
  }
  const status = err.status || (err.code === 'LIMIT_FILE_SIZE' ? 413 : 500);
  const message =
    err.code === 'LIMIT_FILE_SIZE'
      ? 'Uploaded file is too large (max 5 MB)'
      : status < 500
      ? err.message
      : isProduction()
      ? 'Internal server error'
      : err.message || 'Server error';
  res.status(status).json({ success: false, message });
});

// ── Start ─────────────────────────────────────────────────────
app.listen(PORT, async () => {
  console.log(`\n🚀 Kens Events API running on http://localhost:${PORT}`);
  console.log(`   Env: ${process.env.NODE_ENV || 'development'}`);
  try {
    await pool.query('SELECT 1');
    console.log('   DB:  ✅ PostgreSQL connected');
    await runMigrations();
  } catch (err) {
    console.error('   DB:  ❌ PostgreSQL NOT connected —', err.message);
  }
  console.log('');
});
