import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Gift,
  FolderOpen,
  ShoppingBag,
  Tag,
  Users,
  Sparkles,
  Calendar,
  Star,
  History,
  LogOut,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Menu,
  AlertTriangle,
  Eye,
  Upload,
  Image as ImageIcon,
  RefreshCw,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import ProductModal from '../components/admin/ProductModal';
import KensLogo from '../components/KensLogo';

const BACKEND = (import.meta.env.VITE_API_URL || '').replace(/\/api\/?$/, '').replace(/\/+$/, '');
const imgUrl = (p) => {
  if (!p) return '';
  if (p.startsWith('http://') || p.startsWith('https://') || p.startsWith('blob:') || p.startsWith('data:')) return p;
  return BACKEND + (p.startsWith('/') ? p : `/${p}`);
};

const ALLOWED_IMG_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_IMG_BYTES = 5 * 1024 * 1024;

function SafeImg({ src, alt = '', className = 'h-full w-full object-cover', fallbackLabel = '' }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className="flex h-full w-full flex-col items-center justify-center gap-0.5 text-ink-muted"
        title={failed ? 'Image could not be loaded' : 'No image uploaded'}
      >
        <ImageIcon className="h-4 w-4 opacity-60" strokeWidth={1.35} />
        {fallbackLabel && <span className="text-[8px] uppercase tracking-wider opacity-70">{fallbackLabel}</span>}
      </div>
    );
  }
  return (
    <img
      src={imgUrl(src)}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

const TABS = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'products', label: 'Products', Icon: Gift },
  { id: 'categories', label: 'Categories', Icon: FolderOpen },
  { id: 'orders', label: 'Orders', Icon: ShoppingBag },
  { id: 'gift_cards', label: 'Gift Cards', Icon: Gift },
  { id: 'group_gifts', label: 'Gift Together', Icon: Users },
  { id: 'coupons', label: 'Coupons', Icon: Tag },
  { id: 'customers', label: 'Customers', Icon: Users },
  { id: 'homepage', label: 'Homepage', Icon: Sparkles },
  { id: 'bookings', label: 'Bookings', Icon: Calendar },
  { id: 'reviews', label: 'Reviews', Icon: Star },
  { id: 'logs', label: 'Activity Log', Icon: History },
];

const ORDER_STATUSES = ['placed', 'pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'];
const BOOKING_STATUSES = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'];

function Badge({ text, tone = 'neutral' }) {
  const map = {
    success: { bg: 'var(--color-success-bg)', fg: 'var(--color-success)' },
    warning: { bg: 'var(--color-warning-bg)', fg: 'var(--color-warning)' },
    error: { bg: 'var(--color-error-bg)', fg: 'var(--color-error)' },
    info: { bg: 'var(--color-info-bg)', fg: 'var(--color-info)' },
    neutral: { bg: 'var(--color-bg-alt)', fg: 'var(--color-ink-secondary)' },
  };
  const s = map[tone] || map.neutral;
  return (
    <span
      className="inline-block rounded-[2px] px-2 py-0.5 text-[11px] font-medium capitalize whitespace-nowrap"
      style={{ backgroundColor: s.bg, color: s.fg }}
    >
      {String(text || '').replace(/_/g, ' ')}
    </span>
  );
}

function orderTone(status) {
  const s = String(status || '').toLowerCase();
  if (['delivered', 'confirmed', 'completed', 'paid'].includes(s)) return 'success';
  if (['placed', 'pending', 'requested'].includes(s)) return 'warning';
  if (['cancelled', 'failed'].includes(s)) return 'error';
  if (['processing', 'shipped', 'out_for_delivery', 'in_progress'].includes(s)) return 'info';
  return 'neutral';
}

