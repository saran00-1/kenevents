import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Package,
  Sparkles,
  Heart,
  User,
  LogOut,
  Plus,
  ChevronRight,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { productImage } from '../utils/productImages';

function StatusTag({ status }) {
  const s = (status || '').toLowerCase();
  let style = { backgroundColor: 'var(--color-bg-alt)', color: 'var(--color-ink-secondary)' };
  if (['confirmed', 'completed', 'delivered', 'paid'].includes(s)) {
    style = { backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)' };
  } else if (['pending', 'placed', 'requested'].includes(s)) {
    style = { backgroundColor: 'var(--color-warning-bg)', color: 'var(--color-warning)' };
  } else if (['cancelled', 'failed'].includes(s)) {
    style = { backgroundColor: 'var(--color-error-bg)', color: 'var(--color-error)' };
  } else if (['processing', 'shipped', 'in_progress', 'out_for_delivery'].includes(s)) {
    style = { backgroundColor: 'var(--color-info-bg)', color: 'var(--color-info)' };
  }
  return (
    <span className="inline-block rounded-[2px] px-2.5 py-0.5 text-[11px] font-medium capitalize" style={style}>
      {(status || 'pending').replace(/_/g, ' ')}
    </span>
  );
}

const TABS = [
  { id: 'overview', label: 'Overview', Icon: Calendar },
  { id: 'bookings', label: 'Bookings', Icon: Calendar },
  { id: 'orders', label: 'Orders', Icon: Package },
  { id: 'custom', label: 'Custom Gifts', Icon: Sparkles },
  { id: 'wishlist', label: 'Wishlist', Icon: Heart },
  { id: 'profile', label: 'Profile', Icon: User },
];

