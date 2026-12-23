-- ============================================================
-- Edappadi Event Management — PostgreSQL Schema
-- Run: psql -U postgres -d edappadi_events -f schema.sql
-- ============================================================

-- Users
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  phone         VARCHAR(15)  NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(20)  NOT NULL DEFAULT 'customer' CHECK (role IN ('customer','admin','staff')),
  avatar        VARCHAR(255),
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role  ON users(role);

-- Services
CREATE TABLE IF NOT EXISTS services (
  id          SERIAL PRIMARY KEY,
  title       VARCHAR(150) NOT NULL,
  category    VARCHAR(80)  NOT NULL,
  description TEXT,
  price       NUMERIC(10,2) NOT NULL,
  price_unit  VARCHAR(50)  NOT NULL DEFAULT 'per event',
  photo       VARCHAR(255),
  tags        VARCHAR(255),
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order  INT NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_services_category  ON services(category);
CREATE INDEX IF NOT EXISTS idx_services_is_active ON services(is_active);

-- Service Packages
CREATE TABLE IF NOT EXISTS service_packages (
  id          SERIAL PRIMARY KEY,
  service_id  INT NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  name        VARCHAR(100) NOT NULL,
  description TEXT,
  price       NUMERIC(10,2) NOT NULL,
  features    TEXT,
  is_popular  BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Bookings
CREATE TABLE IF NOT EXISTS bookings (
  id             SERIAL PRIMARY KEY,
  booking_code   VARCHAR(20) NOT NULL UNIQUE,
  user_id        INT NOT NULL REFERENCES users(id),
  service_id     INT NOT NULL REFERENCES services(id),
  package_id     INT REFERENCES service_packages(id),
  event_type     VARCHAR(100) NOT NULL,
  event_date     DATE NOT NULL,
  event_time     TIME,
  venue          VARCHAR(255),
  city           VARCHAR(100),
  guest_count    INT NOT NULL DEFAULT 0,
  special_notes  TEXT,
  total_amount   NUMERIC(10,2) NOT NULL DEFAULT 0,
  advance_paid   NUMERIC(10,2) NOT NULL DEFAULT 0,
  balance_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  status         VARCHAR(20)  NOT NULL DEFAULT 'pending'
                   CHECK (status IN ('pending','confirmed','in_progress','completed','cancelled')),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_bookings_user_id    ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status     ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_event_date ON bookings(event_date);

-- Products
CREATE TABLE IF NOT EXISTS products (
  id                    SERIAL PRIMARY KEY,
  name                  VARCHAR(200) NOT NULL,
  slug                  VARCHAR(200) NOT NULL UNIQUE,
  category              VARCHAR(80)  NOT NULL,
  description           TEXT,
  price                 NUMERIC(10,2) NOT NULL,
  sale_price            NUMERIC(10,2),
  stock                 INT NOT NULL DEFAULT 0,
  photo                 VARCHAR(255),
  photos                TEXT,
  tags                  VARCHAR(255),
  is_customizable       BOOLEAN NOT NULL DEFAULT FALSE,
  customization_options TEXT,
  is_active             BOOLEAN NOT NULL DEFAULT TRUE,
  featured              BOOLEAN NOT NULL DEFAULT FALSE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_products_category  ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_featured  ON products(featured);
CREATE INDEX IF NOT EXISTS idx_products_slug      ON products(slug);

-- Cart
CREATE TABLE IF NOT EXISTS cart (
  id            SERIAL PRIMARY KEY,
  user_id       INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id    INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity      INT NOT NULL DEFAULT 1,
  customization TEXT,
  added_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, product_id)
);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
  id                   SERIAL PRIMARY KEY,
  order_code           VARCHAR(20) NOT NULL UNIQUE,
  user_id              INT NOT NULL REFERENCES users(id),
  total_amount         NUMERIC(10,2) NOT NULL,
  delivery_fee         NUMERIC(10,2) NOT NULL DEFAULT 0,
  discount             NUMERIC(10,2) NOT NULL DEFAULT 0,
  final_amount         NUMERIC(10,2) NOT NULL,
  payment_status       VARCHAR(20) NOT NULL DEFAULT 'pending'
                         CHECK (payment_status IN ('pending','paid','failed','refunded')),
  payment_method       VARCHAR(50),
  razorpay_order_id    VARCHAR(100),
  razorpay_payment_id  VARCHAR(100),
  delivery_name        VARCHAR(100),
  delivery_phone       VARCHAR(15),
  delivery_address     TEXT,
  delivery_city        VARCHAR(100),
  delivery_pincode     VARCHAR(10),
  order_status         VARCHAR(30) NOT NULL DEFAULT 'placed'
                         CHECK (order_status IN ('placed','processing','shipped','out_for_delivery','delivered','cancelled')),
  tracking_notes       TEXT,
  estimated_date       DATE,
  delivered_at         TIMESTAMPTZ,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_orders_user_id      ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_order_status ON orders(order_status);
CREATE INDEX IF NOT EXISTS idx_orders_order_code   ON orders(order_code);

-- Order Items
CREATE TABLE IF NOT EXISTS order_items (
  id            SERIAL PRIMARY KEY,
  order_id      INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id    INT NOT NULL REFERENCES products(id),
  quantity      INT NOT NULL,
  price         NUMERIC(10,2) NOT NULL,
  customization TEXT
);

-- Delivery Tracking
CREATE TABLE IF NOT EXISTS delivery_tracking (
  id          SERIAL PRIMARY KEY,
  order_id    INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status      VARCHAR(100) NOT NULL,
  description TEXT,
  location    VARCHAR(200),
  tracked_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Payments
CREATE TABLE IF NOT EXISTS payments (
  id                   SERIAL PRIMARY KEY,
  reference_type       VARCHAR(20) NOT NULL CHECK (reference_type IN ('booking','order')),
  reference_id         INT NOT NULL,
  user_id              INT NOT NULL REFERENCES users(id),
  amount               NUMERIC(10,2) NOT NULL,
  currency             VARCHAR(5) NOT NULL DEFAULT 'INR',
  payment_method       VARCHAR(50),
  razorpay_order_id    VARCHAR(100),
  razorpay_payment_id  VARCHAR(100),
  razorpay_signature   VARCHAR(255),
  status               VARCHAR(20) NOT NULL DEFAULT 'created'
                         CHECK (status IN ('created','captured','failed','refunded')),
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_payments_ref ON payments(reference_type, reference_id);

-- Custom Orders
CREATE TABLE IF NOT EXISTS custom_orders (
  id             SERIAL PRIMARY KEY,
  order_code     VARCHAR(20) NOT NULL UNIQUE,
  user_id        INT NOT NULL REFERENCES users(id),
  product_type   VARCHAR(100) NOT NULL,
  recipient_name VARCHAR(100),
  custom_message TEXT,
  photo_url      VARCHAR(255),
  size           VARCHAR(50),
  color          VARCHAR(50),
  quantity       INT NOT NULL DEFAULT 1,
  special_notes  TEXT,
  budget         NUMERIC(10,2),
  quoted_price   NUMERIC(10,2),
  status         VARCHAR(20) NOT NULL DEFAULT 'requested'
                   CHECK (status IN ('requested','quoted','confirmed','in_production','shipped','delivered','cancelled')),
  delivery_date  DATE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_custom_orders_user_id ON custom_orders(user_id);
CREATE INDEX IF NOT EXISTS idx_custom_orders_status  ON custom_orders(status);

-- Reviews
CREATE TABLE IF NOT EXISTS reviews (
  id          SERIAL PRIMARY KEY,
  user_id     INT NOT NULL REFERENCES users(id),
  type        VARCHAR(10) NOT NULL CHECK (type IN ('service','product')),
  ref_id      INT NOT NULL,
  rating      SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title       VARCHAR(200),
  comment     TEXT,
  is_approved BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_reviews_ref ON reviews(type, ref_id);

-- Coupons
CREATE TABLE IF NOT EXISTS coupons (
  id          SERIAL PRIMARY KEY,
  code        VARCHAR(30) NOT NULL UNIQUE,
  type        VARCHAR(10) NOT NULL CHECK (type IN ('percent','flat')),
  value       NUMERIC(10,2) NOT NULL,
  min_order   NUMERIC(10,2) NOT NULL DEFAULT 0,
  max_uses    INT NOT NULL DEFAULT 100,
  used_count  INT NOT NULL DEFAULT 0,
  valid_from  DATE NOT NULL,
  valid_until DATE NOT NULL,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DO $$ BEGIN
  CREATE TRIGGER trg_users_updated_at    BEFORE UPDATE ON users    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TRIGGER trg_services_updated_at BEFORE UPDATE ON services FOR EACH ROW EXECUTE FUNCTION update_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TRIGGER trg_bookings_updated_at BEFORE UPDATE ON bookings FOR EACH ROW EXECUTE FUNCTION update_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TRIGGER trg_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TRIGGER trg_orders_updated_at   BEFORE UPDATE ON orders   FOR EACH ROW EXECUTE FUNCTION update_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TRIGGER trg_custom_orders_updated_at BEFORE UPDATE ON custom_orders FOR EACH ROW EXECUTE FUNCTION update_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
