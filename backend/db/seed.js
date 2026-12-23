/**
 * Run this once to seed the database:
 * node backend/db/seed.js
 */
import bcrypt from 'bcryptjs';
import { insert, getAll } from './store.js';

async function seed() {
  // ── Users ──────────────────────────────────────────
  if (getAll('users').length === 0) {
    const adminHash = await bcrypt.hash('edappadi@2025', 10);
    insert('users', {
      name:          'Admin',
      email:         'kavinku1122@gmail.com',
      phone:         '7092668847',
      password_hash: adminHash,
      role:          'admin',
    });
    console.log('✓ Admin user created');
  }

  // ── Services ───────────────────────────────────────
  if (getAll('services').length === 0) {
    const services = [
      { title:'Wedding Planning & Decoration', category:'Wedding',       description:'Complete wedding management including stage, floral, lighting, and coordination.', price:50000, price_unit:'per event',   tags:'wedding,decoration,stage',      is_active:true, sort_order:1, photo:null },
      { title:'Birthday Party Setup',          category:'Birthday',      description:'Full birthday party with balloon decor, photo booth, DJ, and theming.',           price:8000,  price_unit:'per event',   tags:'birthday,balloon,dj',           is_active:true, sort_order:2, photo:null },
      { title:'DJ & Sound System',             category:'DJ & Sound',    description:'Concert-grade audio, LED walls, laser shows, and professional DJ.',               price:8000,  price_unit:'per event',   tags:'dj,sound,lighting',             is_active:true, sort_order:3, photo:null },
      { title:'Photography & Videography',     category:'Photography',   description:'Candid, traditional, drone, and cinematic event coverage.',                       price:12000, price_unit:'per event',   tags:'photography,video,drone',       is_active:true, sort_order:4, photo:null },
      { title:'Premium Catering',              category:'Catering',      description:'Multi-cuisine catering with live counters and professional staff.',               price:120,   price_unit:'per plate',   tags:'catering,food,veg,nonveg',      is_active:true, sort_order:5, photo:null },
      { title:'Stage & Floral Decoration',     category:'Decoration',    description:'Custom stage with premium fresh flowers, LED backdrop, and theming.',             price:15000, price_unit:'per event',   tags:'stage,flowers,backdrop',        is_active:true, sort_order:6, photo:null },
      { title:'Makeup & Bridal Styling',       category:'Makeup',        description:'Professional bridal and party makeup using luxury brands.',                       price:4500,  price_unit:'per session', tags:'makeup,bridal,styling',         is_active:true, sort_order:7, photo:null },
      { title:'Chenda Melam',                  category:'Traditional',   description:'Traditional percussion ensemble for weddings and cultural events.',               price:5000,  price_unit:'per event',   tags:'chenda,traditional,cultural',   is_active:true, sort_order:8, photo:null },
      { title:'Event Anchoring',               category:'Entertainment', description:'Professional bilingual anchors for all celebrations.',                            price:3000,  price_unit:'per event',   tags:'anchor,mc,bilingual',           is_active:true, sort_order:9, photo:null },
    ];
    services.forEach(s => insert('services', s));
    console.log('✓ Services seeded');
  }

  // ── Products ───────────────────────────────────────
  if (getAll('products').length === 0) {
    const products = [
      { name:'Customized Photo Frame',   slug:'customized-photo-frame',   category:'Photo Frames', description:'Premium frame with custom photo and message.',          price:599,  sale_price:null, stock:50,  is_customizable:true, featured:true,  is_active:true, photo:null },
      { name:'Custom Name Cushion',       slug:'custom-name-cushion',       category:'Cushions',     description:'Soft cushion with personalised name or photo.',        price:499,  sale_price:null, stock:40,  is_customizable:true, featured:true,  is_active:true, photo:null },
      { name:'Personalized Mug',          slug:'personalized-mug',          category:'Mugs',         description:'Ceramic mug with custom photo or message.',            price:299,  sale_price:null, stock:100, is_customizable:true, featured:true,  is_active:true, photo:null },
      { name:'Teddy Bear with Message',   slug:'teddy-bear-message',        category:'Teddies',      description:'Giant premium teddy with custom embroidered message.',  price:1299, sale_price:null, stock:20,  is_customizable:true, featured:true,  is_active:true, photo:null },
      { name:'Photo Gift Hamper',         slug:'photo-gift-hamper',         category:'Hampers',      description:'Curated hamper with frame, mug, cushion and more.',    price:1999, sale_price:null, stock:15,  is_customizable:true, featured:true,  is_active:true, photo:null },
      { name:'LED Name Frame',            slug:'led-name-frame',            category:'LED Gifts',    description:'Beautiful LED frame with custom name or message.',     price:899,  sale_price:null, stock:25,  is_customizable:true, featured:true,  is_active:true, photo:null },
      { name:'Chocolate Gift Box',        slug:'chocolate-gift-box',        category:'Food Gifts',   description:'Premium chocolate assortment in a gift box.',          price:599,  sale_price:null, stock:60,  is_customizable:false,featured:false, is_active:true, photo:null },
      { name:'Wedding Return Gift Set',   slug:'wedding-return-gift-set',   category:'Wedding Gifts',description:'Elegant return gift set for weddings.',                price:399,  sale_price:null, stock:100, is_customizable:false,featured:true,  is_active:true, photo:null },
    ];
    products.forEach(p => insert('products', p));
    console.log('✓ Products seeded');
  }

  // ── Coupons ────────────────────────────────────────
  if (getAll('coupons').length === 0) {
    insert('coupons', {
      code:'WELCOME10', type:'percent', value:10,
      min_order:500, max_uses:100, used_count:0,
      valid_from:'2025-01-01', valid_until:'2025-12-31', is_active:true,
    });
    console.log('✓ Coupon seeded');
  }

  console.log('\n✅ Database seeded successfully!');
  console.log('Admin login: kavinku1122@gmail.com / edappadi@2025');
}

seed().catch(console.error);
