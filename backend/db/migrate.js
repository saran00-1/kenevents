import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function runMigrations() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 0. Bootstrap base schema on fresh/empty databases (e.g., new Render/Neon/Supabase DB)
    const { rows: baseCheck } = await client.query(`SELECT to_regclass('public.users') AS tbl`);
    if (!baseCheck[0]?.tbl) {
      const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      await client.query(schemaSql);
      console.log('   DB:  ✅ Base schema.sql initialized on empty database');
    }

    // 0b. Seed default services & gift products ONLY when tables are empty
    const { rows: svcCount } = await client.query('SELECT COUNT(*)::int AS cnt FROM services');
    if (svcCount[0]?.cnt === 0) {
      await client.query(`
        INSERT INTO services (title, category, description, price, price_unit, tags, is_active, sort_order)
        VALUES
          ('Wedding Planning & Decoration', 'Wedding',       'Complete wedding management including stage, floral, lighting, and coordination.', 50000, 'per event',   'wedding,decoration,stage',    TRUE, 1),
          ('Birthday Party Setup',          'Birthday',      'Full birthday party with balloon decor, photo booth, DJ, and theming.',           8000,  'per event',   'birthday,balloon,dj',         TRUE, 2),
          ('DJ & Sound System',             'DJ & Sound',    'Concert-grade audio, LED walls, laser shows, and professional DJ.',               8000,  'per event',   'dj,sound,lighting',           TRUE, 3),
          ('Photography & Videography',     'Photography',   'Candid, traditional, drone, and cinematic event coverage.',                       12000, 'per event',   'photography,video,drone',     TRUE, 4),
          ('Premium Catering',              'Catering',      'Multi-cuisine catering with live counters and professional staff.',               120,   'per plate',   'catering,food,veg,nonveg',    TRUE, 5),
          ('Stage & Floral Decoration',     'Decoration',    'Custom stage with premium fresh flowers, LED backdrop, and theming.',             15000, 'per event',   'stage,flowers,backdrop',      TRUE, 6),
          ('Makeup & Bridal Styling',       'Makeup',        'Professional bridal and party makeup using luxury brands.',                       4500,  'per session', 'makeup,bridal,styling',       TRUE, 7),
          ('Chenda Melam',                  'Traditional',   'Traditional percussion ensemble for weddings and cultural events.',               5000,  'per event',   'chenda,traditional,cultural', TRUE, 8),
          ('Event Anchoring',               'Entertainment', 'Professional bilingual anchors for all celebrations.',                            3000,  'per event',   'anchor,mc,bilingual',         TRUE, 9)
      `);
      console.log('   DB:  ✅ Default services seeded');
    }

    const { rows: prodCount } = await client.query('SELECT COUNT(*)::int AS cnt FROM products');
    if (prodCount[0]?.cnt === 0) {
      await client.query(`
        INSERT INTO products (name, slug, category, description, price, stock, is_customizable, featured, is_active)
        VALUES
          ('Customized Photo Frame',  'customized-photo-frame',  'Photo Frames',  'Premium frame with custom photo and message.',         599,  50,  TRUE,  TRUE,  TRUE),
          ('Custom Name Cushion',     'custom-name-cushion',     'Cushions',      'Soft cushion with personalised name or photo.',        499,  40,  TRUE,  TRUE,  TRUE),
          ('Personalized Mug',        'personalized-mug',        'Mugs',          'Ceramic mug with custom photo or message.',            299,  100, TRUE,  TRUE,  TRUE),
          ('Teddy Bear with Message', 'teddy-bear-message',      'Teddies',       'Giant premium teddy with custom embroidered message.', 1299, 20,  TRUE,  TRUE,  TRUE),
          ('Photo Gift Hamper',       'photo-gift-hamper',       'Hampers',       'Curated hamper with frame, mug, cushion and more.',    1999, 15,  TRUE,  TRUE,  TRUE),
          ('LED Name Frame',          'led-name-frame',          'LED Gifts',     'Beautiful LED frame with custom name or message.',     899,  25,  TRUE,  TRUE,  TRUE),
          ('Chocolate Gift Box',      'chocolate-gift-box',      'Food Gifts',    'Premium chocolate assortment in a gift box.',          599,  60,  FALSE, FALSE, TRUE),
          ('Wedding Return Gift Set', 'wedding-return-gift-set', 'Wedding Gifts', 'Elegant return gift set for weddings.',                399,  100, FALSE, TRUE,  TRUE)
        ON CONFLICT (slug) DO NOTHING
      `);
      console.log('   DB:  ✅ Default gift products seeded');
    }

    // 1. Users table — support Google OAuth users, last login & super_admin role
    await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id VARCHAR(100);
      ALTER TABLE users ADD COLUMN IF NOT EXISTS auth_provider VARCHAR(20) NOT NULL DEFAULT 'local';
      ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ;
      ALTER TABLE users ALTER COLUMN phone DROP NOT NULL;
      ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL;
      ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
      ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('customer','admin','super_admin','staff'));
    `);
    await client.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_id ON users(google_id) WHERE google_id IS NOT NULL;
    `);

    // 1b. Server-side Sessions (SHA-256 hashed opaque tokens, revocable)
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_sessions (
        id            SERIAL PRIMARY KEY,
        token_hash    VARCHAR(64) NOT NULL UNIQUE,
        user_id       INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        role_at_issue VARCHAR(20) NOT NULL,
        ip            VARCHAR(64),
        user_agent    VARCHAR(255),
        created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        last_seen_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        expires_at    TIMESTAMPTZ NOT NULL,
        revoked_at    TIMESTAMPTZ
      );
      CREATE INDEX IF NOT EXISTS idx_user_sessions_user ON user_sessions(user_id);
      CREATE INDEX IF NOT EXISTS idx_user_sessions_expires ON user_sessions(expires_at);
    `);

    // 1c. Security Events & Monitoring Log
    await client.query(`
      CREATE TABLE IF NOT EXISTS security_events (
        id         SERIAL PRIMARY KEY,
        event_type VARCHAR(80) NOT NULL,
        user_id    INT REFERENCES users(id) ON DELETE SET NULL,
        email      VARCHAR(150),
        ip         VARCHAR(64),
        path       VARCHAR(255),
        method     VARCHAR(12),
        details    JSONB,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_security_events_created ON security_events(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_security_events_type ON security_events(event_type);
    `);

    // 2. Categories table
    await client.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id          SERIAL PRIMARY KEY,
        name        VARCHAR(100) NOT NULL UNIQUE,
        slug        VARCHAR(120) NOT NULL UNIQUE,
        description TEXT,
        image       VARCHAR(255),
        is_visible  BOOLEAN NOT NULL DEFAULT TRUE,
        sort_order  INT NOT NULL DEFAULT 0,
        created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);
      CREATE INDEX IF NOT EXISTS idx_categories_visible ON categories(is_visible);
    `);

    await client.query(`
      INSERT INTO categories (name, slug)
      SELECT DISTINCT p.category,
             LOWER(REGEXP_REPLACE(TRIM(p.category), '[^a-zA-Z0-9]+', '-', 'g'))
      FROM products p
      WHERE p.category IS NOT NULL AND TRIM(p.category) <> ''
      ON CONFLICT (name) DO NOTHING;
    `);

    // 3. Products table upgrades (including personalisation fee)
    await client.query(`
      ALTER TABLE products ADD COLUMN IF NOT EXISTS sku VARCHAR(80);
      ALTER TABLE products ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'published';
      ALTER TABLE products ADD COLUMN IF NOT EXISTS is_available BOOLEAN NOT NULL DEFAULT TRUE;
      ALTER TABLE products ADD COLUMN IF NOT EXISTS bestseller BOOLEAN NOT NULL DEFAULT FALSE;
      ALTER TABLE products ADD COLUMN IF NOT EXISTS low_stock_threshold INT NOT NULL DEFAULT 5;
      ALTER TABLE products ADD COLUMN IF NOT EXISTS customization_fee NUMERIC(10,2) NOT NULL DEFAULT 0;
      ALTER TABLE products ALTER COLUMN photo TYPE TEXT;
      ALTER TABLE services ALTER COLUMN photo TYPE TEXT;
      ALTER TABLE custom_orders ALTER COLUMN photo_url TYPE TEXT;
      ALTER TABLE categories ALTER COLUMN image TYPE TEXT;
      ALTER TABLE reviews ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE;
      CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
      CREATE INDEX IF NOT EXISTS idx_products_bestseller ON products(bestseller);
    `);

    await client.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_products_sku_unique
      ON products(sku) WHERE sku IS NOT NULL AND TRIM(sku) <> '';
    `);

    // 4. Orders upgrades (status + gift card redemption tracking)
    await client.query(`
      ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_order_status_check;
      ALTER TABLE orders ADD CONSTRAINT orders_order_status_check
        CHECK (order_status IN ('pending','placed','confirmed','processing','shipped','out_for_delivery','delivered','cancelled'));
      ALTER TABLE orders ADD COLUMN IF NOT EXISTS gift_card_code VARCHAR(40);
      ALTER TABLE orders ADD COLUMN IF NOT EXISTS gift_card_discount NUMERIC(10,2) NOT NULL DEFAULT 0;
    `);

    // 5. Homepage settings table
    await client.query(`
      CREATE TABLE IF NOT EXISTS homepage_settings (
        id         SERIAL PRIMARY KEY,
        key        VARCHAR(80) NOT NULL UNIQUE,
        value      JSONB NOT NULL DEFAULT '{}'::jsonb,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    await client.query(`
      INSERT INTO homepage_settings (key, value)
      VALUES (
        'promo_banner',
        '{"enabled":false,"eyebrow":"Seasonal Edition","title":"","subtitle":"","ctaLabel":"Explore Boutique","ctaHref":"/shop"}'::jsonb
      )
      ON CONFLICT (key) DO NOTHING;
    `);

    // 6. Admin activity logs table
    await client.query(`
      CREATE TABLE IF NOT EXISTS admin_logs (
        id          SERIAL PRIMARY KEY,
        admin_id    INT REFERENCES users(id) ON DELETE SET NULL,
        admin_email VARCHAR(150),
        action      VARCHAR(100) NOT NULL,
        entity_type VARCHAR(50),
        entity_id   VARCHAR(80),
        details     JSONB,
        created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_admin_logs_created ON admin_logs(created_at DESC);
    `);

    // 7. Digital Gift Card Designs & Settings
    await client.query(`
      CREATE TABLE IF NOT EXISTS gift_card_designs (
        id           SERIAL PRIMARY KEY,
        name         VARCHAR(100) NOT NULL,
        theme        VARCHAR(60)  NOT NULL DEFAULT 'editorial',
        bg_style     VARCHAR(255) NOT NULL,
        accent_color VARCHAR(30)  NOT NULL DEFAULT '#D1B883',
        text_color   VARCHAR(30)  NOT NULL DEFAULT '#F4F1EA',
        is_active    BOOLEAN NOT NULL DEFAULT TRUE,
        sort_order   INT NOT NULL DEFAULT 0,
        created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await client.query(`
      INSERT INTO gift_card_designs (name, theme, bg_style, accent_color, text_color, sort_order)
      SELECT * FROM (VALUES
        ('Emerald Crest', 'wedding', 'linear-gradient(135deg, #0E3B28 0%, #166A47 100%)', '#D1B883', '#F4F1EA', 1),
        ('Obsidian Gold', 'luxury',  'linear-gradient(135deg, #101412 0%, #242E29 100%)', '#D1B883', '#F4F1EA', 2),
        ('Warm Ivory',    'birthday','linear-gradient(135deg, #FAF8F4 0%, #ECE6DA 100%)', '#8A6D3B', '#1A1D1B', 3),
        ('Rose Champagne','anniversary','linear-gradient(135deg, #3A2525 0%, #5B3836 100%)', '#E5C89A', '#FAF8F4', 4)
      ) AS v(name, theme, bg_style, accent_color, text_color, sort_order)
      WHERE NOT EXISTS (SELECT 1 FROM gift_card_designs);
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS gift_card_settings (
        id         SERIAL PRIMARY KEY,
        key        VARCHAR(80) NOT NULL UNIQUE,
        value      JSONB NOT NULL DEFAULT '{}'::jsonb,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await client.query(`
      INSERT INTO gift_card_settings (key, value)
      VALUES (
        'config',
        '{"amounts":[250,500,1000,2000],"expiryDays":365,"minOrderToRedeem":0,"allowPartialRedemption":true,"terms":"Valid across the Kens Events Gift Boutique. Non-refundable and not exchangeable for cash."}'::jsonb
      )
      ON CONFLICT (key) DO NOTHING;
    `);

    // 8. Issued Digital Gift Cards
    await client.query(`
      CREATE TABLE IF NOT EXISTS gift_cards (
        id                  SERIAL PRIMARY KEY,
        code                VARCHAR(32) UNIQUE,
        purchaser_id        INT NOT NULL REFERENCES users(id),
        design_id           INT REFERENCES gift_card_designs(id) ON DELETE SET NULL,
        amount              NUMERIC(10,2) NOT NULL CHECK (amount > 0),
        balance             NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (balance >= 0),
        receiver_name       VARCHAR(120) NOT NULL,
        receiver_email      VARCHAR(150) NOT NULL,
        greeting            TEXT,
        delivery_mode       VARCHAR(20) NOT NULL DEFAULT 'immediate' CHECK (delivery_mode IN ('immediate','scheduled')),
        scheduled_for       DATE,
        status              VARCHAR(24) NOT NULL DEFAULT 'pending_payment'
                              CHECK (status IN ('pending_payment','active','partially_used','redeemed','expired','cancelled')),
        payment_status      VARCHAR(20) NOT NULL DEFAULT 'pending'
                              CHECK (payment_status IN ('pending','paid','failed','refunded')),
        razorpay_order_id   VARCHAR(100),
        razorpay_payment_id VARCHAR(100),
        issued_at           TIMESTAMPTZ,
        expires_at          TIMESTAMPTZ,
        created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_gift_cards_code ON gift_cards(code);
      CREATE INDEX IF NOT EXISTS idx_gift_cards_purchaser ON gift_cards(purchaser_id);
      CREATE INDEX IF NOT EXISTS idx_gift_cards_status ON gift_cards(status);
    `);

    // 9. Gift Card Redemptions
    await client.query(`
      CREATE TABLE IF NOT EXISTS gift_card_redemptions (
        id           SERIAL PRIMARY KEY,
        gift_card_id INT NOT NULL REFERENCES gift_cards(id) ON DELETE CASCADE,
        order_id     INT REFERENCES orders(id) ON DELETE SET NULL,
        user_id      INT NOT NULL REFERENCES users(id),
        amount       NUMERIC(10,2) NOT NULL CHECK (amount > 0),
        redeemed_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_gc_redemptions_card ON gift_card_redemptions(gift_card_id);
    `);

    // 10. Group Gifting Campaigns (Gift Together)
    await client.query(`
      CREATE TABLE IF NOT EXISTS group_campaigns (
        id               SERIAL PRIMARY KEY,
        code             VARCHAR(32) NOT NULL UNIQUE,
        organiser_id     INT NOT NULL REFERENCES users(id),
        product_id       INT NOT NULL REFERENCES products(id),
        title            VARCHAR(160) NOT NULL,
        recipient_name   VARCHAR(120) NOT NULL,
        occasion         VARCHAR(100) NOT NULL,
        message          TEXT,
        target_amount    NUMERIC(10,2) NOT NULL CHECK (target_amount > 0),
        collected_amount NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (collected_amount >= 0),
        status           VARCHAR(20) NOT NULL DEFAULT 'active'
                           CHECK (status IN ('active','funded','completed','expired','cancelled')),
        expires_at       DATE,
        notified_funded  BOOLEAN NOT NULL DEFAULT FALSE,
        created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_group_campaigns_code ON group_campaigns(code);
      CREATE INDEX IF NOT EXISTS idx_group_campaigns_organiser ON group_campaigns(organiser_id);
    `);

    // 11. Group Gifting Contributions
    await client.query(`
      CREATE TABLE IF NOT EXISTS group_contributions (
        id                  SERIAL PRIMARY KEY,
        campaign_id         INT NOT NULL REFERENCES group_campaigns(id) ON DELETE CASCADE,
        contributor_id      INT REFERENCES users(id) ON DELETE SET NULL,
        contributor_name    VARCHAR(120) NOT NULL,
        contributor_email   VARCHAR(150) NOT NULL,
        amount              NUMERIC(10,2) NOT NULL CHECK (amount > 0),
        message             TEXT,
        payment_status      VARCHAR(20) NOT NULL DEFAULT 'pending'
                              CHECK (payment_status IN ('pending','paid','failed','refunded')),
        razorpay_order_id   VARCHAR(100),
        razorpay_payment_id VARCHAR(100),
        paid_at             TIMESTAMPTZ,
        created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_group_contrib_campaign ON group_contributions(campaign_id);
    `);

    await client.query('COMMIT');
    console.log('   DB:  ✅ Schema migrations verified');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('   DB:  ⚠️ Migration error:', err.message);
  } finally {
    client.release();
  }
}
