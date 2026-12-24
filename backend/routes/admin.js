import express from 'express';
import { query, getOne } from '../config/db.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { revokeAllUserSessions, logSecurityEvent } from '../utils/security.js';
import { logAdminAction } from '../utils/audit.js';

const router = express.Router();

// GET /api/admin/dashboard — real database KPIs & summaries
router.get('/dashboard', protect, adminOnly, async (req, res) => {
  try {
    const [
      [totalProducts],
      [availableProducts],
      [outOfStockProducts],
      [lowStockProducts],
      [totalOrders],
      [pendingOrders],
      [completedOrders],
      [totalRevenue],
      [totalCustomers],
      [totalBookings],
      [pendingBookings],
      [customOrders],
    ] = await Promise.all([
      query('SELECT COUNT(*)::int AS c FROM products WHERE is_active = TRUE'),
      query("SELECT COUNT(*)::int AS c FROM products WHERE is_active = TRUE AND stock > 0 AND is_available = TRUE"),
      query('SELECT COUNT(*)::int AS c FROM products WHERE is_active = TRUE AND stock <= 0'),
      query('SELECT COUNT(*)::int AS c FROM products WHERE is_active = TRUE AND stock > 0 AND stock <= low_stock_threshold'),
      query('SELECT COUNT(*)::int AS c FROM orders'),
      query("SELECT COUNT(*)::int AS c FROM orders WHERE order_status IN ('pending','placed','confirmed','processing')"),
      query("SELECT COUNT(*)::int AS c FROM orders WHERE order_status = 'delivered'"),
      query("SELECT COALESCE(SUM(final_amount),0) AS c FROM orders WHERE payment_status = 'paid'"),
      query("SELECT COUNT(*)::int AS c FROM users WHERE role = 'customer'"),
      query('SELECT COUNT(*)::int AS c FROM bookings'),
      query("SELECT COUNT(*)::int AS c FROM bookings WHERE status = 'pending'"),
      query("SELECT COUNT(*)::int AS c FROM custom_orders WHERE status = 'requested'"),
    ]);

    const recentOrders = await query(
      `SELECT o.*, u.name AS customer_name, u.email AS customer_email
       FROM orders o JOIN users u ON u.id = o.user_id
       ORDER BY o.created_at DESC LIMIT 6`
    );
    const lowStockItems = await query(
      `SELECT id, name, category, stock, low_stock_threshold, photo, is_available
       FROM products
       WHERE is_active = TRUE AND stock <= low_stock_threshold
       ORDER BY stock ASC LIMIT 8`
    );
    const recentBookings = await query(
      `SELECT b.*, u.name AS customer_name, s.title AS service_title
       FROM bookings b JOIN users u ON u.id = b.user_id JOIN services s ON s.id = b.service_id
       ORDER BY b.created_at DESC LIMIT 5`
    );

    const monthlySales = await query(
      `SELECT TO_CHAR(DATE_TRUNC('month', created_at), 'Mon YYYY') AS label,
              DATE_TRUNC('month', created_at) AS month_start,
              COUNT(*)::int AS orders,
              COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN final_amount ELSE 0 END), 0)::float AS revenue
       FROM orders
       WHERE created_at >= DATE_TRUNC('month', NOW()) - INTERVAL '5 months'
       GROUP BY DATE_TRUNC('month', created_at)
       ORDER BY month_start ASC`
    );

    const bestSellers = await query(
      `SELECT p.id, p.name, p.category, p.photo, p.price,
              COALESCE(SUM(oi.quantity), 0)::int AS units_sold,
              COALESCE(SUM(oi.quantity * oi.price), 0)::float AS revenue
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       JOIN products p ON p.id = oi.product_id
       WHERE o.order_status <> 'cancelled'
       GROUP BY p.id
       ORDER BY units_sold DESC
       LIMIT 5`
    );

    res.json({
      success: true,
      data: {
        stats: {
          totalProducts: totalProducts.c,
          availableProducts: availableProducts.c,
          outOfStockProducts: outOfStockProducts.c,
          lowStockProducts: lowStockProducts.c,
          totalOrders: totalOrders.c,
          pendingOrders: pendingOrders.c,
          completedOrders: completedOrders.c,
          totalRevenue: Number(totalRevenue.c),
          totalCustomers: totalCustomers.c,
          totalBookings: totalBookings.c,
          pendingBookings: pendingBookings.c,
          customOrders: customOrders.c,
        },
        recentOrders,
        lowStockItems,
        recentBookings,
        monthlySales,
        bestSellers,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/customers — searchable customer list with order summary
router.get('/customers', protect, adminOnly, async (req, res) => {
  try {
    const search = String(req.query.search || '').trim();
    const params = [];
    let filterSql = '';
    if (search) {
      filterSql = `AND (u.name ILIKE $1 OR u.email ILIKE $1 OR COALESCE(u.phone,'') ILIKE $1)`;
      params.push(`%${search}%`);
    }
    const customers = await query(
      `SELECT u.id, u.name, u.email, u.phone, u.avatar, u.auth_provider, u.created_at,
              COUNT(DISTINCT b.id)::int AS bookings,
              COUNT(DISTINCT o.id)::int AS orders,
              COALESCE(SUM(CASE WHEN o.payment_status = 'paid' THEN o.final_amount ELSE 0 END), 0) AS total_spent
       FROM users u
       LEFT JOIN bookings b ON b.user_id = u.id
       LEFT JOIN orders o ON o.user_id = u.id
       WHERE u.role = 'customer' ${filterSql}
       GROUP BY u.id
       ORDER BY u.created_at DESC`,
      params
    );
    res.json({ success: true, data: customers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/logs — admin activity audit trail
router.get('/logs', protect, adminOnly, async (req, res) => {
  try {
    const logs = await query(
      `SELECT * FROM admin_logs ORDER BY created_at DESC LIMIT 100`
    );
    res.json({ success: true, data: logs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/security-events — security monitoring trail
router.get('/security-events', protect, adminOnly, async (req, res) => {
  try {
    const events = await query(
      `SELECT id, event_type, user_id, email, ip, path, method, details, created_at
       FROM security_events
       ORDER BY created_at DESC
       LIMIT 100`
    );
    res.json({ success: true, data: events });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/admin/admins/:id/revoke — immediately demote an admin & revoke all their sessions
router.post('/admins/:id/revoke', protect, adminOnly, async (req, res) => {
  try {
    const targetId = Number(req.params.id);
    if (!Number.isInteger(targetId) || targetId <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }
    const target = await getOne('SELECT id, email, role FROM users WHERE id = $1', [targetId]);
    if (!target) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    if (target.role === 'super_admin') {
      return res.status(403).json({ success: false, message: 'Cannot revoke a super_admin account' });
    }
    await query("UPDATE users SET role = 'customer' WHERE id = $1", [targetId]);
    await revokeAllUserSessions(targetId);
    await logAdminAction(req, 'ADMIN_ROLE_REVOKED', 'user', targetId, { email: target.email });
    logSecurityEvent(req, 'ADMIN_ROLE_REVOKED', {
      userId: req.user.id,
      email: req.user.email,
      meta: { targetUserId: targetId, targetEmail: target.email },
    });
    res.json({ success: true, message: 'Administrator privileges revoked and active sessions invalidated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
