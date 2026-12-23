import express from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { query, getOne, transaction } from '../config/db.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { sendOrderConfirmation, sendOrderStatusUpdate } from '../utils/email.js';
import { logAdminAction } from '../utils/audit.js';

const router = express.Router();
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'placeholder',
});
const genCode = () => 'ORD' + Date.now().toString().slice(-8);

// POST /api/orders — place order (transactional with FOR UPDATE stock lock)
router.post('/', protect, async (req, res) => {
  try {
    const {
      items,
      delivery_name,
      delivery_phone,
      delivery_address,
      delivery_city,
      delivery_pincode,
      coupon_code,
      gift_card_code,
      payment_method,
    } = req.body;
    if (!items?.length || !delivery_name || !delivery_phone || !delivery_address) {
      return res.status(400).json({ success: false, message: 'Items and delivery details required' });
    }

    const result = await transaction(async (client) => {
      let subtotal = 0;
      const resolvedItems = [];

      for (const item of items) {
        const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
        const { rows } = await client.query(
          `SELECT id, name, price, sale_price, stock, is_available, status,
                  COALESCE(customization_fee, 0) AS customization_fee
           FROM products
           WHERE id = $1 AND is_active = TRUE
           FOR UPDATE`,
          [item.product_id]
        );
        const product = rows[0];
        if (!product || product.status !== 'published' || product.is_available === false) {
          throw new Error(`${product?.name || 'Selected product'} is currently unavailable`);
        }
        if (product.stock < qty) {
          throw new Error(
            product.stock === 0
              ? `${product.name} is out of stock`
              : `Only ${product.stock} left in stock for ${product.name}`
          );
        }
        const extraFee = item.customization ? Number(product.customization_fee || 0) : 0;
        const unitPrice = Number(product.sale_price || product.price) + extraFee;
        subtotal += unitPrice * qty;
        resolvedItems.push({ ...item, quantity: qty, unitPrice, name: product.name, prevStock: product.stock });
      }

      // Apply coupon strictly server-side
      let discount = 0;
      if (coupon_code) {
        const { rows: cRows } = await client.query(
          `SELECT * FROM coupons
           WHERE UPPER(code) = UPPER($1) AND is_active = TRUE
             AND valid_from <= CURRENT_DATE AND valid_until >= CURRENT_DATE
             AND used_count < max_uses AND min_order <= $2
           FOR UPDATE`,
          [String(coupon_code).trim(), subtotal]
        );
        const coupon = cRows[0];
        if (coupon) {
          discount =
            coupon.type === 'percent'
              ? Math.min(subtotal, Math.round((subtotal * Number(coupon.value)) / 100))
              : Math.min(subtotal, Number(coupon.value));
          await client.query('UPDATE coupons SET used_count = used_count + 1 WHERE id = $1', [coupon.id]);
        }
      }

      const delivery_fee = subtotal >= 999 ? 0 : 80;
      const beforeGiftCard = Math.max(0, subtotal - discount + delivery_fee);

      // Apply digital gift card strictly server-side with FOR UPDATE lock
      let gift_card_discount = 0;
      let appliedGiftCard = null;
      if (gift_card_code) {
        const { rows: gcRows } = await client.query(
          `SELECT * FROM gift_cards
           WHERE UPPER(code) = UPPER($1) AND payment_status = 'paid'
             AND status IN ('active','partially_used')
             AND (expires_at IS NULL OR expires_at >= NOW())
           FOR UPDATE`,
          [String(gift_card_code).trim()]
        );
        const gc = gcRows[0];
        if (!gc || Number(gc.balance) <= 0) {
          throw new Error('Gift card is invalid, expired, or has zero balance');
        }
        gift_card_discount = Math.min(Number(gc.balance), beforeGiftCard);
        appliedGiftCard = gc;
      }

      const final_amount = Math.max(0, beforeGiftCard - gift_card_discount);
      const order_code = genCode();
      const safeMethod = ['cod', 'whatsapp', 'razorpay'].includes(payment_method) ? payment_method : 'cod';

      let razorpay_order_id = null;
      if (safeMethod === 'razorpay' && process.env.RAZORPAY_KEY_ID && !process.env.RAZORPAY_KEY_ID.includes('placeholder')) {
        try {
          const rzp = await razorpay.orders.create({
            amount: Math.round(final_amount * 100),
            currency: 'INR',
            receipt: order_code,
          });
          razorpay_order_id = rzp.id;
        } catch { /* fallback cleanly */ }
      }

      const { rows: oRows } = await client.query(
        `INSERT INTO orders
           (order_code, user_id, total_amount, delivery_fee, discount, final_amount,
            gift_card_code, gift_card_discount,
            payment_method, payment_status, razorpay_order_id,
            delivery_name, delivery_phone, delivery_address,
            delivery_city, delivery_pincode, order_status, estimated_date)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'pending',$10,$11,$12,$13,$14,$15,'placed', CURRENT_DATE + INTERVAL '5 days')
         RETURNING id`,
        [
          order_code,
          req.user.id,
          subtotal,
          delivery_fee,
          discount,
          final_amount,
          appliedGiftCard?.code || null,
          gift_card_discount,
          safeMethod,
          razorpay_order_id,
          delivery_name,
          delivery_phone,
          delivery_address,
          delivery_city,
          delivery_pincode,
        ]
      );
      const order_id = oRows[0].id;

      if (appliedGiftCard && gift_card_discount > 0) {
        const nextBalance = Math.max(0, Number(appliedGiftCard.balance) - gift_card_discount);
        const nextStatus = nextBalance <= 0 ? 'redeemed' : 'partially_used';
        await client.query('UPDATE gift_cards SET balance = $1, status = $2 WHERE id = $3', [
          nextBalance,
          nextStatus,
          appliedGiftCard.id,
        ]);
        await client.query(
          'INSERT INTO gift_card_redemptions (gift_card_id, order_id, user_id, amount) VALUES ($1,$2,$3,$4)',
          [appliedGiftCard.id, order_id, req.user.id, gift_card_discount]
        );
      }

      for (const item of resolvedItems) {
        await client.query(
          'INSERT INTO order_items (order_id, product_id, quantity, price, customization) VALUES ($1,$2,$3,$4,$5)',
          [order_id, item.product_id, item.quantity, item.unitPrice, item.customization || null]
        );
        const remaining = item.prevStock - item.quantity;
        await client.query(
          'UPDATE products SET stock = $1, is_available = CASE WHEN $1 <= 0 THEN FALSE ELSE is_available END WHERE id = $2',
          [remaining, item.product_id]
        );
      }

      await client.query(
        'INSERT INTO delivery_tracking (order_id, status, description, location) VALUES ($1,$2,$3,$4)',
        [order_id, 'Order Placed', 'Your order has been placed successfully.', 'Edappadi']
      );

      return { order_code, order_id, razorpay_order_id, final_amount, resolvedItems };
    });

    res.status(201).json({ success: true, data: result });
    sendOrderConfirmation(req.user, {
      order_code: result.order_code,
      final_amount: result.final_amount,
      items: result.resolvedItems.map((i) => ({ name: i.name, quantity: i.quantity, price: i.unitPrice })),
    }).catch(() => {});
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// POST /api/orders/verify-payment — verifies Razorpay HMAC signature strictly server-side
router.post('/verify-payment', protect, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !order_id) {
      return res.status(400).json({ success: false, message: 'Incomplete payment verification data' });
    }
    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(sign)
      .digest('hex');
    if (expected !== razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Payment verification failed' });
    }

    const orderRow = await getOne('SELECT id, user_id, razorpay_order_id FROM orders WHERE id = $1', [order_id]);
    if (!orderRow || (orderRow.user_id !== req.user.id && req.user.role !== 'admin')) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    if (orderRow.razorpay_order_id && orderRow.razorpay_order_id !== razorpay_order_id) {
      return res.status(400).json({ success: false, message: 'Order reference mismatch' });
    }

    await query(
      `UPDATE orders SET payment_status = 'paid', order_status = 'confirmed',
       razorpay_payment_id = $1 WHERE id = $2 AND razorpay_order_id = $3`,
      [razorpay_payment_id, order_id, razorpay_order_id]
    );
    await query(
      'INSERT INTO delivery_tracking (order_id, status, description) VALUES ($1,$2,$3)',
      [order_id, 'Payment Confirmed', 'Verified payment received. Your order is confirmed.']
    );
    res.json({ success: true, message: 'Payment verified' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/orders
router.get('/', protect, async (req, res) => {
  try {
    let rows;
    if (req.user.role === 'admin') {
      const { search, status } = req.query;
      const where = [];
      const params = [];
      let i = 1;
      if (search && search.trim()) {
        where.push(`(o.order_code ILIKE $${i} OR u.name ILIKE $${i} OR u.email ILIKE $${i} OR COALESCE(o.delivery_phone,'') ILIKE $${i})`);
        params.push(`%${search.trim()}%`);
        i++;
      }
      if (status && status !== 'all') {
        where.push(`o.order_status = $${i++}`);
        params.push(status);
      }
      const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
      rows = await query(
        `SELECT o.*, u.name AS customer_name, u.email AS customer_email, u.phone AS customer_phone
         FROM orders o JOIN users u ON u.id = o.user_id
         ${whereSql}
         ORDER BY o.created_at DESC`,
        params
      );
    } else {
      rows = await query('SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC', [req.user.id]);
    }
    for (const o of rows) {
      o.items = await query(
        `SELECT oi.*, p.name, p.photo FROM order_items oi
         JOIN products p ON p.id = oi.product_id WHERE oi.order_id = $1`,
        [o.id]
      );
    }
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/orders/:code — tracking
router.get('/:code', protect, async (req, res) => {
  try {
    const order = await getOne(
      `SELECT o.*, u.name AS customer_name, u.email AS customer_email
       FROM orders o JOIN users u ON u.id = o.user_id
       WHERE o.order_code = $1`,
      [req.params.code]
    );
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (req.user.role !== 'admin' && order.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    order.items = await query(
      `SELECT oi.*, p.name, p.photo FROM order_items oi
       JOIN products p ON p.id = oi.product_id WHERE oi.order_id = $1`,
      [order.id]
    );
    order.tracking = await query(
      'SELECT * FROM delivery_tracking WHERE order_id = $1 ORDER BY tracked_at ASC',
      [order.id]
    );
    res.json({ success: true, data: order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/orders/:id/status — admin
router.patch('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const allowed = ['pending', 'placed', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'];
    const { status, tracking_note, location } = req.body;
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid order status' });
    }
    await query('UPDATE orders SET order_status = $1 WHERE id = $2', [status, req.params.id]);
    await query(
      'INSERT INTO delivery_tracking (order_id, status, description, location) VALUES ($1,$2,$3,$4)',
      [req.params.id, status, tracking_note || `Order marked as ${status}`, location || 'Edappadi']
    );
    if (status === 'delivered') {
      await query('UPDATE orders SET delivered_at = NOW() WHERE id = $1', [req.params.id]);
    }
    const order = await getOne(
      `SELECT o.*, u.name, u.email FROM orders o JOIN users u ON u.id = o.user_id WHERE o.id = $1`,
      [req.params.id]
    );
    await logAdminAction(req, 'ORDER_STATUS_UPDATED', 'order', req.params.id, { status, order_code: order?.order_code });
    if (order) {
      sendOrderStatusUpdate({ name: order.name, email: order.email }, { ...order, order_status: status }).catch(() => {});
    }
    res.json({ success: true, message: 'Order status updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
