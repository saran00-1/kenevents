import express from 'express';
import { query, getOne } from '../config/db.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { sendBookingConfirmation, sendBookingStatusUpdate } from '../utils/email.js';

const router = express.Router();
const genCode = () => 'EE' + Date.now().toString().slice(-8);

// POST /api/bookings
router.post('/', protect, async (req, res) => {
  try {
    const { service_id, package_id, event_type, event_date, event_time,
            venue, city, guest_count, special_notes } = req.body;
    if (!service_id || !event_type || !event_date)
      return res.status(400).json({ success: false, message: 'Missing required fields' });

    const service = await getOne('SELECT id, price FROM services WHERE id = $1 AND is_active = TRUE', [service_id]);
    if (!service) return res.status(404).json({ success: false, message: 'Selected service not found' });

    // Derive authoritative starting amount from database rather than trusting client price blindly
    const authoritativeAmount = Number(service.price || 0);
    const booking_code = genCode();
    const rows = await query(
      `INSERT INTO bookings
         (booking_code,user_id,service_id,package_id,event_type,event_date,event_time,
          venue,city,guest_count,special_notes,total_amount,advance_paid,balance_amount)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING id`,
      [booking_code, req.user.id, service.id, package_id || null, event_type,
       event_date, event_time || null, venue, city, Math.max(0, parseInt(guest_count, 10) || 0),
       special_notes, authoritativeAmount, 0, authoritativeAmount]
    );
    const booking = await getOne('SELECT * FROM bookings WHERE id = $1', [rows[0].id]);
    sendBookingConfirmation(req.user, booking).catch(() => {});
    res.status(201).json({ success: true, data: booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/bookings
router.get('/', protect, async (req, res) => {
  try {
    let rows;
    if (req.user.role === 'admin') {
      rows = await query(
        `SELECT b.*, u.name AS customer_name, u.phone AS customer_phone, s.title AS service_title
         FROM bookings b
         JOIN users u ON u.id = b.user_id
         JOIN services s ON s.id = b.service_id
         ORDER BY b.created_at DESC`
      );
    } else {
      rows = await query(
        `SELECT b.*, s.title AS service_title, s.photo AS service_photo
         FROM bookings b JOIN services s ON s.id = b.service_id
         WHERE b.user_id = $1 ORDER BY b.created_at DESC`,
        [req.user.id]
      );
    }
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/bookings/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const booking = await getOne(
      `SELECT b.*, s.title AS service_title, s.photo AS service_photo,
              u.name AS customer_name, u.phone AS customer_phone, u.email AS customer_email
       FROM bookings b JOIN services s ON s.id = b.service_id
       JOIN users u ON u.id = b.user_id WHERE b.id = $1`,
      [req.params.id]
    );
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (req.user.role !== 'admin' && booking.user_id !== req.user.id)
      return res.status(403).json({ success: false, message: 'Forbidden' });
    res.json({ success: true, data: booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/bookings/:id/status — admin
router.patch('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    await query('UPDATE bookings SET status = $1 WHERE id = $2', [status, req.params.id]);
    const booking = await getOne(
      `SELECT b.*, u.name, u.email FROM bookings b JOIN users u ON u.id = b.user_id WHERE b.id = $1`,
      [req.params.id]
    );
    if (booking) sendBookingStatusUpdate({ name: booking.name, email: booking.email }, booking).catch(() => {});
    res.json({ success: true, message: 'Status updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