export default function CustomerDashboard() {
  const { user, logout, updateProfile, isLoggedIn, authLoading } = useAuth();
  const { wishlist, toggle } = useWishlist();
  const { addToCart, openDrawer } = useCart();
  const { isDark, toggleTheme } = useTheme();
  const { lang, toggleLang } = useLanguage();
  const navigate = useNavigate();

  const [tab, setTab] = useState('overview');
  const [bookings, setBookings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [custom, setCustom] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  useEffect(() => {
    document.title = 'My Account — Kens Events';
  }, []);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
      });
    }
  }, [user]);

  useEffect(() => {
    if (authLoading) return;
    if (!isLoggedIn) {
      navigate('/login', { state: { from: '/customer-dashboard' }, replace: true });
      return;
    }
    loadAll();
  }, [authLoading, isLoggedIn]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [bRes, oRes, cRes] = await Promise.all([
        api.get('/bookings'),
        api.get('/orders'),
        api.get('/custom-orders'),
      ]);
      setBookings(bRes.data.data || []);
      setOrders(oRes.data.data || []);
      setCustom(cRes.data.data || []);
    } catch {
      setBookings([]);
      setOrders([]);
      setCustom([]);
    } finally {
      setLoading(false);
    }
  };

  const moveWishlistToBag = async (product) => {
    const res = await addToCart(product.id, 1);
    if (res?.success) {
      toggle(product);
      toast.success(`${product.name} moved to bag`);
      openDrawer();
    } else {
      toast.error(res?.message || 'Unable to add item');
    }
  };

  const spent = orders.reduce((sum, o) => sum + Number(o.final_amount || 0), 0);

  return (
    <div className="min-h-[85dvh] bg-canvas pb-28 lg:pb-16">
      {/* Header */}
      <section className="border-b bg-surface py-8" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {user?.picture ? (
              <img
                src={user.picture}
                alt={user.name || 'Google profile'}
                referrerPolicy="no-referrer"
                className="h-12 w-12 rounded-full border object-cover"
                style={{ borderColor: 'var(--color-gold-line)' }}
              />
            ) : (
              <div
                className="flex h-12 w-12 items-center justify-center rounded-full border font-serif text-xl font-medium text-ink"
                style={{ borderColor: 'var(--color-gold-line)', backgroundColor: 'var(--color-bg)' }}
              >
                {(user?.name || 'K')[0].toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="eyebrow-text">Account</p>
              <h1 className="truncate font-serif text-2xl font-medium text-ink sm:text-3xl">
                {user?.name || 'Welcome back'}
              </h1>
              {user?.email && (
                <p className="truncate text-xs text-ink-muted">{user.email}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button type="button" onClick={() => navigate('/book-event')} className="btn-primary px-5">
              <Plus className="h-4 w-4" strokeWidth={1.5} />
              Plan event
            </button>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/login', { replace: true });
              }}
              className="btn-secondary hidden px-4 sm:inline-flex"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.4} />
              Sign out
            </button>
          </div>
        </div>
      </section>

      <div className="container-kens pt-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Sidebar / Mobile Scroll Tabs */}
          <aside className="lg:col-span-3">
            <nav
              aria-label="Account sections"
              className="flex gap-4 overflow-x-auto border-b pb-1 scrollbar-hide lg:flex-col lg:gap-1 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-6"
              style={{ borderColor: 'var(--color-border)' }}
            >
              {TABS.map(({ id, label, Icon }) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTab(id)}
                    className={`relative flex min-h-[44px] flex-shrink-0 items-center gap-2.5 whitespace-nowrap px-1 text-sm font-medium transition-colors lg:rounded-[4px] lg:px-3.5 ${
                      active
                        ? 'text-brand lg:bg-brand-soft'
                        : 'text-ink-muted hover:text-ink lg:hover:bg-canvas-alt'
                    }`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.35} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Content */}
          <div className="space-y-6 lg:col-span-9">
            {tab === 'overview' && (
              <>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {[
                    { label: 'Bookings', value: bookings.length },
                    { label: 'Orders', value: orders.length },
                    { label: 'Saved Gifts', value: wishlist.length },
                    { label: 'Total Spent', value: `₹${spent.toLocaleString('en-IN')}` },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="rounded-[6px] border bg-surface p-5"
                      style={{ borderColor: 'var(--color-border)' }}
                    >
                      <p className="text-xs text-ink-muted">{s.label}</p>
                      <p className="mt-2 font-serif text-3xl font-medium text-ink tabular-nums">{s.value}</p>
                    </div>
                  ))}
                </div>

                {/* Recent Bookings */}
                <section className="rounded-[6px] border bg-surface" style={{ borderColor: 'var(--color-border)' }}>
                  <div className="flex items-center justify-between border-b px-6 py-4" style={{ borderColor: 'var(--color-border)' }}>
                    <h2 className="font-serif text-xl font-medium text-ink">Recent bookings</h2>
                    <button type="button" onClick={() => setTab('bookings')} className="inline-flex items-center gap-1 text-xs font-medium text-brand">
                      View all <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {loading ? (
                    <div className="p-6 space-y-3">
                      <div className="h-12 skeleton rounded-[4px]" />
                      <div className="h-12 skeleton rounded-[4px]" />
                    </div>
                  ) : bookings.length === 0 ? (
                    <p className="px-6 py-10 text-center text-sm text-ink-muted">No event enquiries yet.</p>
                  ) : (
                    <ul className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                      {bookings.slice(0, 3).map((b) => (
                        <li key={b.id} className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
                          <div>
                            <p className="text-sm font-medium text-ink">{b.event_type}</p>
                            <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
                              {new Date(b.event_date).toLocaleDateString('en-IN')} · #{b.booking_code}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-medium text-ink tabular-nums">
                              ₹{Number(b.total_amount || 0).toLocaleString('en-IN')}
                            </span>
                            <StatusTag status={b.status} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                {/* Recent Orders */}
                <section className="rounded-[6px] border bg-surface" style={{ borderColor: 'var(--color-border)' }}>
                  <div className="flex items-center justify-between border-b px-6 py-4" style={{ borderColor: 'var(--color-border)' }}>
                    <h2 className="font-serif text-xl font-medium text-ink">Recent gift orders</h2>
                    <button type="button" onClick={() => setTab('orders')} className="inline-flex items-center gap-1 text-xs font-medium text-brand">
                      View all <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {orders.length === 0 ? (
                    <p className="px-6 py-10 text-center text-sm text-ink-muted">No gift orders yet.</p>
                  ) : (
                    <ul className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                      {orders.slice(0, 3).map((o) => (
                        <li key={o.id} className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
                          <div>
                            <p className="text-sm font-medium text-ink tabular-nums">#{o.order_code}</p>
                            <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
                              {o.items?.length || 0} item(s) · {new Date(o.created_at).toLocaleDateString('en-IN')}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-medium text-ink tabular-nums">
                              ₹{Number(o.final_amount || 0).toLocaleString('en-IN')}
                            </span>
                            <StatusTag status={o.order_status} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </>
            )}

            {tab === 'bookings' && (
              <section className="rounded-[6px] border bg-surface" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex items-center justify-between border-b px-6 py-4" style={{ borderColor: 'var(--color-border)' }}>
                  <h2 className="font-serif text-2xl font-medium text-ink">All bookings</h2>
                  <button type="button" onClick={() => navigate('/book-event')} className="btn-secondary px-4 text-xs">
                    New enquiry
                  </button>
                </div>
                {bookings.length === 0 ? (
                  <div className="p-12 text-center">
                    <p className="text-sm text-ink-secondary">No bookings yet — plan your first celebration.</p>
                    <button type="button" onClick={() => navigate('/book-event')} className="btn-primary mt-5">
                      Plan an event
                    </button>
                  </div>
                ) : (
                  <ul className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                    {bookings.map((b) => (
                      <li key={b.id} className="flex flex-col justify-between gap-4 px-6 py-5 sm:flex-row sm:items-start">
                        <div>
                          <div className="flex items-center gap-2.5">
                            <p className="font-serif text-xl font-medium text-ink">{b.event_type}</p>
                            <StatusTag status={b.status} />
                          </div>
                          {b.service_title && <p className="mt-0.5 text-sm text-ink-secondary">{b.service_title}</p>}
                          <p className="mt-2 text-xs text-ink-muted tabular-nums">
                            {new Date(b.event_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                            {b.venue ? ` · ${b.venue}` : ''}
                            {b.booking_code ? ` · #${b.booking_code}` : ''}
                          </p>
                        </div>
                        <p className="font-serif text-xl font-medium text-ink tabular-nums">
                          ₹{Number(b.total_amount || 0).toLocaleString('en-IN')}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}

            {tab === 'orders' && (
              <section className="rounded-[6px] border bg-surface" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex items-center justify-between border-b px-6 py-4" style={{ borderColor: 'var(--color-border)' }}>
                  <h2 className="font-serif text-2xl font-medium text-ink">Gift orders</h2>
                  <button type="button" onClick={() => navigate('/shop')} className="btn-secondary px-4 text-xs">
                    Browse boutique
                  </button>
                </div>
                {orders.length === 0 ? (
                  <div className="p-12 text-center">
                    <p className="text-sm text-ink-secondary">You have not placed a gift order yet.</p>
                    <button type="button" onClick={() => navigate('/shop')} className="btn-primary mt-5">
                      Shop gifts
                    </button>
                  </div>
                ) : (
                  <ul className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                    {orders.map((o) => (
                      <li key={o.id} className="px-6 py-5">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <p className="font-serif text-xl font-medium text-ink tabular-nums">#{o.order_code}</p>
                            <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
                              {new Date(o.created_at).toLocaleDateString('en-IN')} · {o.items?.length || 0} item(s)
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-serif text-xl font-medium text-ink tabular-nums">
                              ₹{Number(o.final_amount || 0).toLocaleString('en-IN')}
                            </span>
                            <StatusTag status={o.order_status} />
                          </div>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium">
                          <button type="button" onClick={() => navigate(`/track/${o.order_code}`)} className="text-brand underline">
                            Track order
                          </button>
                          <button type="button" onClick={() => navigate('/invoice')} className="text-ink-secondary underline hover:text-ink">
                            Invoice template
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}

            {tab === 'custom' && (
              <section className="rounded-[6px] border bg-surface" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex items-center justify-between border-b px-6 py-4" style={{ borderColor: 'var(--color-border)' }}>
                  <h2 className="font-serif text-2xl font-medium text-ink">Custom gift requests</h2>
                  <button type="button" onClick={() => navigate('/custom-gifts')} className="btn-secondary px-4 text-xs">
                    New request
                  </button>
                </div>
                {custom.length === 0 ? (
                  <p className="px-6 py-12 text-center text-sm text-ink-secondary">No custom requests yet.</p>
                ) : (
                  <ul className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                    {custom.map((c) => (
                      <li key={c.id} className="flex flex-wrap items-start justify-between gap-4 px-6 py-5">
                        <div>
                          <p className="text-xs text-ink-muted tabular-nums">#{c.order_code}</p>
                          <p className="mt-0.5 font-serif text-xl font-medium capitalize text-ink">
                            {c.product_type?.replace(/_/g, ' ')}
                          </p>
                          {c.custom_message && (
                            <p className="mt-1 text-xs text-ink-secondary">“{c.custom_message}”</p>
                          )}
                        </div>
                        <StatusTag status={c.status} />
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}

            {tab === 'wishlist' && (
              <section className="rounded-[6px] border bg-surface p-6" style={{ borderColor: 'var(--color-border)' }}>
                <h2 className="mb-5 font-serif text-2xl font-medium text-ink">Saved gifts</h2>
                {wishlist.length === 0 ? (
                  <p className="py-10 text-center text-sm text-ink-secondary">
                    No saved gifts yet. Tap the heart icon on any boutique piece to keep it here.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                    {wishlist.map((item) => {
                      const img = item.photo || productImage(item);
                      return (
                        <div key={item.id} className="flex flex-col rounded-[4px] border bg-canvas p-3" style={{ borderColor: 'var(--color-border)' }}>
                          <div className="aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-canvas-alt">
                            {img && <img src={img} alt={item.name} className="h-full w-full object-cover" />}
                          </div>
                          <p className="mt-3 truncate font-serif text-lg font-medium text-ink">{item.name}</p>
                          <p className="text-xs text-ink-muted tabular-nums">
                            ₹{Number(item.sale_price || item.price || 0).toLocaleString('en-IN')}
                          </p>
                          <div className="mt-3 flex gap-2">
                            <button type="button" onClick={() => moveWishlistToBag(item)} className="btn-secondary flex-1 min-h-[40px] px-3 text-xs">
                              Move to bag
                            </button>
                            <button
                              type="button"
                              aria-label={`Remove ${item.name}`}
                              onClick={() => toggle(item)}
                              className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border text-ink-muted hover:text-status-error"
                              style={{ borderColor: 'var(--color-border)' }}
                            >
                              <Trash2 className="h-4 w-4" strokeWidth={1.35} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {tab === 'profile' && (
              <section className="rounded-[6px] border bg-surface p-6 sm:p-8" style={{ borderColor: 'var(--color-border)' }}>
                <h2 className="font-serif text-2xl font-medium text-ink">Profile &amp; preferences</h2>
                <div className="mt-5 flex items-center gap-4 border-b pb-5" style={{ borderColor: 'var(--color-border)' }}>
                  {user?.picture ? (
                    <img
                      src={user.picture}
                      alt={user.name || 'Google profile'}
                      referrerPolicy="no-referrer"
                      className="h-14 w-14 rounded-full border object-cover"
                      style={{ borderColor: 'var(--color-gold-line)' }}
                    />
                  ) : (
                    <div
                      className="flex h-14 w-14 items-center justify-center rounded-full border font-serif text-2xl font-medium text-ink"
                      style={{ borderColor: 'var(--color-gold-line)', backgroundColor: 'var(--color-bg)' }}
                    >
                      {(user?.name || 'K')[0].toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-serif text-xl font-medium text-ink">{user?.name}</p>
                    <p className="truncate text-sm text-ink-secondary">{user?.email}</p>
                    {user?.provider === 'google' && (
                      <p className="mt-0.5 text-[11px] text-ink-muted">Signed in with Google</p>
                    )}
                  </div>
                </div>
                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {[
                    { label: 'Full name', key: 'name', type: 'text' },
                    { label: 'Email address', key: 'email', type: 'email' },
                    { label: 'Mobile number', key: 'phone', type: 'tel' },
                  ].map((field) => (
                    <div key={field.key}>
                      <label htmlFor={`prof-${field.key}`} className="mb-1.5 block text-xs font-medium text-ink">
                        {field.label}
                      </label>
                      <input
                        id={`prof-${field.key}`}
                        type={field.type}
                        value={profileForm[field.key]}
                        onChange={(e) => setProfileForm((p) => ({ ...p, [field.key]: e.target.value }))}
                        className="kens-input"
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap gap-3 border-y py-5" style={{ borderColor: 'var(--color-border)' }}>
                  <button type="button" onClick={toggleLang} className="btn-secondary min-h-[42px] px-4 text-xs">
                    Language: {lang === 'en' ? 'English' : 'தமிழ்'}
                  </button>
                  <button type="button" onClick={toggleTheme} className="btn-secondary min-h-[42px] px-4 text-xs">
                    Appearance: {isDark ? 'Dark' : 'Light'}
                  </button>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await updateProfile({ name: profileForm.name, phone: profileForm.phone });
                        toast.success('Profile updated');
                      } catch (err) {
                        toast.error(err.response?.data?.message || 'Could not update profile');
                      }
                    }}
                    className="btn-primary"
                  >
                    Save changes
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      navigate('/login', { replace: true });
                    }}
                    className="text-xs font-medium text-status-error underline sm:hidden"
                  >
                    Sign out
                  </button>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
