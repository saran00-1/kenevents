import nodemailer from 'nodemailer';

// Create transporter using Gmail SMTP
// Set GMAIL_USER and GMAIL_PASS in backend/.env
// For Gmail: enable 2FA and use an App Password (not your real password)
const createTransporter = () => {
  if (!process.env.GMAIL_USER || !process.env.GMAIL_PASS) {
    console.warn('⚠️  Email not configured: set GMAIL_USER and GMAIL_PASS in .env');
    return null;
  }
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_PASS,
    },
  });
};

const FROM = `"Edappadi Event Management" <${process.env.GMAIL_USER}>`;

// ── Base HTML wrapper ────────────────────────────────────────
const wrap = (content) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <style>
    body { margin:0; padding:0; background:#0a0a0f; font-family:'Segoe UI',Arial,sans-serif; }
    .container { max-width:600px; margin:0 auto; background:#0f0f1a; border:1px solid rgba(201,168,76,0.2); }
    .header { background:linear-gradient(135deg,#1a1200,#0a0a0f); padding:32px; text-align:center; border-bottom:1px solid rgba(201,168,76,0.15); }
    .header h1 { margin:0; color:#c9a84c; font-size:22px; letter-spacing:0.3em; text-transform:uppercase; }
    .header p  { margin:6px 0 0; color:#888; font-size:11px; letter-spacing:0.2em; text-transform:uppercase; }
    .body { padding:32px; }
    .body p { color:#ccc; font-size:14px; line-height:1.7; }
    .detail-box { background:#06060e; border:1px solid rgba(255,255,255,0.06); padding:20px; margin:20px 0; }
    .detail-row { display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid rgba(255,255,255,0.04); }
    .detail-row:last-child { border-bottom:none; }
    .detail-label { color:#666; font-size:12px; text-transform:uppercase; letter-spacing:0.1em; }
    .detail-value { color:#fff; font-size:13px; font-weight:600; }
    .amount { color:#c9a84c; font-size:18px; font-weight:800; }
    .btn { display:inline-block; background:#c9a84c; color:#0a0a0f; padding:12px 32px; text-decoration:none; font-weight:800; font-size:12px; letter-spacing:0.2em; text-transform:uppercase; margin:16px 0; }
    .status-badge { display:inline-block; padding:4px 12px; border:1px solid; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.15em; }
    .status-confirmed { color:#4ade80; border-color:rgba(74,222,128,0.3); background:rgba(74,222,128,0.08); }
    .status-pending   { color:#facc15; border-color:rgba(250,204,21,0.3); background:rgba(250,204,21,0.08); }
    .footer { background:#06060e; padding:20px 32px; border-top:1px solid rgba(255,255,255,0.05); text-align:center; }
    .footer p { color:#444; font-size:11px; margin:4px 0; }
    .footer a { color:#c9a84c; text-decoration:none; }
    .gold-line { height:2px; background:linear-gradient(90deg,transparent,#c9a84c,transparent); margin:0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="gold-line"></div>
    <div class="header">
      <h1>Edappadi</h1>
      <p>Event Management · Edappadi, Tamil Nadu</p>
    </div>
    ${content}
    <div class="footer">
      <p>© 2025 Edappadi Event Management. All rights reserved.</p>
      <p>📞 +91 70926 68847 · <a href="mailto:kavinku1122@gmail.com">kavinku1122@gmail.com</a></p>
      <p>Edappadi, Salem, Tamil Nadu – 637101</p>
    </div>
    <div class="gold-line"></div>
  </div>
</body>
</html>`;

// ── Send helper ──────────────────────────────────────────────
const send = async (to, subject, html) => {
  const transporter = createTransporter();
  if (!transporter) return;
  try {
    await transporter.sendMail({ from: FROM, to, subject, html });
    console.log(`📧 Email sent: ${subject} → ${to}`);
  } catch (err) {
    console.error(`❌ Email failed: ${err.message}`);
  }
};

// ── Email Templates ──────────────────────────────────────────

const getClientUrl = () => {
  const raw = (process.env.CLIENT_URL || 'http://localhost:5173').trim().replace(/\/+$/, '');
  if (raw.startsWith('http://') && !/^http:\/\/(localhost|127\.0\.0\.1|\:\:1)(:\d+)?(\/|$)/i.test(raw)) {
    return raw.replace(/^http:\/\//i, 'https://');
  }
  return raw;
};

/** Welcome email after registration */
export const sendWelcomeEmail = (user) => send(
  user.email,
  '✦ Welcome to Edappadi Event Management',
  wrap(`
    <div class="body">
      <p>Hi <strong style="color:#fff">${user.name}</strong>,</p>
      <p>Welcome to <strong style="color:#c9a84c">Edappadi Event Management</strong> — Tamil Nadu's premier luxury event management company.</p>
      <p>Your account has been created successfully. You can now:</p>
      <ul style="color:#aaa; font-size:14px; line-height:2;">
        <li>📋 Book events & services</li>
        <li>🎁 Shop for personalised gifts</li>
        <li>✨ Order custom gifts</li>
        <li>📦 Track your orders</li>
      </ul>
      <p style="text-align:center;">
        <a href="${getClientUrl()}/customer-dashboard" class="btn">Go to My Dashboard →</a>
      </p>
      <p style="color:#666; font-size:12px;">Need help? Reach us on WhatsApp: <a href="https://wa.me/917092668847" style="color:#c9a84c">+91 70926 68847</a></p>
    </div>
  `)
);

/** Booking confirmation email */
export const sendBookingConfirmation = (user, booking) => send(
  user.email,
  `✦ Booking Confirmed — ${booking.event_type} | #${booking.booking_code}`,
  wrap(`
    <div class="body">
      <p>Hi <strong style="color:#fff">${user.name}</strong>,</p>
      <p>Your event booking has been received and is now <span class="status-badge status-${booking.status === 'confirmed' ? 'confirmed' : 'pending'}">${booking.status}</span>.</p>
      <div class="detail-box">
        <div class="detail-row"><span class="detail-label">Booking ID</span><span class="detail-value">#${booking.booking_code}</span></div>
        <div class="detail-row"><span class="detail-label">Event Type</span><span class="detail-value">${booking.event_type}</span></div>
        <div class="detail-row"><span class="detail-label">Service</span><span class="detail-value">${booking.service_title || '—'}</span></div>
        <div class="detail-row"><span class="detail-label">Event Date</span><span class="detail-value">${new Date(booking.event_date).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })}</span></div>
        ${booking.venue ? `<div class="detail-row"><span class="detail-label">Venue</span><span class="detail-value">${booking.venue}</span></div>` : ''}
        ${booking.guest_count ? `<div class="detail-row"><span class="detail-label">Guests</span><span class="detail-value">${booking.guest_count}</span></div>` : ''}
        <div class="detail-row"><span class="detail-label">Total Amount</span><span class="amount">₹${parseFloat(booking.total_amount || 0).toLocaleString()}</span></div>
      </div>
      <p style="color:#888; font-size:13px;">Our team will contact you within 24 hours to confirm all details. For urgent queries, WhatsApp us directly.</p>
      <p style="text-align:center;">
        <a href="${getClientUrl()}/customer-dashboard" class="btn">View My Bookings →</a>
      </p>
    </div>
  `)
);

/** Order confirmation email */
export const sendOrderConfirmation = (user, order) => {
  const itemsHtml = (order.items || []).map(i => `
    <div class="detail-row">
      <span class="detail-label">${i.name} ×${i.quantity}</span>
      <span class="detail-value">₹${(i.price * i.quantity).toLocaleString()}</span>
    </div>`).join('');

  return send(
    user.email,
    `✦ Order Confirmed — #${order.order_code}`,
    wrap(`
      <div class="body">
        <p>Hi <strong style="color:#fff">${user.name}</strong>,</p>
        <p>Thank you for your order! We've received it and will start processing shortly.</p>
        <div class="detail-box">
          <div class="detail-row"><span class="detail-label">Order ID</span><span class="detail-value">#${order.order_code}</span></div>
          <div class="detail-row"><span class="detail-label">Date</span><span class="detail-value">${new Date().toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })}</span></div>
          ${itemsHtml}
          <div class="detail-row"><span class="detail-label">Total Paid</span><span class="amount">₹${parseFloat(order.final_amount || 0).toLocaleString()}</span></div>
        </div>
        <p style="text-align:center;">
          <a href="${getClientUrl()}/track/${order.order_code}" class="btn">Track My Order →</a>
        </p>
      </div>
    `)
  );
};

/** Order status update email */
export const sendOrderStatusUpdate = (user, order) => {
  const statusMessages = {
    processing:       'Your order is being processed.',
    shipped:          'Great news! Your order has been shipped and is on its way.',
    out_for_delivery: '🚚 Your order is out for delivery today!',
    delivered:        '✅ Your order has been delivered. We hope you love it!',
    cancelled:        'Your order has been cancelled. A refund will be processed if applicable.',
  };

  return send(
    user.email,
    `✦ Order Update — ${order.order_status?.replace(/_/g,' ')?.toUpperCase()} | #${order.order_code}`,
    wrap(`
      <div class="body">
        <p>Hi <strong style="color:#fff">${user.name}</strong>,</p>
        <p>${statusMessages[order.order_status] || `Your order status has been updated to <strong style="color:#c9a84c">${order.order_status}</strong>.`}</p>
        <div class="detail-box">
          <div class="detail-row"><span class="detail-label">Order ID</span><span class="detail-value">#${order.order_code}</span></div>
          <div class="detail-row"><span class="detail-label">New Status</span><span class="detail-value" style="color:#c9a84c">${order.order_status?.replace(/_/g,' ')?.toUpperCase()}</span></div>
          <div class="detail-row"><span class="detail-label">Amount</span><span class="amount">₹${parseFloat(order.final_amount || 0).toLocaleString()}</span></div>
        </div>
        <p style="text-align:center;">
          <a href="${getClientUrl()}/track/${order.order_code}" class="btn">Track Order →</a>
        </p>
      </div>
    `)
  );
};

/** Booking status update email */
export const sendBookingStatusUpdate = (user, booking) => send(
  user.email,
  `✦ Booking Update — ${booking.status?.toUpperCase()} | #${booking.booking_code}`,
  wrap(`
    <div class="body">
      <p>Hi <strong style="color:#fff">${user.name}</strong>,</p>
      <p>Your booking <strong style="color:#c9a84c">#${booking.booking_code}</strong> has been updated.</p>
      <div class="detail-box">
        <div class="detail-row"><span class="detail-label">Booking ID</span><span class="detail-value">#${booking.booking_code}</span></div>
        <div class="detail-row"><span class="detail-label">Event</span><span class="detail-value">${booking.event_type}</span></div>
        <div class="detail-row"><span class="detail-label">New Status</span><span class="detail-value" style="color:#c9a84c">${booking.status?.toUpperCase()}</span></div>
        <div class="detail-row"><span class="detail-label">Event Date</span><span class="detail-value">${new Date(booking.event_date).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })}</span></div>
      </div>
      <p style="text-align:center;">
        <a href="${getClientUrl()}/customer-dashboard" class="btn">View Booking →</a>
      </p>
    </div>
  `)
);

/** Digital Gift Card delivery email */
export const sendGiftCardEmail = (giftCard, purchaserName = 'Someone special') => send(
  giftCard.receiver_email,
  `✦ You received a ₹${Number(giftCard.amount).toLocaleString('en-IN')} Kens Events Gift Card`,
  wrap(`
    <div class="body">
      <p>Hi <strong style="color:#fff">${giftCard.receiver_name}</strong>,</p>
      <p><strong style="color:#c9a84c">${purchaserName}</strong> sent you a digital gift card for the Kens Events Gift Boutique.</p>
      ${giftCard.greeting ? `<p style="font-style:italic; color:#e5e5e5;">“${giftCard.greeting}”</p>` : ''}
      <div class="detail-box">
        <div class="detail-row"><span class="detail-label">Gift Card Code</span><span class="detail-value" style="letter-spacing:0.12em;">${giftCard.code}</span></div>
        <div class="detail-row"><span class="detail-label">Value</span><span class="amount">₹${Number(giftCard.amount).toLocaleString('en-IN')}</span></div>
        <div class="detail-row"><span class="detail-label">Valid Until</span><span class="detail-value">${new Date(giftCard.expires_at).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })}</span></div>
      </div>
      <p style="text-align:center;">
        <a href="${getClientUrl()}/gift-cards" class="btn">Check Balance &amp; Redeem →</a>
      </p>
    </div>
  `)
);

/** Group Gifting target reached notification */
export const sendGroupGiftFundedEmail = (organiser, campaign) => send(
  organiser.email,
  `✦ Target Reached! ${campaign.title} is fully funded`,
  wrap(`
    <div class="body">
      <p>Hi <strong style="color:#fff">${organiser.name}</strong>,</p>
      <p>Great news — your Gift Together campaign for <strong style="color:#c9a84c">${campaign.recipient_name}</strong> has reached its target!</p>
      <div class="detail-box">
        <div class="detail-row"><span class="detail-label">Campaign</span><span class="detail-value">${campaign.title}</span></div>
        <div class="detail-row"><span class="detail-label">Collected</span><span class="amount">₹${Number(campaign.collected_amount).toLocaleString('en-IN')}</span></div>
        <div class="detail-row"><span class="detail-label">Target</span><span class="detail-value">₹${Number(campaign.target_amount).toLocaleString('en-IN')}</span></div>
      </div>
      <p style="text-align:center;">
        <a href="${getClientUrl()}/gift-together/${campaign.code}" class="btn">View Campaign →</a>
      </p>
    </div>
  `)
);