export default function AdminPanel() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Dashboard
  const [dash, setDash] = useState(null);
  const [loading, setLoading] = useState(false);

  // Products
  const [products, setProducts] = useState([]);
  const [prodLoading, setProdLoading] = useState(false);
  const [prodError, setProdError] = useState('');
  const [prodPagination, setProdPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [prodFilters, setProdFilters] = useState({ search: '', category: 'All', status: 'all', sort: 'newest', page: 1 });
  const [productModal, setProductModal] = useState(null); // null | { product }
  const [stockModal, setStockModal] = useState(null); // null | { product }
  const [stockForm, setStockForm] = useState({ mode: 'add', quantity: 10 });
  const [deleteConfirm, setDeleteConfirm] = useState(null); // { type, id, label }

  // Categories
  const [categories, setCategories] = useState([]);
  const [catModal, setCatModal] = useState(null);
  const [catForm, setCatForm] = useState({ name: '', description: '', is_visible: true, sort_order: 0, image: null, existingImage: null, removeImage: false, previewUrl: '' });

  // Orders
  const [orders, setOrders] = useState([]);
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [orderDetail, setOrderDetail] = useState(null);
  const [trackingNote, setTrackingNote] = useState('');

  // Coupons
  const [coupons, setCoupons] = useState([]);
  const [couponModal, setCouponModal] = useState(null);
  const [couponForm, setCouponForm] = useState({
    code: '',
    type: 'percent',
    value: 10,
    min_order: 0,
    max_uses: 100,
    valid_from: new Date().toISOString().split('T')[0],
    valid_until: '',
    is_active: true,
  });

  // Customers
  const [customers, setCustomers] = useState([]);
  const [custSearch, setCustSearch] = useState('');

  // Homepage
  const [promo, setPromo] = useState({
    enabled: false,
    eyebrow: 'Seasonal Edition',
    title: '',
    subtitle: '',
    ctaLabel: 'Explore Boutique',
    ctaHref: '/shop',
    image: '',
  });
  const [uploadingBanner, setUploadingBanner] = useState(false);

  // Bookings, Reviews, Logs
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [logs, setLogs] = useState([]);
  const [logSearch, setLogSearch] = useState('');
  const [logActionFilter, setLogActionFilter] = useState('all');

  // Gift Cards & Group Gifts
  const [gcAdmin, setGcAdmin] = useState({ cards: [], redemptions: [], designs: [], config: { amounts: [250, 500, 1000, 2000], expiryDays: 365 } });
  const [gcAmountsInput, setGcAmountsInput] = useState('250, 500, 1000, 2000');
  const [ggAdmin, setGgAdmin] = useState({ campaigns: [], contributions: [] });

  useEffect(() => {
    document.title = 'Admin Panel — Kens Events';
  }, []);

  useEffect(() => {
    if (!isAdmin) navigate('/login', { replace: true });
  }, [isAdmin, navigate]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/dashboard');
      setDash(data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadCategories = useCallback(async () => {
    try {
      const { data } = await api.get('/categories/all');
      setCategories(data.data || []);
    } catch { /* silent */ }
  }, []);

  const loadProducts = useCallback(async (f = prodFilters) => {
    setProdLoading(true);
    setProdError('');
    try {
      const params = {
        page: f.page,
        limit: 15,
        sort: f.sort,
        status: f.status,
      };
      if (f.search.trim()) params.search = f.search.trim();
      if (f.category !== 'All') params.category = f.category;
      const { data } = await api.get('/products/admin/all', { params });
      setProducts(Array.isArray(data?.data) ? data.data : []);
      setProdPagination(data?.pagination || { total: 0, page: 1, pages: 1 });
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not load products from the server. Please retry.';
      setProdError(msg);
      toast.error(msg);
    } finally {
      setProdLoading(false);
    }
  }, [prodFilters]);

  const loadOrders = useCallback(async (s = orderSearch, st = orderStatusFilter) => {
    setLoading(true);
    try {
      const params = {};
      if (s.trim()) params.search = s.trim();
      if (st !== 'all') params.status = st;
      const { data } = await api.get('/orders', { params });
      setOrders(data.data || []);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, [orderSearch, orderStatusFilter]);

  const loadCoupons = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/coupons');
      setCoupons(data.data || []);
    } catch {
      toast.error('Failed to load coupons');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadCustomers = useCallback(async (s = custSearch) => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/customers', { params: s.trim() ? { search: s.trim() } : {} });
      setCustomers(data.data || []);
    } catch {
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  }, [custSearch]);

  const loadHomepage = useCallback(async () => {
    try {
      const { data } = await api.get('/homepage');
      if (data.data?.promo_banner) setPromo(data.data.promo_banner);
    } catch { /* silent */ }
  }, []);

  const loadBookings = useCallback(async () => {
    try {
      const { data } = await api.get('/bookings');
      setBookings(data.data || []);
    } catch { /* silent */ }
  }, []);

  const loadReviews = useCallback(async () => {
    try {
      const { data } = await api.get('/reviews');
      setReviews(data.data || []);
    } catch { /* silent */ }
  }, []);

  const loadLogs = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/logs');
      setLogs(data.data || []);
    } catch { /* silent */ }
  }, []);

  const loadGiftCardsAdmin = useCallback(async () => {
    try {
      const { data } = await api.get('/gift-cards/admin/all');
      const d = data.data || { cards: [], redemptions: [], designs: [], config: { amounts: [250, 500, 1000, 2000], expiryDays: 365 } };
      setGcAdmin(d);
      setGcAmountsInput((d.config?.amounts || [250, 500, 1000, 2000]).join(', '));
    } catch {
      toast.error('Failed to load gift cards');
    }
  }, []);

  const loadGroupGiftsAdmin = useCallback(async () => {
    try {
      const { data } = await api.get('/group-gifts/admin/all');
      setGgAdmin(data.data || { campaigns: [], contributions: [] });
    } catch {
      toast.error('Failed to load group gifting campaigns');
    }
  }, []);

  const saveGiftCardSettings = async (e) => {
    e.preventDefault();
    try {
      const amounts = gcAmountsInput
        .split(',')
        .map((n) => Number(n.trim()))
        .filter((n) => Number.isFinite(n) && n > 0);
      await api.put('/gift-cards/admin/settings', {
        ...gcAdmin.config,
        amounts,
      });
      toast.success('Gift card rules updated');
      loadGiftCardsAdmin();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update gift card settings');
    }
  };

  const updateGroupCampaignStatus = async (id, status) => {
    try {
      await api.patch(`/group-gifts/admin/${id}/status`, { status });
      toast.success('Campaign updated');
      loadGroupGiftsAdmin();
    } catch {
      toast.error('Could not update campaign');
    }
  };

  const toggleGiftCardStatus = async (card) => {
    const nextStatus = card.status === 'active' ? 'disabled' : 'active';
    try {
      await api.patch(`/gift-cards/admin/${card.id}/status`, { status: nextStatus });
      toast.success(`Gift card marked ${nextStatus}`);
      loadGiftCardsAdmin();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update gift card');
    }
  };

  const handleReviewAction = async (id, action, payload) => {
    try {
      if (action === 'approve') await api.patch(`/reviews/${id}/approve`);
      else if (action === 'reject') await api.patch(`/reviews/${id}/reject`);
      else if (action === 'feature') await api.patch(`/reviews/${id}/feature`, payload);
      else if (action === 'delete') await api.delete(`/reviews/${id}`);
      toast.success('Review updated');
      loadReviews();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Review update failed');
    }
  };

  const handleBannerUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ALLOWED_IMG_TYPES.includes(file.type)) {
      toast.error('Only JPG, PNG, WebP, or GIF images are allowed.');
      return;
    }
    if (file.size > MAX_IMG_BYTES) {
      toast.error('Banner image must be 5 MB or smaller.');
      return;
    }
    setUploadingBanner(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await api.post('/homepage/banner-upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setPromo((p) => ({ ...p, image: data.data.url }));
      toast.success('Banner image uploaded — click Save to publish');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Banner upload failed');
    } finally {
      setUploadingBanner(false);
    }
  };

  const handleCategoryFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ALLOWED_IMG_TYPES.includes(file.type)) {
      toast.error('Only JPG, PNG, WebP, or GIF images are allowed.');
      return;
    }
    if (file.size > MAX_IMG_BYTES) {
      toast.error('Category image must be 5 MB or smaller.');
      return;
    }
    if (catForm.previewUrl) URL.revokeObjectURL(catForm.previewUrl);
    setCatForm((f) => ({ ...f, image: file, removeImage: false, previewUrl: URL.createObjectURL(file) }));
  };

  useEffect(() => {
    if (!isAdmin) return;
    loadCategories();
    if (tab === 'dashboard') loadDashboard();
    else if (tab === 'products') loadProducts(prodFilters);
    else if (tab === 'categories') loadCategories();
    else if (tab === 'orders') loadOrders();
    else if (tab === 'coupons') loadCoupons();
    else if (tab === 'customers') loadCustomers();
    else if (tab === 'homepage') loadHomepage();
    else if (tab === 'bookings') loadBookings();
    else if (tab === 'reviews') loadReviews();
    else if (tab === 'logs') loadLogs();
    else if (tab === 'gift_cards') loadGiftCardsAdmin();
    else if (tab === 'group_gifts') loadGroupGiftsAdmin();
  }, [tab, isAdmin]);

  // Stock update
  const submitStock = async (e) => {
    e.preventDefault();
    if (!stockModal) return;
    try {
      await api.patch(`/products/${stockModal.id}/stock`, {
        mode: stockForm.mode,
        quantity: Number(stockForm.quantity) || 0,
      });
      toast.success('Stock updated');
      setStockModal(null);
      loadProducts(prodFilters);
      loadDashboard();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Stock update failed');
    }
  };

  // Delete confirm handler
  const executeDelete = async () => {
    if (!deleteConfirm) return;
    try {
      if (deleteConfirm.type === 'product') {
        await api.delete(`/products/${deleteConfirm.id}`);
        loadProducts(prodFilters);
      } else if (deleteConfirm.type === 'category') {
        await api.delete(`/categories/${deleteConfirm.id}`);
        loadCategories();
      } else if (deleteConfirm.type === 'coupon') {
        await api.delete(`/coupons/${deleteConfirm.id}`);
        loadCoupons();
      } else if (deleteConfirm.type === 'review') {
        await api.delete(`/reviews/${deleteConfirm.id}`);
        loadReviews();
      }
      toast.success('Deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    } finally {
      setDeleteConfirm(null);
    }
  };

  // Save Category
  const saveCategory = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('name', catForm.name.trim());
      fd.append('description', catForm.description || '');
      fd.append('is_visible', String(catForm.is_visible));
      fd.append('sort_order', String(Number(catForm.sort_order) || 0));
      if (catForm.image) fd.append('image', catForm.image);
      if (catForm.removeImage) fd.append('remove_image', 'true');

      if (catModal?.id) {
        await api.put(`/categories/${catModal.id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Category updated');
      } else {
        await api.post('/categories', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Category created');
      }
      if (catForm.previewUrl) URL.revokeObjectURL(catForm.previewUrl);
      setCatModal(null);
      loadCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  // Save Coupon
  const saveCoupon = async (e) => {
    e.preventDefault();
    try {
      if (couponModal?.id) {
        await api.put(`/coupons/${couponModal.id}`, couponForm);
        toast.success('Coupon updated');
      } else {
        await api.post('/coupons', couponForm);
        toast.success('Coupon created');
      }
      setCouponModal(null);
      loadCoupons();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save coupon');
    }
  };

  const toggleCouponActive = async (c) => {
    try {
      await api.put(`/coupons/${c.id}`, { is_active: !c.is_active });
      toast.success(c.is_active ? 'Coupon deactivated' : 'Coupon activated');
      loadCoupons();
    } catch {
      toast.error('Update failed');
    }
  };

  const updateOrderStatus = async (orderId, status, note = '') => {
    try {
      await api.patch(`/orders/${orderId}/status`, {
        status,
        ...(note ? { tracking_note: note } : {}),
      });
      toast.success(`Order marked ${status}`);
      setTrackingNote('');
      loadOrders();
      if (orderDetail?.id === orderId) setOrderDetail((o) => ({ ...o, order_status: status }));
    } catch {
      toast.error('Could not update order');
    }
  };

  const updateBookingStatus = async (id, status) => {
    try {
      await api.patch(`/bookings/${id}/status`, { status });
      toast.success('Booking updated');
      loadBookings();
    } catch {
      toast.error('Could not update booking');
    }
  };

  const saveHomepage = async (e) => {
    e.preventDefault();
    try {
      await api.put('/homepage', { promo_banner: promo });
      toast.success('Homepage banner updated live');
    } catch {
      toast.error('Failed to save homepage settings');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex min-h-dvh bg-canvas text-ink">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r bg-surface transition-transform duration-200 lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ borderColor: 'var(--color-border)' }}
      >
        <div className="flex items-center justify-between border-b px-5 py-5" style={{ borderColor: 'var(--color-border)' }}>
          <div>
            <KensLogo />
            <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.16em] text-champagne-text">
              Admin Console
            </p>
          </div>
          <button type="button" onClick={() => setSidebarOpen(false)} className="icon-btn lg:hidden" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5" aria-label="Admin navigation">
          {TABS.map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setTab(id);
                  setSidebarOpen(false);
                }}
                className={`flex min-h-[42px] w-full items-center gap-3 rounded-[4px] px-3.5 text-[13px] font-medium transition-colors ${
                  active ? 'bg-brand-soft text-brand' : 'text-ink-secondary hover:bg-canvas-alt hover:text-ink'
                }`}
              >
                <Icon className="h-4 w-4 flex-shrink-0" strokeWidth={1.4} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t p-4" style={{ borderColor: 'var(--color-border)' }}>
          <div className="mb-3 flex items-center gap-2.5">
            {user?.picture ? (
              <img src={user.picture} alt="" referrerPolicy="no-referrer" className="h-8 w-8 rounded-full object-cover" />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-canvas-alt text-xs font-medium text-ink">
                {(user?.name || 'A')[0]}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-ink">{user?.name || 'Admin'}</p>
              <p className="truncate text-[11px] text-ink-muted">{user?.email}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => navigate('/shop')} className="btn-secondary min-h-[38px] flex-1 px-2 text-xs">
              View Shop
            </button>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-[2px] border text-ink-muted hover:border-status-error hover:text-status-error"
              style={{ borderColor: 'var(--color-border-strong)' }}
            >
              <LogOut className="h-4 w-4" strokeWidth={1.4} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className="chrome-frosted sticky top-0 z-20 flex h-16 items-center justify-between border-b px-4 sm:px-8"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setSidebarOpen(true)} className="icon-btn lg:hidden" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-serif text-2xl font-medium capitalize text-ink">
              {TABS.find((t) => t.id === tab)?.label || tab}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            {tab === 'products' && (
              <button type="button" onClick={() => setProductModal({ product: null })} className="btn-primary min-h-[40px] px-4 text-xs">
                <Plus className="h-4 w-4" strokeWidth={1.6} />
                Add gift
              </button>
            )}
            {tab === 'categories' && (
              <button
                type="button"
                onClick={() => {
                  setCatForm({ name: '', description: '', is_visible: true, sort_order: 0, image: null });
                  setCatModal({ id: null });
                }}
                className="btn-primary min-h-[40px] px-4 text-xs"
              >
                <Plus className="h-4 w-4" strokeWidth={1.6} />
                Add category
              </button>
            )}
            {tab === 'coupons' && (
              <button
                type="button"
                onClick={() => {
                  setCouponForm({
                    code: '',
                    type: 'percent',
                    value: 10,
                    min_order: 0,
                    max_uses: 100,
                    valid_from: new Date().toISOString().split('T')[0],
                    valid_until: '',
                    is_active: true,
                  });
                  setCouponModal({ id: null });
                }}
                className="btn-primary min-h-[40px] px-4 text-xs"
              >
                <Plus className="h-4 w-4" strokeWidth={1.6} />
                New coupon
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8">
          {/* ── DASHBOARD ── */}
          {tab === 'dashboard' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {[
                  { label: 'Total Products', val: dash?.stats?.totalProducts ?? 0 },
                  { label: 'Available Products', val: dash?.stats?.availableProducts ?? 0 },
                  { label: 'Out of Stock', val: dash?.stats?.outOfStockProducts ?? 0, warn: (dash?.stats?.outOfStockProducts || 0) > 0 },
                  { label: 'Low Stock Alerts', val: dash?.stats?.lowStockProducts ?? 0, warn: (dash?.stats?.lowStockProducts || 0) > 0 },
                  { label: 'Total Orders', val: dash?.stats?.totalOrders ?? 0 },
                  { label: 'Pending Orders', val: dash?.stats?.pendingOrders ?? 0 },
                  { label: 'Completed Orders', val: dash?.stats?.completedOrders ?? 0 },
                  { label: 'Verified Revenue', val: `₹${Number(dash?.stats?.totalRevenue || 0).toLocaleString('en-IN')}` },
                ].map((kpi) => (
                  <div key={kpi.label} className="rounded-[6px] border bg-surface p-5" style={{ borderColor: 'var(--color-border)' }}>
                    <p className="text-xs text-ink-muted">{kpi.label}</p>
                    <p className={`mt-2 font-serif text-3xl font-medium tabular-nums ${kpi.warn ? 'text-status-warning' : 'text-ink'}`}>
                      {kpi.val}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Recent Orders */}
                <section className="rounded-[6px] border bg-surface lg:col-span-7" style={{ borderColor: 'var(--color-border)' }}>
                  <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: 'var(--color-border)' }}>
                    <h2 className="font-serif text-xl font-medium text-ink">Recent orders</h2>
                    <button type="button" onClick={() => setTab('orders')} className="text-xs font-medium text-brand underline">
                      Manage all
                    </button>
                  </div>
                  {(dash?.recentOrders || []).length === 0 ? (
                    <p className="p-8 text-center text-sm text-ink-muted">No orders yet.</p>
                  ) : (
                    <ul className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                      {dash.recentOrders.map((o) => (
                        <li key={o.id} className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm">
                          <div className="min-w-0">
                            <p className="font-medium text-ink tabular-nums">#{o.order_code}</p>
                            <p className="truncate text-xs text-ink-muted">{o.customer_name}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-medium text-ink tabular-nums">₹{Number(o.final_amount).toLocaleString('en-IN')}</span>
                            <Badge text={o.order_status} tone={orderTone(o.order_status)} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                {/* Low Stock Alerts */}
                <section className="rounded-[6px] border bg-surface lg:col-span-5" style={{ borderColor: 'var(--color-border)' }}>
                  <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: 'var(--color-border)' }}>
                    <h2 className="inline-flex items-center gap-2 font-serif text-xl font-medium text-ink">
                      <AlertTriangle className="h-4 w-4 text-status-warning" strokeWidth={1.5} />
                      Inventory alerts
                    </h2>
                    <button type="button" onClick={() => setTab('products')} className="text-xs font-medium text-brand underline">
                      Inventory
                    </button>
                  </div>
                  {(dash?.lowStockItems || []).length === 0 ? (
                    <p className="p-8 text-center text-sm text-ink-muted">All products are well stocked.</p>
                  ) : (
                    <ul className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                      {dash.lowStockItems.map((p) => (
                        <li key={p.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="h-9 w-9 flex-shrink-0 overflow-hidden rounded-[2px] bg-canvas-alt">
                              {p.photo && <img src={imgUrl(p.photo)} alt="" className="h-full w-full object-cover" />}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-medium text-ink">{p.name}</p>
                              <p className="text-xs text-ink-muted">{p.category}</p>
                            </div>
                          </div>
                          <Badge text={p.stock <= 0 ? 'Out of stock' : `${p.stock} left`} tone={p.stock <= 0 ? 'error' : 'warning'} />
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
              {/* Monthly Sales Chart + Best Sellers */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <section className="rounded-[6px] border bg-surface p-5 lg:col-span-7" style={{ borderColor: 'var(--color-border)' }}>
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-serif text-xl font-medium text-ink">Monthly sales (last 6 months)</h2>
                    <span className="text-xs text-ink-muted">Verified paid revenue</span>
                  </div>
                  {(dash?.monthlySales || []).length === 0 ? (
                    <p className="py-10 text-center text-sm text-ink-muted">No sales data recorded yet.</p>
                  ) : (
                    (() => {
                      const maxRev = Math.max(...dash.monthlySales.map((m) => Number(m.revenue || 0)), 1);
                      return (
                        <div className="flex h-44 items-end gap-3 pt-4">
                          {dash.monthlySales.map((m) => {
                            const pct = Math.max(4, Math.round((Number(m.revenue || 0) / maxRev) * 100));
                            return (
                              <div key={m.label} className="flex flex-1 flex-col items-center gap-2">
                                <span className="text-[10px] text-ink-muted tabular-nums">
                                  ₹{Number(m.revenue || 0).toLocaleString('en-IN')}
                                </span>
                                <div className="flex h-28 w-full items-end">
                                  <div
                                    className="w-full rounded-t-[3px] transition-all"
                                    style={{ height: `${pct}%`, backgroundColor: 'var(--color-brand)' }}
                                    title={`${m.label}: ₹${Number(m.revenue || 0).toLocaleString('en-IN')} (${m.orders} orders)`}
                                  />
                                </div>
                                <span className="text-[10px] text-ink-secondary">{m.label.split(' ')[0]}</span>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()
                  )}
                </section>

                <section className="rounded-[6px] border bg-surface lg:col-span-5" style={{ borderColor: 'var(--color-border)' }}>
                  <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: 'var(--color-border)' }}>
                    <h2 className="font-serif text-xl font-medium text-ink">Best-selling products</h2>
                    <button type="button" onClick={() => setTab('products')} className="text-xs font-medium text-brand underline">
                      View all
                    </button>
                  </div>
                  {(dash?.bestSellers || []).length === 0 ? (
                    <p className="p-8 text-center text-sm text-ink-muted">No product sales yet.</p>
                  ) : (
                    <ul className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                      {dash.bestSellers.map((p) => (
                        <li key={p.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="h-9 w-9 flex-shrink-0 overflow-hidden rounded-[2px] bg-canvas-alt">
                              <SafeImg src={p.photo} alt={p.name} />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-medium text-ink">{p.name}</p>
                              <p className="text-xs text-ink-muted tabular-nums">{p.units_sold} sold</p>
                            </div>
                          </div>
                          <span className="text-xs font-medium text-ink tabular-nums">
                            ₹{Number(p.revenue || 0).toLocaleString('en-IN')}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            </div>
          )}

          {/* ── PRODUCTS (CRUD + MULTI-IMAGE + STOCK + FILTERS) ── */}
          {tab === 'products' && (
            <div className="space-y-5">
              <div className="flex flex-col gap-3 rounded-[6px] border bg-surface p-4 sm:flex-row sm:flex-wrap" style={{ borderColor: 'var(--color-border)' }}>
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                  <input
                    value={prodFilters.search}
                    onChange={(e) => {
                      const next = { ...prodFilters, search: e.target.value, page: 1 };
                      setProdFilters(next);
                      loadProducts(next);
                    }}
                    placeholder="Search name, SKU, category…"
                    className="kens-input min-h-[42px] py-2 pl-9"
                  />
                </div>
                <select
                  value={prodFilters.category}
                  onChange={(e) => {
                    const next = { ...prodFilters, category: e.target.value, page: 1 };
                    setProdFilters(next);
                    loadProducts(next);
                  }}
                  className="kens-input min-h-[42px] w-auto py-2"
                >
                  <option value="All">All categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
                <select
                  value={prodFilters.status}
                  onChange={(e) => {
                    const next = { ...prodFilters, status: e.target.value, page: 1 };
                    setProdFilters(next);
                    loadProducts(next);
                  }}
                  className="kens-input min-h-[42px] w-auto py-2"
                >
                  <option value="all">All status</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="low_stock">Low stock</option>
                  <option value="out_of_stock">Out of stock</option>
                </select>
                <select
                  value={prodFilters.sort}
                  onChange={(e) => {
                    const next = { ...prodFilters, sort: e.target.value, page: 1 };
                    setProdFilters(next);
                    loadProducts(next);
                  }}
                  className="kens-input min-h-[42px] w-auto py-2"
                >
                  <option value="newest">Newest</option>
                  <option value="name">Name A–Z</option>
                  <option value="price-asc">Price Low–High</option>
                  <option value="price-desc">Price High–Low</option>
                  <option value="stock-asc">Stock Low–High</option>
                </select>
              </div>

              <div className="overflow-x-auto rounded-[6px] border bg-surface" style={{ borderColor: 'var(--color-border)' }}>
                <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                  <thead className="border-b bg-canvas-alt text-[11px] font-medium uppercase tracking-[0.1em] text-ink-muted" style={{ borderColor: 'var(--color-border)' }}>
                    <tr>
                      <th className="px-5 py-3.5">Product</th>
                      <th className="px-4 py-3.5">Category</th>
                      <th className="px-4 py-3.5">Price</th>
                      <th className="px-4 py-3.5">Stock</th>
                      <th className="px-4 py-3.5">Availability</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                    {prodLoading ? (
                      <tr>
                        <td colSpan={7} className="px-5 py-14 text-center text-sm text-ink-muted">
                          <span className="inline-flex items-center gap-2">
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-line border-t-brand" />
                            Loading products…
                          </span>
                        </td>
                      </tr>
                    ) : prodError ? (
                      <tr>
                        <td colSpan={7} className="px-5 py-12 text-center text-sm">
                          <p className="text-status-error">{prodError}</p>
                          <button
                            type="button"
                            onClick={() => loadProducts(prodFilters)}
                            className="btn-secondary mt-3 min-h-[36px] gap-1.5 px-4 py-1 text-xs"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            Retry
                          </button>
                        </td>
                      </tr>
                    ) : products.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-5 py-14 text-center text-sm text-ink-muted">
                          No products found. Click “Add gift” to create your first item.
                        </td>
                      </tr>
                    ) : (
                      products.map((p) => (
                        <tr key={p.id} className="hover:bg-canvas">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <div className="h-12 w-10 flex-shrink-0 overflow-hidden rounded-[2px] bg-canvas-alt">
                                <SafeImg src={p.photo} alt={p.name} />
                              </div>
                              <div className="min-w-0">
                                <p className="truncate font-medium text-ink">{p.name}</p>
                                <p className="text-xs text-ink-muted tabular-nums">
                                  {p.sku || `ID #${p.id}`} · {(p.photos || []).length} img
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-ink-secondary">{p.category}</td>
                          <td className="px-4 py-3.5 tabular-nums">
                            <span className="font-medium text-ink">₹{Number(p.sale_price || p.price).toLocaleString('en-IN')}</span>
                            {p.sale_price && (
                              <span className="ml-1.5 text-xs text-ink-muted line-through">₹{Number(p.price).toLocaleString('en-IN')}</span>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            <button
                              type="button"
                              onClick={() => {
                                setStockForm({ mode: 'add', quantity: 10 });
                                setStockModal(p);
                              }}
                              className="inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-1 text-xs font-medium tabular-nums hover:border-brand"
                              style={{ borderColor: 'var(--color-border)' }}
                              title="Adjust stock"
                            >
                              {p.stock}
                            </button>
                          </td>
                          <td className="px-4 py-3.5">
                            <Badge
                              text={p.stock <= 0 ? 'Out of stock' : p.is_available ? 'Available' : 'Unavailable'}
                              tone={p.stock <= 0 ? 'error' : p.is_available ? (p.stock <= p.low_stock_threshold ? 'warning' : 'success') : 'neutral'}
                            />
                          </td>
                          <td className="px-4 py-3.5">
                            <Badge text={p.status || 'published'} tone={p.status === 'draft' ? 'neutral' : 'info'} />
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setProductModal({ product: p })}
                                aria-label={`Edit ${p.name}`}
                                className="icon-btn h-9 w-9"
                              >
                                <Pencil className="h-4 w-4" strokeWidth={1.4} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteConfirm({ type: 'product', id: p.id, label: p.name })}
                                aria-label={`Delete ${p.name}`}
                                className="icon-btn h-9 w-9 hover:text-status-error"
                              >
                                <Trash2 className="h-4 w-4" strokeWidth={1.4} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {prodPagination.pages > 1 && (
                <div className="flex items-center justify-between text-xs text-ink-muted">
                  <span className="tabular-nums">
                    Page {prodPagination.page} of {prodPagination.pages} ({prodPagination.total} items)
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={prodPagination.page <= 1}
                      onClick={() => {
                        const next = { ...prodFilters, page: prodPagination.page - 1 };
                        setProdFilters(next);
                        loadProducts(next);
                      }}
                      className="btn-secondary min-h-[36px] px-4 py-1 text-xs"
                    >
                      Prev
                    </button>
                    <button
                      type="button"
                      disabled={prodPagination.page >= prodPagination.pages}
                      onClick={() => {
                        const next = { ...prodFilters, page: prodPagination.page + 1 };
                        setProdFilters(next);
                        loadProducts(next);
                      }}
                      className="btn-secondary min-h-[36px] px-4 py-1 text-xs"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── CATEGORIES ── */}
          {tab === 'categories' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((c) => (
                <div key={c.id} className="flex flex-col rounded-[6px] border bg-surface p-5" style={{ borderColor: 'var(--color-border)' }}>
                  <div className="flex items-start gap-4">
                    <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-[4px] border bg-canvas-alt" style={{ borderColor: 'var(--color-border)' }}>
                      <SafeImg src={c.image} alt={c.name} fallbackLabel="No img" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-serif text-xl font-medium text-ink">{c.name}</h3>
                      <p className="text-xs text-ink-muted tabular-nums">{c.product_count || 0} products</p>
                      <div className="mt-1.5">
                        <Badge text={c.is_visible ? 'Visible' : 'Hidden'} tone={c.is_visible ? 'success' : 'neutral'} />
                      </div>
                    </div>
                  </div>
                  {c.description && <p className="mt-3 text-xs text-ink-secondary">{c.description}</p>}
                  <div className="mt-4 flex justify-end gap-2 border-t pt-3" style={{ borderColor: 'var(--color-border)' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setCatForm({
                          name: c.name,
                          description: c.description || '',
                          is_visible: c.is_visible,
                          sort_order: c.sort_order || 0,
                          image: null,
                          existingImage: c.image || null,
                          removeImage: false,
                          previewUrl: '',
                        });
                        setCatModal({ id: c.id });
                      }}
                      className="btn-secondary min-h-[34px] px-3 py-1 text-xs"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirm({ type: 'category', id: c.id, label: c.name })}
                      className="btn-secondary min-h-[34px] px-3 py-1 text-xs text-status-error"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── ORDERS ── */}
          {tab === 'orders' && (
            <div className="space-y-5">
              <div className="flex flex-col gap-3 rounded-[6px] border bg-surface p-4 sm:flex-row" style={{ borderColor: 'var(--color-border)' }}>
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                  <input
                    value={orderSearch}
                    onChange={(e) => {
                      setOrderSearch(e.target.value);
                      loadOrders(e.target.value, orderStatusFilter);
                    }}
                    placeholder="Search order ID, customer name, email, phone…"
                    className="kens-input min-h-[42px] py-2 pl-9"
                  />
                </div>
                <select
                  value={orderStatusFilter}
                  onChange={(e) => {
                    setOrderStatusFilter(e.target.value);
                    loadOrders(orderSearch, e.target.value);
                  }}
                  className="kens-input min-h-[42px] w-auto py-2"
                >
                  <option value="all">All statuses</option>
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                  ))}
                </select>
              </div>

              <div className="overflow-x-auto rounded-[6px] border bg-surface" style={{ borderColor: 'var(--color-border)' }}>
                <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                  <thead className="border-b bg-canvas-alt text-[11px] font-medium uppercase tracking-[0.1em] text-ink-muted" style={{ borderColor: 'var(--color-border)' }}>
                    <tr>
                      <th className="px-5 py-3.5">Order</th>
                      <th className="px-4 py-3.5">Customer</th>
                      <th className="px-4 py-3.5">Total</th>
                      <th className="px-4 py-3.5">Payment</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                    {orders.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-5 py-14 text-center text-ink-muted">No orders found.</td>
                      </tr>
                    ) : (
                      orders.map((o) => (
                        <tr key={o.id} className="hover:bg-canvas">
                          <td className="px-5 py-3.5">
                            <p className="font-medium text-ink tabular-nums">#{o.order_code}</p>
                            <p className="text-xs text-ink-muted tabular-nums">{new Date(o.created_at).toLocaleDateString('en-IN')}</p>
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-medium text-ink">{o.customer_name}</p>
                            <p className="text-xs text-ink-muted">{o.customer_email || o.delivery_phone}</p>
                          </td>
                          <td className="px-4 py-3.5 font-medium text-ink tabular-nums">₹{Number(o.final_amount).toLocaleString('en-IN')}</td>
                          <td className="px-4 py-3.5">
                            <Badge text={o.payment_status} tone={orderTone(o.payment_status)} />
                          </td>
                          <td className="px-4 py-3.5">
                            <select
                              value={o.order_status}
                              onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                              className="kens-input min-h-[34px] w-auto py-1 text-xs capitalize"
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>{st.replace(/_/g, ' ')}</option>
                              ))}
                            </select>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <button type="button" onClick={() => setOrderDetail(o)} className="icon-btn h-9 w-9" aria-label="View order">
                              <Eye className="h-4 w-4" strokeWidth={1.4} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── COUPONS ── */}
          {tab === 'coupons' && (
            <div className="overflow-x-auto rounded-[6px] border bg-surface" style={{ borderColor: 'var(--color-border)' }}>
              <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                <thead className="border-b bg-canvas-alt text-[11px] font-medium uppercase tracking-[0.1em] text-ink-muted" style={{ borderColor: 'var(--color-border)' }}>
                  <tr>
                    <th className="px-5 py-3.5">Code</th>
                    <th className="px-4 py-3.5">Discount</th>
                    <th className="px-4 py-3.5">Min Order</th>
                    <th className="px-4 py-3.5">Usage</th>
                    <th className="px-4 py-3.5">Expires</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                  {coupons.length === 0 ? (
                    <tr><td colSpan={7} className="px-5 py-12 text-center text-ink-muted">No coupons yet.</td></tr>
                  ) : (
                    coupons.map((c) => (
                      <tr key={c.id} className="hover:bg-canvas">
                        <td className="px-5 py-3.5 font-medium text-ink tabular-nums">{c.code}</td>
                        <td className="px-4 py-3.5 tabular-nums">
                          {c.type === 'percent' ? `${c.value}%` : `₹${Number(c.value).toLocaleString('en-IN')}`}
                        </td>
                        <td className="px-4 py-3.5 tabular-nums">₹{Number(c.min_order).toLocaleString('en-IN')}</td>
                        <td className="px-4 py-3.5 tabular-nums">{c.used_count} / {c.max_uses}</td>
                        <td className="px-4 py-3.5 tabular-nums">{String(c.valid_until || '').slice(0, 10)}</td>
                        <td className="px-4 py-3.5">
                          <button type="button" onClick={() => toggleCouponActive(c)}>
                            <Badge text={c.is_active ? 'Active' : 'Inactive'} tone={c.is_active ? 'success' : 'neutral'} />
                          </button>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setCouponForm({
                                  code: c.code,
                                  type: c.type,
                                  value: c.value,
                                  min_order: c.min_order || 0,
                                  max_uses: c.max_uses || 100,
                                  valid_from: String(c.valid_from || '').slice(0, 10) || new Date().toISOString().split('T')[0],
                                  valid_until: String(c.valid_until || '').slice(0, 10),
                                  is_active: Boolean(c.is_active),
                                });
                                setCouponModal({ id: c.id });
                              }}
                              className="icon-btn h-9 w-9"
                              aria-label={`Edit ${c.code}`}
                            >
                              <Pencil className="h-4 w-4" strokeWidth={1.4} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteConfirm({ type: 'coupon', id: c.id, label: c.code })}
                              className="icon-btn h-9 w-9 hover:text-status-error"
                              aria-label={`Delete ${c.code}`}
                            >
                              <Trash2 className="h-4 w-4" strokeWidth={1.4} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* ── CUSTOMERS ── */}
          {tab === 'customers' && (
            <div className="space-y-5">
              <div className="relative max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input
                  value={custSearch}
                  onChange={(e) => {
                    setCustSearch(e.target.value);
                    loadCustomers(e.target.value);
                  }}
                  placeholder="Search customers…"
                  className="kens-input min-h-[42px] py-2 pl-9"
                />
              </div>

              <div className="overflow-x-auto rounded-[6px] border bg-surface" style={{ borderColor: 'var(--color-border)' }}>
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                  <thead className="border-b bg-canvas-alt text-[11px] font-medium uppercase tracking-[0.1em] text-ink-muted" style={{ borderColor: 'var(--color-border)' }}>
                    <tr>
                      <th className="px-5 py-3.5">Customer</th>
                      <th className="px-4 py-3.5">Contact</th>
                      <th className="px-4 py-3.5">Orders</th>
                      <th className="px-4 py-3.5">Bookings</th>
                      <th className="px-5 py-3.5 text-right">Total Spent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                    {customers.map((c) => (
                      <tr key={c.id} className="hover:bg-canvas">
                        <td className="px-5 py-3.5 font-medium text-ink">{c.name}</td>
                        <td className="px-4 py-3.5 text-xs text-ink-secondary">
                          <p>{c.email}</p>
                          {c.phone && <p className="text-ink-muted tabular-nums">{c.phone}</p>}
                        </td>
                        <td className="px-4 py-3.5 tabular-nums">{c.orders}</td>
                        <td className="px-4 py-3.5 tabular-nums">{c.bookings}</td>
                        <td className="px-5 py-3.5 text-right font-medium tabular-nums">
                          ₹{Number(c.total_spent || 0).toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── HOMEPAGE PROMO BANNER ── */}
          {tab === 'homepage' && (
            <form onSubmit={saveHomepage} className="max-w-2xl space-y-5 rounded-[6px] border bg-surface p-6 sm:p-8" style={{ borderColor: 'var(--color-border)' }}>
              <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: 'var(--color-border)' }}>
                <div>
                  <h2 className="font-serif text-2xl font-medium text-ink">Promotional banner</h2>
                  <p className="text-xs text-ink-muted">Appears cleanly on the homepage when enabled.</p>
                </div>
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
                  <input
                    type="checkbox"
                    checked={Boolean(promo.enabled)}
                    onChange={(e) => setPromo((p) => ({ ...p, enabled: e.target.checked }))}
                    className="h-4 w-4 accent-[#166A47]"
                  />
                  Enabled
                </label>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink">Eyebrow label</label>
                <input value={promo.eyebrow} onChange={(e) => setPromo((p) => ({ ...p, eyebrow: e.target.value }))} className="kens-input" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink">Headline</label>
                <input value={promo.title} onChange={(e) => setPromo((p) => ({ ...p, title: e.target.value }))} placeholder="e.g. Curated Pongal Gift Boxes" className="kens-input" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink">Subtitle / offer copy</label>
                <textarea rows={2} value={promo.subtitle} onChange={(e) => setPromo((p) => ({ ...p, subtitle: e.target.value }))} className="kens-input resize-none" />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink">Button label</label>
                  <input value={promo.ctaLabel} onChange={(e) => setPromo((p) => ({ ...p, ctaLabel: e.target.value }))} className="kens-input" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink">Button link</label>
                  <input value={promo.ctaHref} onChange={(e) => setPromo((p) => ({ ...p, ctaHref: e.target.value }))} className="kens-input" />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink">Banner image (optional, max 5 MB)</label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="btn-secondary min-h-[40px] cursor-pointer px-4 py-1.5 text-xs">
                    <Upload className="mr-1.5 h-4 w-4" />
                    {uploadingBanner ? 'Uploading…' : promo.image ? 'Replace image' : 'Upload image'}
                    <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={handleBannerUpload} disabled={uploadingBanner} />
                  </label>
                  {promo.image && (
                    <button
                      type="button"
                      onClick={() => setPromo((p) => ({ ...p, image: '' }))}
                      className="text-xs text-status-error underline"
                    >
                      Remove image
                    </button>
                  )}
                </div>
                {promo.image && (
                  <div className="mt-3 h-36 w-full overflow-hidden rounded-[4px] border bg-canvas-alt" style={{ borderColor: 'var(--color-border)' }}>
                    <SafeImg src={promo.image} alt="Banner preview" />
                  </div>
                )}
              </div>
              {(promo.title || promo.eyebrow || promo.image) && (
                <div className="relative overflow-hidden rounded-[6px] border bg-[#101412]" style={{ borderColor: 'var(--color-border)' }}>
                  {promo.image && (
                    <img
                      src={imgUrl(promo.image)}
                      alt="Banner preview"
                      className="absolute inset-0 h-full w-full object-cover object-center"
                    />
                  )}
                  <div
                    className="absolute inset-0"
                    style={{
                      background: promo.image
                        ? 'linear-gradient(90deg, rgba(16,20,18,0.88) 0%, rgba(16,20,18,0.68) 60%, rgba(16,20,18,0.45) 100%)'
                        : 'transparent',
                    }}
                  />
                  <div className="relative z-10 p-5 sm:p-6">
                    <p className="mb-1.5 text-[10px] uppercase tracking-[0.16em] text-white/60">Live customer preview</p>
                    {promo.eyebrow && (
                      <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#D1B883]">{promo.eyebrow}</p>
                    )}
                    {promo.title && (
                      <p className="mt-1 font-serif text-2xl font-medium text-white">{promo.title}</p>
                    )}
                    {promo.subtitle && (
                      <p className="mt-1 max-w-md text-xs text-white/85">{promo.subtitle}</p>
                    )}
                    {promo.ctaLabel && (
                      <span className="mt-3 inline-block rounded-[2px] border border-white/70 bg-white/10 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-white">
                        {promo.ctaLabel}
                      </span>
                    )}
                  </div>
                </div>
              )}
              <button type="submit" className="btn-primary">Save homepage banner</button>
            </form>
          )}

          {/* ── BOOKINGS ── */}
          {tab === 'bookings' && (
            <div className="overflow-x-auto rounded-[6px] border bg-surface" style={{ borderColor: 'var(--color-border)' }}>
              <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                <thead className="border-b bg-canvas-alt text-[11px] font-medium uppercase tracking-[0.1em] text-ink-muted" style={{ borderColor: 'var(--color-border)' }}>
                  <tr>
                    <th className="px-5 py-3.5">Booking</th>
                    <th className="px-4 py-3.5">Client</th>
                    <th className="px-4 py-3.5">Event Date</th>
                    <th className="px-4 py-3.5">Amount</th>
                    <th className="px-5 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-canvas">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-ink">{b.event_type}</p>
                        <p className="text-xs text-ink-muted tabular-nums">#{b.booking_code}</p>
                      </td>
                      <td className="px-4 py-3.5">{b.customer_name || '—'}</td>
                      <td className="px-4 py-3.5 tabular-nums">{new Date(b.event_date).toLocaleDateString('en-IN')}</td>
                      <td className="px-4 py-3.5 tabular-nums">₹{Number(b.total_amount || 0).toLocaleString('en-IN')}</td>
                      <td className="px-5 py-3.5">
                        <select
                          value={b.status}
                          onChange={(e) => updateBookingStatus(b.id, e.target.value)}
                          className="kens-input min-h-[34px] w-auto py-1 text-xs capitalize"
                        >
                          {BOOKING_STATUSES.map((s) => (
                            <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ── REVIEWS ── */}
          {tab === 'reviews' && (
            <div className="space-y-3">
              {reviews.length === 0 ? (
                <p className="rounded-[6px] border bg-surface p-10 text-center text-sm text-ink-muted" style={{ borderColor: 'var(--color-border)' }}>
                  No customer reviews submitted yet.
                </p>
              ) : (
                reviews.map((r) => (
                  <div key={r.id} className="rounded-[6px] border bg-surface p-5" style={{ borderColor: 'var(--color-border)' }}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-ink">
                          {r.user_name || 'Customer'} · {r.rating}/5 {r.is_featured && <span className="ml-1.5 text-[11px] text-brand">★ Featured</span>}
                        </p>
                        {r.title && <p className="text-xs font-medium text-ink-secondary">{r.title}</p>}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge text={r.is_approved ? 'Approved' : 'Pending'} tone={r.is_approved ? 'success' : 'warning'} />
                      </div>
                    </div>
                    {r.comment && <p className="mt-2 text-sm text-ink-secondary">{r.comment}</p>}
                    <div className="mt-4 flex flex-wrap justify-end gap-2 border-t pt-3" style={{ borderColor: 'var(--color-border)' }}>
                      {!r.is_approved && (
                        <button type="button" onClick={() => handleReviewAction(r.id, 'approve')} className="btn-primary min-h-[32px] px-3 py-1 text-xs">
                          Approve
                        </button>
                      )}
                      {r.is_approved && (
                        <button type="button" onClick={() => handleReviewAction(r.id, 'reject')} className="btn-secondary min-h-[32px] px-3 py-1 text-xs">
                          Reject
                        </button>
                      )}
                      {r.is_approved && (
                        <button
                          type="button"
                          onClick={() => handleReviewAction(r.id, 'feature', { is_featured: !r.is_featured })}
                          className="btn-secondary min-h-[32px] px-3 py-1 text-xs"
                        >
                          {r.is_featured ? 'Unfeature' : 'Feature'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setDeleteConfirm({ type: 'review', id: r.id, label: `review by ${r.user_name || 'Customer'}` })}
                        className="btn-secondary min-h-[32px] px-3 py-1 text-xs text-status-error"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ── DIGITAL GIFT CARDS ── */}
          {tab === 'gift_cards' && (
            <div className="space-y-6">
              <form onSubmit={saveGiftCardSettings} className="grid grid-cols-1 gap-4 rounded-[6px] border bg-surface p-6 sm:grid-cols-4" style={{ borderColor: 'var(--color-border)' }}>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-ink">Available amounts (₹, comma-separated)</label>
                  <input value={gcAmountsInput} onChange={(e) => setGcAmountsInput(e.target.value)} className="kens-input min-h-[40px] py-1.5 tabular-nums" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-ink">Expiry (days)</label>
                  <input
                    type="number"
                    min="30"
                    value={gcAdmin.config?.expiryDays || 365}
                    onChange={(e) => setGcAdmin((g) => ({ ...g, config: { ...g.config, expiryDays: Number(e.target.value) } }))}
                    className="kens-input min-h-[40px] py-1.5 tabular-nums"
                  />
                </div>
                <div className="flex items-end">
                  <button type="submit" className="btn-primary min-h-[40px] w-full py-1.5 text-xs">Save rules</button>
                </div>
              </form>

              <div className="overflow-x-auto rounded-[6px] border bg-surface" style={{ borderColor: 'var(--color-border)' }}>
                <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                  <thead className="border-b bg-canvas-alt text-[11px] font-medium uppercase tracking-[0.1em] text-ink-muted" style={{ borderColor: 'var(--color-border)' }}>
                    <tr>
                      <th className="px-5 py-3.5">Code</th>
                      <th className="px-4 py-3.5">Receiver</th>
                      <th className="px-4 py-3.5">Value / Balance</th>
                      <th className="px-4 py-3.5">Payment</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Expires</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                    {gcAdmin.cards.length === 0 ? (
                      <tr><td colSpan={6} className="px-5 py-10 text-center text-ink-muted">No gift cards issued yet.</td></tr>
                    ) : (
                      gcAdmin.cards.map((c) => (
                        <tr key={c.id}>
                          <td className="px-5 py-3 font-medium tabular-nums">{c.code || 'Pending'}</td>
                          <td className="px-4 py-3 text-xs"><p className="font-medium text-ink">{c.receiver_name}</p><p className="text-ink-muted">{c.receiver_email}</p></td>
                          <td className="px-4 py-3 tabular-nums">₹{Number(c.balance).toLocaleString('en-IN')} / ₹{Number(c.amount).toLocaleString('en-IN')}</td>
                          <td className="px-4 py-3"><Badge text={c.payment_status} tone={orderTone(c.payment_status)} /></td>
                          <td className="px-4 py-3">
                            <button type="button" onClick={() => toggleGiftCardStatus(c)} title="Toggle active/disabled">
                              <Badge text={c.status} tone={orderTone(c.status)} />
                            </button>
                          </td>
                          <td className="px-5 py-3 text-xs tabular-nums">{c.expires_at ? new Date(c.expires_at).toLocaleDateString('en-IN') : '—'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {gcAdmin.redemptions.length > 0 && (
                <div className="rounded-[6px] border bg-surface p-5" style={{ borderColor: 'var(--color-border)' }}>
                  <h3 className="mb-3 font-serif text-xl font-medium text-ink">Redemption history</h3>
                  <ul className="divide-y text-xs" style={{ borderColor: 'var(--color-border)' }}>
                    {gcAdmin.redemptions.map((r) => (
                      <li key={r.id} className="flex justify-between py-2.5">
                        <span>{r.code} · {r.user_name} {r.order_code ? `(Order #${r.order_code})` : ''}</span>
                        <span className="font-medium tabular-nums">-₹{Number(r.amount).toLocaleString('en-IN')}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* ── GROUP GIFTING (GIFT TOGETHER) ── */}
          {tab === 'group_gifts' && (
            <div className="space-y-6">
              <div className="overflow-x-auto rounded-[6px] border bg-surface" style={{ borderColor: 'var(--color-border)' }}>
                <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                  <thead className="border-b bg-canvas-alt text-[11px] font-medium uppercase tracking-[0.1em] text-ink-muted" style={{ borderColor: 'var(--color-border)' }}>
                    <tr>
                      <th className="px-5 py-3.5">Campaign</th>
                      <th className="px-4 py-3.5">Organiser</th>
                      <th className="px-4 py-3.5">Progress</th>
                      <th className="px-4 py-3.5">Contributors</th>
                      <th className="px-5 py-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                    {ggAdmin.campaigns.length === 0 ? (
                      <tr><td colSpan={5} className="px-5 py-10 text-center text-ink-muted">No group gifting campaigns yet.</td></tr>
                    ) : (
                      ggAdmin.campaigns.map((c) => (
                        <tr key={c.id}>
                          <td className="px-5 py-3">
                            <p className="font-medium text-ink">{c.title}</p>
                            <p className="text-xs text-ink-muted">{c.code} · {c.product_name}</p>
                          </td>
                          <td className="px-4 py-3 text-xs"><p>{c.organiser_name}</p><p className="text-ink-muted">{c.organiser_email}</p></td>
                          <td className="px-4 py-3 tabular-nums">₹{Number(c.collected_amount).toLocaleString('en-IN')} / ₹{Number(c.target_amount).toLocaleString('en-IN')}</td>
                          <td className="px-4 py-3 tabular-nums">{c.contributor_count || 0}</td>
                          <td className="px-5 py-3">
                            <select
                              value={c.status}
                              onChange={(e) => updateGroupCampaignStatus(c.id, e.target.value)}
                              className="kens-input min-h-[34px] w-auto py-1 text-xs capitalize"
                            >
                              {['active', 'funded', 'completed', 'expired', 'cancelled'].map((s) => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── ACTIVITY LOGS ── */}
          {tab === 'logs' && (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 rounded-[6px] border bg-surface p-4 sm:flex-row" style={{ borderColor: 'var(--color-border)' }}>
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                  <input
                    value={logSearch}
                    onChange={(e) => setLogSearch(e.target.value)}
                    placeholder="Search admin email, action, or entity…"
                    className="kens-input min-h-[40px] py-1.5 pl-9"
                  />
                </div>
                <select
                  value={logActionFilter}
                  onChange={(e) => setLogActionFilter(e.target.value)}
                  className="kens-input min-h-[40px] w-auto py-1.5"
                >
                  <option value="all">All actions</option>
                  {[...new Set(logs.map((l) => l.action).filter(Boolean))].map((act) => (
                    <option key={act} value={act}>{act}</option>
                  ))}
                </select>
              </div>
              <div className="overflow-x-auto rounded-[6px] border bg-surface" style={{ borderColor: 'var(--color-border)' }}>
                <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                  <thead className="border-b bg-canvas-alt text-[11px] font-medium uppercase tracking-[0.1em] text-ink-muted" style={{ borderColor: 'var(--color-border)' }}>
                    <tr>
                      <th className="px-5 py-3.5">Time</th>
                      <th className="px-4 py-3.5">Admin</th>
                      <th className="px-4 py-3.5">Action</th>
                      <th className="px-5 py-3.5">Entity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                    {logs
                      .filter((l) => {
                        if (logActionFilter !== 'all' && l.action !== logActionFilter) return false;
                        if (!logSearch.trim()) return true;
                        const q = logSearch.toLowerCase();
                        return (
                          String(l.admin_email || '').toLowerCase().includes(q) ||
                          String(l.action || '').toLowerCase().includes(q) ||
                          String(l.entity_type || '').toLowerCase().includes(q) ||
                          String(l.entity_id || '').toLowerCase().includes(q)
                        );
                      })
                      .map((l) => (
                        <tr key={l.id}>
                          <td className="px-5 py-3 text-xs text-ink-muted tabular-nums">{new Date(l.created_at).toLocaleString('en-IN')}</td>
                          <td className="px-4 py-3 text-xs">{l.admin_email || '—'}</td>
                          <td className="px-4 py-3"><Badge text={l.action} tone="info" /></td>
                          <td className="px-5 py-3 text-xs text-ink-secondary">{l.entity_type} {l.entity_id ? `#${l.entity_id}` : ''}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Product Create/Edit Modal */}
      {productModal && (
        <ProductModal
          product={productModal.product}
          categories={categories}
          onClose={() => setProductModal(null)}
          onSaved={() => {
            setProductModal(null);
            loadProducts(prodFilters);
            loadCategories();
          }}
        />
      )}

      {/* Quick Stock Adjustment Modal */}
      {stockModal && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button type="button" onClick={() => setStockModal(null)} className="absolute inset-0 bg-black/50" />
          <form onSubmit={submitStock} className="relative z-10 w-full max-w-sm space-y-4 rounded-[8px] border bg-surface p-6 shadow-elevated" style={{ borderColor: 'var(--color-border)' }}>
            <h3 className="font-serif text-2xl font-medium text-ink">Adjust stock</h3>
            <p className="text-xs text-ink-secondary">{stockModal.name} (Current: <strong>{stockModal.stock}</strong>)</p>
            <select value={stockForm.mode} onChange={(e) => setStockForm((f) => ({ ...f, mode: e.target.value }))} className="kens-input">
              <option value="add">Add stock</option>
              <option value="reduce">Reduce stock</option>
              <option value="set">Set exact quantity</option>
            </select>
            <input type="number" min="0" value={stockForm.quantity} onChange={(e) => setStockForm((f) => ({ ...f, quantity: e.target.value }))} className="kens-input tabular-nums" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setStockModal(null)} className="btn-secondary min-h-[40px] px-4 text-xs">Cancel</button>
              <button type="submit" className="btn-primary min-h-[40px] px-4 text-xs">Update</button>
            </div>
          </form>
        </div>
      )}

      {/* Category Modal */}
      {catModal && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button type="button" onClick={() => setCatModal(null)} className="absolute inset-0 bg-black/50" />
          <form onSubmit={saveCategory} className="relative z-10 w-full max-w-md space-y-4 rounded-[8px] border bg-surface p-6 shadow-elevated" style={{ borderColor: 'var(--color-border)' }}>
            <h3 className="font-serif text-2xl font-medium text-ink">{catModal.id ? 'Edit category' : 'New category'}</h3>
            <input required value={catForm.name} onChange={(e) => setCatForm((f) => ({ ...f, name: e.target.value }))} placeholder="Category name" className="kens-input" />
            <textarea rows={2} value={catForm.description} onChange={(e) => setCatForm((f) => ({ ...f, description: e.target.value }))} placeholder="Description" className="kens-input resize-none" />
            {(catForm.previewUrl || (catForm.existingImage && !catForm.removeImage)) && (
              <div className="relative h-28 w-full overflow-hidden rounded-[4px] border bg-canvas-alt" style={{ borderColor: 'var(--color-border)' }}>
                <SafeImg src={catForm.previewUrl || catForm.existingImage} alt="Category preview" />
                <button
                  type="button"
                  onClick={() => {
                    if (catForm.previewUrl) URL.revokeObjectURL(catForm.previewUrl);
                    setCatForm((f) => ({ ...f, image: null, previewUrl: '', removeImage: true }));
                  }}
                  aria-label="Remove category image"
                  className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white hover:bg-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            <label className="flex cursor-pointer items-center gap-2 rounded-[4px] border border-dashed px-4 py-3 text-xs text-ink-secondary" style={{ borderColor: 'var(--color-border-strong)' }}>
              <Upload className="h-4 w-4" />
              <span>{catForm.image ? catForm.image.name : 'Upload / replace category image (max 5 MB)'}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={handleCategoryFile} />
            </label>
            <label className="flex items-center gap-2 text-xs text-ink">
              <input type="checkbox" checked={Boolean(catForm.is_visible)} onChange={(e) => setCatForm((f) => ({ ...f, is_visible: e.target.checked }))} className="h-4 w-4 accent-[#166A47]" />
              Visible on customer shop
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setCatModal(null)} className="btn-secondary min-h-[40px] px-4 text-xs">Cancel</button>
              <button type="submit" className="btn-primary min-h-[40px] px-4 text-xs">Save</button>
            </div>
          </form>
        </div>
      )}

      {/* Coupon Modal */}
      {couponModal && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button type="button" onClick={() => setCouponModal(null)} className="absolute inset-0 bg-black/50" />
          <form onSubmit={saveCoupon} className="relative z-10 w-full max-w-md space-y-4 rounded-[8px] border bg-surface p-6 shadow-elevated" style={{ borderColor: 'var(--color-border)' }}>
            <h3 className="font-serif text-2xl font-medium text-ink">{couponModal.id ? 'Edit coupon' : 'Create coupon'}</h3>
            <input required value={couponForm.code} onChange={(e) => setCouponForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="Code e.g. WELCOME10" className="kens-input" />
            <div className="grid grid-cols-2 gap-3">
              <select value={couponForm.type} onChange={(e) => setCouponForm((f) => ({ ...f, type: e.target.value }))} className="kens-input">
                <option value="percent">Percent (%)</option>
                <option value="flat">Flat (₹)</option>
              </select>
              <input type="number" min="1" required value={couponForm.value} onChange={(e) => setCouponForm((f) => ({ ...f, value: e.target.value }))} placeholder="Value" className="kens-input tabular-nums" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input type="number" min="0" value={couponForm.min_order} onChange={(e) => setCouponForm((f) => ({ ...f, min_order: e.target.value }))} placeholder="Min order ₹" className="kens-input tabular-nums" />
              <input type="number" min="1" value={couponForm.max_uses} onChange={(e) => setCouponForm((f) => ({ ...f, max_uses: e.target.value }))} placeholder="Max uses" className="kens-input tabular-nums" />
            </div>
            <div>
              <label className="mb-1 block text-xs text-ink-muted">Expiry date *</label>
              <input type="date" required value={couponForm.valid_until} onChange={(e) => setCouponForm((f) => ({ ...f, valid_until: e.target.value }))} className="kens-input" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setCouponModal(null)} className="btn-secondary min-h-[40px] px-4 text-xs">Cancel</button>
              <button type="submit" className="btn-primary min-h-[40px] px-4 text-xs">{couponModal.id ? 'Save changes' : 'Create coupon'}</button>
            </div>
          </form>
        </div>
      )}

      {/* Order Detail Modal */}
      {orderDetail && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button type="button" onClick={() => setOrderDetail(null)} className="absolute inset-0 bg-black/50" />
          <div className="relative z-10 max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-[8px] border bg-surface p-6 shadow-elevated" style={{ borderColor: 'var(--color-border)' }}>
            <div className="flex items-start justify-between border-b pb-4" style={{ borderColor: 'var(--color-border)' }}>
              <div>
                <p className="eyebrow-text">Order Detail</p>
                <h3 className="font-serif text-2xl font-medium text-ink tabular-nums">#{orderDetail.order_code}</h3>
              </div>
              <button type="button" onClick={() => setOrderDetail(null)} className="icon-btn"><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-4 space-y-4 text-sm">
              <div>
                <p className="text-xs text-ink-muted">Customer</p>
                <p className="font-medium text-ink">{orderDetail.customer_name}</p>
                <p className="text-xs text-ink-secondary">{orderDetail.customer_email}</p>
                <p className="text-xs text-ink-secondary tabular-nums">{orderDetail.delivery_phone}</p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Delivery address</p>
                <p className="text-xs text-ink-secondary">{orderDetail.delivery_address}, {orderDetail.delivery_city} – {orderDetail.delivery_pincode}</p>
              </div>
              <div>
                <p className="mb-2 text-xs text-ink-muted">Items</p>
                <ul className="divide-y rounded-[4px] border" style={{ borderColor: 'var(--color-border)' }}>
                  {(orderDetail.items || []).map((i) => {
                    let parsedCustom = null;
                    if (i.customization) {
                      try { parsedCustom = JSON.parse(i.customization); } catch { /* plain text */ }
                    }
                    return (
                      <li key={i.id} className="px-3 py-2.5 text-xs">
                        <div className="flex justify-between">
                          <span className="font-medium text-ink">{i.name} × {i.quantity}</span>
                          <span className="font-medium tabular-nums">₹{(Number(i.price) * Number(i.quantity)).toLocaleString('en-IN')}</span>
                        </div>
                        {i.customization && (
                          <div className="mt-1.5 rounded-[2px] bg-canvas-alt p-2 text-[11px] text-ink-secondary space-y-0.5">
                            {parsedCustom && typeof parsedCustom === 'object' ? (
                              <>
                                {parsedCustom.recipientName && <p><strong>For:</strong> {parsedCustom.recipientName}</p>}
                                {parsedCustom.message && <p><strong>Note:</strong> {parsedCustom.message}</p>}
                                <p><strong>Style:</strong> {[parsedCustom.font, parsedCustom.color, parsedCustom.design].filter(Boolean).join(' · ')}</p>
                                {parsedCustom.imageUrl && (
                                  <a href={imgUrl(parsedCustom.imageUrl)} target="_blank" rel="noreferrer" className="text-brand underline">
                                    View uploaded photo
                                  </a>
                                )}
                              </>
                            ) : (
                              <p>{i.customization}</p>
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div className="flex items-center justify-between border-t pt-3" style={{ borderColor: 'var(--color-border)' }}>
                <span className="font-medium">Total</span>
                <span className="font-serif text-2xl font-medium tabular-nums">₹{Number(orderDetail.final_amount).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span>Payment ({orderDetail.payment_method || 'cod'})</span>
                <Badge text={orderDetail.payment_status} tone={orderTone(orderDetail.payment_status)} />
              </div>
              <div className="space-y-2 border-t pt-3" style={{ borderColor: 'var(--color-border)' }}>
                <label className="block text-xs font-medium text-ink">Update tracking note</label>
                <div className="flex gap-2">
                  <input
                    value={trackingNote}
                    onChange={(e) => setTrackingNote(e.target.value)}
                    placeholder="e.g. Dispatched via DTDC #..."
                    className="kens-input min-h-[38px] flex-1 py-1 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => updateOrderStatus(orderDetail.id, orderDetail.order_status, trackingNote)}
                    disabled={!trackingNote.trim()}
                    className="btn-primary min-h-[38px] px-3 py-1 text-xs"
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Dialog */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button type="button" onClick={() => setDeleteConfirm(null)} className="absolute inset-0 bg-black/50" />
          <div className="relative z-10 w-full max-w-sm rounded-[8px] border bg-surface p-6 text-center shadow-elevated" style={{ borderColor: 'var(--color-border)' }}>
            <h3 className="font-serif text-2xl font-medium text-ink">Confirm deletion</h3>
            <p className="mt-2 text-sm text-ink-secondary">
              Are you sure you want to delete <strong>{deleteConfirm.label}</strong>?
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button type="button" onClick={() => setDeleteConfirm(null)} className="btn-secondary min-h-[40px] px-5 text-xs">Cancel</button>
              <button
                type="button"
                onClick={executeDelete}
                className="inline-flex min-h-[40px] items-center justify-center rounded-[2px] px-5 text-xs font-medium text-white"
                style={{ backgroundColor: 'var(--color-error)' }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
