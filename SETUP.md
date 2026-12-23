# Edappadi Event Management — Complete Setup Guide

## Project Structure
```
idappadi_gifts/
├── src/                  ← React frontend
├── backend/              ← Node.js + Express API
│   ├── database/schema.sql
│   ├── routes/
│   ├── config/db.js
│   └── server.js
└── SETUP.md
```

---

## Step 1 — Install MySQL

1. Download MySQL Community Server from: https://dev.mysql.com/downloads/installer/
2. Install with default settings
3. Set a root password (remember it!)
4. Open MySQL Workbench or MySQL Command Line

---

## Step 2 — Create the Database

Open MySQL Workbench → connect → open a new query tab → paste this:

```sql
-- Copy and run the full contents of: backend/database/schema.sql
```

Or from command line:
```bash
mysql -u root -p < backend/database/schema.sql
```

---

## Step 3 — Configure Backend Environment

Edit `backend/.env`:
```
DB_PASSWORD=your_mysql_root_password
JWT_SECRET=any_long_random_string_here
RAZORPAY_KEY_ID=rzp_test_your_key   (from razorpay.com - optional for now)
RAZORPAY_KEY_SECRET=your_secret     (from razorpay.com - optional for now)
```

---

## Step 4 — Start the Backend Server

Open a NEW terminal window:
```bash
cd "C:\Users\Asus\Documents\Edappadi gifts and gadget\idappadi_gifts\backend"
node server.js
```

You should see:
```
🚀 Edappadi Event Management API
   Running on: http://localhost:5000
```

---

## Step 5 — Start the Frontend

Open another terminal window:
```bash
cd "C:\Users\Asus\Documents\Edappadi gifts and gadget\idappadi_gifts"
npm run dev
```

Open browser: http://localhost:5173

---

## Step 6 — Admin Login

Default admin account:
- Email: kavinku1122@gmail.com
- Password: (set your own — update hash in DB after first run)

To set admin password properly, run this in your terminal (replace YOUR_PASSWORD):
```
node -e "const b=require('bcryptjs'); console.log(b.hashSync('YOUR_PASSWORD', 10))"
```
Then update in MySQL:
```sql
UPDATE users SET password_hash = 'HASH_FROM_ABOVE' WHERE email = 'kavinku1122@gmail.com';
```

---

## Pages & Routes

| Route | Page |
|-------|------|
| / | Home |
| /services | Services |
| /shop | Gift Shop |
| /cart | Shopping Cart |
| /checkout | Checkout |
| /custom-gifts | Custom Gift Orders |
| /book-event | Event Booking |
| /track/:code | Order Tracking |
| /gallery | Photo Gallery |
| /about | About Us |
| /contact | Contact |
| /login | Customer Login |
| /customer-dashboard | Customer Dashboard |
| /admin | Admin Panel (owner only) |

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register customer |
| POST | /api/auth/login | Login |
| GET | /api/services | List all services |
| POST | /api/services | Add service (admin) |
| PUT | /api/services/:id | Edit service (admin) |
| GET | /api/products | List all products |
| POST | /api/products | Add product (admin) |
| POST | /api/bookings | Create booking |
| GET | /api/bookings | Get my bookings |
| POST | /api/orders | Place order |
| GET | /api/orders/:code | Track order |
| POST | /api/cart | Add to cart |
| GET | /api/cart | View cart |
| POST | /api/custom-orders | Submit custom gift |
| GET | /api/admin/dashboard | Admin stats |

---

## Razorpay Setup (for real payments)

1. Go to https://razorpay.com → Sign up
2. Dashboard → Settings → API Keys → Generate Test Key
3. Copy Key ID and Key Secret to backend/.env
4. Create .env in frontend root:
   ```
   VITE_RAZORPAY_KEY=rzp_test_your_key_here
   ```
5. Add Razorpay script to index.html:
   ```html
   <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
   ```

---

## Troubleshooting

**npm not found** → Open a new terminal after installing Node.js

**MySQL connection error** → Check DB_PASSWORD in backend/.env

**CORS error** → Make sure backend is running on port 5000

**Blank page** → Check browser console for errors (F12)
