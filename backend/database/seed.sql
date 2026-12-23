-- ============================================================
-- Edappadi — Seed Data (PostgreSQL)
-- Run AFTER schema.sql:
--   psql -U postgres -d edappadi_events -f seed.sql
-- ============================================================

-- Admin user  (password: Admin@123)
INSERT INTO users (name, email, phone, password_hash, role)
VALUES ('Admin', 'admin@edappadi.com', '7092668847',
        '$2b$10$Yq3QbM9xLkXz8vN1pR5aOeKwJmT6HcUiGfVoDs2yPlEn7rA4WBqM.', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Demo customer  (password: Test@1234)
INSERT INTO users (name, email, phone, password_hash, role)
VALUES ('Test Customer', 'customer@test.com', '9876543210',
        '$2b$10$Yq3QbM9xLkXz8vN1pR5aOeKwJmT6HcUiGfVoDs2yPlEn7rA4WBqM.', 'customer')
ON CONFLICT (email) DO NOTHING;

-- Services
INSERT INTO services (title, category, description, price, price_unit, tags, sort_order) VALUES
('Wedding Planning & Decoration', 'Wedding',       'Complete wedding management including stage decoration, floral arrangements, lighting, and on-day coordination.', 50000, 'per event',  'wedding,decoration,stage',   1),
('Birthday Party Setup',          'Birthday',       'Full birthday party decoration with balloon setups, cake table, photo booth, and lighting.',                       8000,  'per event',  'birthday,balloon,decoration', 2),
('DJ & Sound System',             'DJ & Sound',     'Professional DJ setup with high-quality speakers, microphones, LED lights, and laser effects.',                    8000,  'per event',  'dj,sound,lighting',           3),
('Photography & Videography',     'Photography',    'Candid and traditional photography, cinematic videography, drone shots, and same-day highlights.',                12000, 'per event',  'photography,video,drone',     4),
('Premium Catering',              'Catering',       'Multi-cuisine catering with live counters, professional service staff, and hygienic preparation.',                   120, 'per plate',  'catering,food,veg,nonveg',    5),
('Stage & Floral Decoration',     'Decoration',     'Custom stage designs with premium fresh flowers, LED backdrop, and thematic decoration.',                          15000, 'per event',  'stage,flowers,backdrop',      6),
('Makeup & Bridal Styling',       'Makeup',         'Professional bridal and party makeup by certified artists using luxury brands.',                                    4500, 'per session','makeup,bridal,styling',       7),
('Chenda Melam',                  'Traditional',    'Traditional Kerala percussion ensemble for weddings and cultural events.',                                          5000, 'per event',  'chenda,traditional,cultural', 8),
('Event Anchoring',               'Entertainment',  'Professional bilingual anchors for weddings, corporate events, and all celebrations.',                              3000, 'per event',  'anchor,mc,bilingual',         9)
ON CONFLICT DO NOTHING;

-- Products
INSERT INTO products (name, slug, category, description, price, stock, is_customizable, featured) VALUES
('Customized Photo Frame',   'customized-photo-frame',  'Photo Frames', 'Premium wooden frame with your favourite photo and custom message printed.', 599,  50, TRUE,  TRUE),
('Custom Name Cushion',      'custom-name-cushion',     'Cushions',     'Soft cushion with personalized name, photo, or message printed on it.',      499,  40, TRUE,  TRUE),
('Personalized Mug',         'personalized-mug',        'Mugs',         'Ceramic mug with custom photo or message. Perfect for gifting.',             299, 100, TRUE,  TRUE),
('Teddy Bear with Message',  'teddy-bear-message',      'Teddies',      'Giant premium teddy bear with custom embroidered message.',                 1299,  20, TRUE,  TRUE),
('Photo Gift Hamper',        'photo-gift-hamper',       'Hampers',      'Curated gift hamper with photo frame, mug, cushion and more.',              1999,  15, TRUE,  TRUE),
('Custom Keychain Set',      'custom-keychain-set',     'Keychains',    'Metal keychains with name or photo engraved. Set of 2.',                     199, 200, TRUE,  FALSE),
('Personalized Calendar',    'personalized-calendar',   'Calendars',    '12-month desk calendar with your photos for each month.',                    699,  30, TRUE,  FALSE),
('LED Name Frame',           'led-name-frame',          'LED Gifts',    'Beautiful LED light frame with custom name or message.',                     899,  25, TRUE,  TRUE),
('Chocolate Gift Box',       'chocolate-gift-box',      'Food Gifts',   'Premium chocolate assortment in a beautiful gift box.',                      599,  60, FALSE, FALSE),
('Wedding Return Gift Set',  'wedding-return-gift-set', 'Wedding Gifts','Elegant return gift set suitable for weddings and special occasions.',        399, 100, FALSE, TRUE)
ON CONFLICT (slug) DO NOTHING;

-- Coupon
INSERT INTO coupons (code, type, value, min_order, valid_from, valid_until)
VALUES ('WELCOME10', 'percent', 10.00, 500.00, '2025-01-01', '2026-12-31')
ON CONFLICT (code) DO NOTHING;

SELECT 'Seed data inserted successfully' AS message;
