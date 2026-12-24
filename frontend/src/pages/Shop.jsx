import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  Heart,
  X,
  Plus,
  Minus,
  ShoppingBag,
  Sparkles,
  ArrowRight,
  ChevronDown,
  ZoomIn,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useLanguage } from '../context/LanguageContext';
import {
  productImage,
  photoFrameImg,
  cushionImg,
  mugImg,
  teddyImg,
  hamperImg,
  ledImg,
  chocolateImg,
  returnGiftsImg,
} from '../utils/productImages';

const DEMO_PRODUCTS = [
  { id: 1, name: 'Customized Photo Frame', slug: 'customized-photo-frame', category: 'Photo Frames', description: 'Refined wood-trimmed frame finished for custom photos and keepsake notes.', price: 599, sale_price: null, stock: 50, is_customizable: 1, featured: 1, is_active: 1, photo: photoFrameImg },
  { id: 2, name: 'Custom Name Cushion', slug: 'custom-name-cushion', category: 'Cushions', description: 'Soft linen-touch cushion personalised with a name, date, or photo.', price: 499, sale_price: null, stock: 40, is_customizable: 1, featured: 1, is_active: 1, photo: cushionImg },
  { id: 3, name: 'Personalized Mug', slug: 'personalized-mug', category: 'Mugs', description: 'Matte-glazed ceramic mug printed with your chosen photograph or note.', price: 299, sale_price: null, stock: 100, is_customizable: 1, featured: 1, is_active: 1, photo: mugImg },
  { id: 4, name: 'Teddy Bear with Message', slug: 'teddy-bear-message', category: 'Teddies', description: 'Plush keepsake teddy featuring a personalised ribbon or embroidered message.', price: 1299, sale_price: null, stock: 20, is_customizable: 1, featured: 1, is_active: 1, photo: teddyImg },
  { id: 5, name: 'Photo Gift Hamper', slug: 'photo-gift-hamper', category: 'Hampers', description: 'Curated celebration box pairing a framed print, mug, cushion, and ribbon wrap.', price: 1999, sale_price: null, stock: 15, is_customizable: 1, featured: 1, is_active: 1, photo: hamperImg },
  { id: 6, name: 'LED Name Frame', slug: 'led-name-frame', category: 'LED Gifts', description: 'Warm backlit acrylic frame etched with names or milestone dates.', price: 899, sale_price: 749, stock: 25, is_customizable: 1, featured: 1, is_active: 1, photo: ledImg },
  { id: 7, name: 'Chocolate Gift Box', slug: 'chocolate-gift-box', category: 'Food Gifts', description: 'Hand-selected chocolate assortment presented in an ivory gift box.', price: 599, sale_price: null, stock: 60, is_customizable: 0, featured: 0, is_active: 1, photo: chocolateImg },
  { id: 8, name: 'Wedding Return Gift Set', slug: 'wedding-return-gift-set', category: 'Wedding Gifts', description: 'Dignified return-gift favour box styled for Tamil weddings and receptions.', price: 399, sale_price: null, stock: 10, is_customizable: 0, featured: 1, is_active: 1, photo: returnGiftsImg },
];

export default function Shop() {
  const { addToCart, openDrawer } = useCart();
  const { isLoggedIn } = useAuth();
  const { toggle, isWishlisted } = useWishlist();
  const { lang } = useLanguage();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [cats, setCats] = useState(['All']);
  const [activeCat, setActiveCat] = useState('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('default');
  const [onlyCustom, setOnlyCustom] = useState(false);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState(null);

  const [selected, setSelected] = useState(null);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [zoomed, setZoomed] = useState(false);
  const [deliveryOpen, setDeliveryOpen] = useState(false);

  const BACKEND = (import.meta.env.VITE_API_URL || '').replace(/\/api\/?$/, '').replace(/\/+$/, '');
  const resolveMedia = (url) => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
    if (url.startsWith('/uploads/')) return BACKEND + url;
    return url;
  };

  useEffect(() => {
    document.title = lang === 'ta' ? 'பரிசுப் பிரிவு — கென்ஸ் ஈவென்ட்ஸ்' : 'Gift Boutique — Kens Events';
  }, [lang]);

  useEffect(() => {
    Promise.all([api.get('/products'), api.get('/products/categories')])
      .then(([pRes, cRes]) => {
        setProducts(pRes.data.data || []);
        const dbCats = cRes.data.data || [];
        setCats(['All', ...dbCats]);
      })
      .catch(() => {
        setProducts([]);
        setCats(['All']);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selected) return;
    setActiveImgIdx(0);
    setQty(1);
    setZoomed(false);
    setDeliveryOpen(false);
    const onKey = (e) => {
      if (e.key === 'Escape') setSelected(null);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [selected]);

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      const matchCat = activeCat === 'All' || p.category === activeCat;
      const matchSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        (p.category || '').toLowerCase().includes(search.toLowerCase());
      const matchCustom = !onlyCustom || p.is_customizable === 1 || p.is_customizable === true;
      return matchCat && matchSearch && matchCustom;
    });

    if (sort === 'price-asc') {
      list = [...list].sort((a, b) => Number(a.sale_price || a.price) - Number(b.sale_price || b.price));
    } else if (sort === 'price-desc') {
      list = [...list].sort((a, b) => Number(b.sale_price || b.price) - Number(a.sale_price || a.price));
    } else if (sort === 'name') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [products, activeCat, search, onlyCustom, sort]);

  const related = useMemo(() => {
    if (!selected) return [];
    return products.filter((p) => p.id !== selected.id).slice(0, 3);
  }, [products, selected]);

  const handleAdd = async (product, quantity = 1) => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: '/shop' } });
      return;
    }
    setAddingId(product.id);
    const res = await addToCart(product.id, quantity);
    if (res?.success) {
      toast.success(`${product.name} added to your bag`);
      setSelected(null);
      openDrawer();
    } else {
      toast.error(res?.message || 'Unable to add item');
    }
    setAddingId(null);
  };

  return (
    <div className="bg-canvas text-ink">
      {/* ── Editorial Header ── */}
      <section className="border-b bg-canvas py-14 sm:py-20" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens">
          <p className="eyebrow-text mb-3">{lang === 'ta' ? 'பரிசுப் பிரிவு' : 'The Gift Boutique'}</p>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h1 className="font-serif text-4xl font-normal leading-[1.1] text-ink sm:text-5xl lg:text-[3.25rem]">
                {lang === 'ta' ? 'அன்புடன் வடிவமைக்கப்பட்ட பரிசுகள்' : 'Curated keepsakes & return gifts'}
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
                {lang === 'ta'
                  ? 'திருமணத் தாம்பூலப் பரிசுகள், பிறந்தநாள் பரிசுப் பெட்டிகள் மற்றும் தனிப்பயன் நினைவுப் பொருட்கள்.'
                  : 'Thoughtfully wrapped gift hampers, personalised keepsakes, and bulk wedding return favours ready for Tamil Nadu delivery.'}
              </p>
            </div>
            <Link to="/custom-gifts" className="btn-secondary self-start md:self-auto">
              <Sparkles className="h-4 w-4 text-champagne-text" strokeWidth={1.4} />
              {lang === 'ta' ? 'தனிப்பயன் பரிசு ஆர்டர்' : 'Order a custom gift'}
            </Link>
          </div>
        </div>
      </section>

      {/* ── Sticky Filter & Sort Toolbar ── */}
      <section
        className="chrome-frosted sticky top-[60px] z-30 border-b py-4 lg:top-[72px]"
        style={{ borderColor: 'var(--color-border)' }}
      >
        <div className="container-kens space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                strokeWidth={1.35}
              />
              <label htmlFor="shop-search" className="sr-only">
                Search gifts
              </label>
              <input
                id="shop-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={lang === 'ta' ? 'பரிசுகளைத் தேடுங்கள்…' : 'Search hampers, frames, mugs…'}
                className="kens-input pl-10"
              />
            </div>

            <div className="flex items-center gap-2.5">
              <label htmlFor="shop-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="shop-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="kens-input w-auto min-w-[165px] cursor-pointer pr-8"
              >
                <option value="default">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name">Name: A–Z</option>
              </select>

              <button
                type="button"
                onClick={() => setOnlyCustom((v) => !v)}
                aria-pressed={onlyCustom}
                className={`inline-flex min-h-[48px] items-center gap-1.5 whitespace-nowrap rounded-[2px] border px-4 text-xs font-medium transition-colors ${
                  onlyCustom ? 'border-brand bg-brand-soft text-brand' : 'text-ink-secondary hover:text-ink'
                }`}
                style={{ borderColor: onlyCustom ? 'var(--color-brand)' : 'var(--color-border-strong)' }}
              >
                Customisable
              </button>
            </div>
          </div>

          {/* Underline Category Tabs */}
          <div className="flex gap-5 overflow-x-auto scrollbar-hide">
            {cats.map((c) => {
              const active = activeCat === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setActiveCat(c)}
                  className={`relative min-h-[40px] flex-shrink-0 whitespace-nowrap text-[13px] font-medium transition-colors ${
                    active ? 'text-brand' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {c}
                  {active && (
                    <span
                      className="absolute inset-x-0 bottom-0 h-[1.5px]"
                      style={{ backgroundColor: 'var(--color-brand)' }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Product Grid ── */}
      <section className="section-kens bg-canvas">
        <div className="container-kens">
          <div className="mb-8 flex items-center justify-between text-xs text-ink-muted">
            <p className="tabular-nums">
              Showing <span className="font-medium text-ink">{filtered.length}</span>{' '}
              {filtered.length === 1 ? 'piece' : 'pieces'}
              {activeCat !== 'All' ? ` in ${activeCat}` : ''}
            </p>
            {(activeCat !== 'All' || search || onlyCustom) && (
              <button
                type="button"
                onClick={() => {
                  setActiveCat('All');
                  setSearch('');
                  setOnlyCustom(false);
                }}
                className="underline hover:text-ink"
              >
                Reset filters
              </button>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <div className="aspect-[4/5] w-full rounded-[2px] skeleton" />
                  <div className="h-3 w-1/3 skeleton" />
                  <div className="h-5 w-4/5 skeleton" />
                  <div className="h-4 w-1/2 skeleton" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="mx-auto max-w-md py-20 text-center">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-line bg-canvas-alt text-ink-muted">
                <ShoppingBag className="h-5 w-5" strokeWidth={1.25} />
              </div>
              <h2 className="font-serif text-2xl font-medium text-ink">No gifts found</h2>
              <p className="mt-2 text-sm text-ink-secondary">
                Try clearing your filters or request a bespoke piece through Custom Gifts.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setActiveCat('All');
                  setOnlyCustom(false);
                }}
                className="btn-secondary mt-7"
              >
                Show all gifts
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 sm:gap-y-12 md:grid-cols-3 lg:grid-cols-4">
              {filtered.map((product) => {
                const imgSrc = resolveMedia(product.photo) || productImage(product);
                const price = Number(product.sale_price || product.price || 0);
                const hasDiscount =
                  product.sale_price && Number(product.sale_price) < Number(product.price);
                const isCustom = product.is_customizable === 1 || product.is_customizable === true;
                const wishlisted = isWishlisted(product.id);
                const outOfStock = Number(product.stock) <= 0 || product.is_available === false;

                return (
                  <article key={product.id} className="group flex flex-col">
                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-canvas-alt">
                      <button
                        type="button"
                        onClick={() => setSelected(product)}
                        aria-label={`View ${product.name}`}
                        className="block h-full w-full"
                      >
                        {imgSrc ? (
                          <img
                            src={imgSrc}
                            alt={product.name}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-500 ease-editorial group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-ink-muted">
                            <ShoppingBag className="h-8 w-8" strokeWidth={1.1} />
                          </div>
                        )}
                      </button>

                      {/* Quiet single top-left tag */}
                      {isCustom ? (
                        <span
                          className="pointer-events-none absolute left-2.5 top-2.5 rounded-[2px] px-2 py-0.5 text-[10px] font-medium tracking-[0.06em]"
                          style={{ backgroundColor: 'var(--color-surface)', color: 'var(--color-ink)' }}
                        >
                          Customisable
                        </span>
                      ) : hasDiscount ? (
                        <span
                          className="pointer-events-none absolute left-2.5 top-2.5 rounded-[2px] px-2 py-0.5 text-[10px] font-medium tracking-[0.06em]"
                          style={{ backgroundColor: 'var(--color-brand)', color: 'var(--color-brand-ink)' }}
                        >
                          Special
                        </span>
                      ) : null}

                      {/* Wishlist button (44×44 touch area) */}
                      <button
                        type="button"
                        onClick={() => toggle(product)}
                        aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
                        className="absolute right-1.5 top-1.5 inline-flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-sm transition-colors"
                        style={{
                          backgroundColor: 'var(--chrome-glass)',
                          borderColor: 'var(--color-border)',
                          color: wishlisted ? 'var(--color-error)' : 'var(--color-ink-secondary)',
                        }}
                      >
                        <Heart className="h-4 w-4" strokeWidth={1.4} fill={wishlisted ? 'currentColor' : 'none'} />
                      </button>

                      {outOfStock && (
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-canvas/75">
                          <span className="border bg-surface px-3 py-1 text-[11px] font-medium uppercase tracking-[0.1em] text-ink-secondary">
                            Out of stock
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col pt-3.5">
                      <span className="text-[11px] uppercase tracking-[0.1em] text-ink-muted">
                        {product.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelected(product)}
                        className="mt-1 text-left font-serif text-lg font-medium leading-snug text-ink transition-colors group-hover:text-brand sm:text-xl"
                      >
                        {product.name}
                      </button>
                      <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
                        <span className="text-sm font-medium text-ink">
                          ₹{price.toLocaleString('en-IN')}
                        </span>
                        {hasDiscount && (
                          <span className="text-xs text-ink-muted line-through">
                            ₹{Number(product.price).toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                      <div className="mt-auto pt-3">
                        <button
                          type="button"
                          disabled={outOfStock || addingId === product.id}
                          onClick={() => handleAdd(product, 1)}
                          className="inline-flex min-h-[40px] w-full items-center justify-center rounded-[2px] border text-xs font-medium tracking-[0.04em] text-ink transition-colors hover:border-ink hover:bg-canvas-alt disabled:cursor-not-allowed disabled:opacity-45"
                          style={{ borderColor: 'var(--color-border-strong)' }}
                        >
                          {addingId === product.id ? 'Adding…' : outOfStock ? 'Unavailable' : 'Add to bag'}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ── Bespoke Custom Gifts Band ── */}
      <section className="section-kens border-t bg-canvas-alt" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens-narrow text-center">
          <p className="eyebrow-text mb-2.5">Personalised Studio</p>
          <h2 className="font-serif text-3xl font-medium text-ink sm:text-4xl">
            Looking for bulk return gifts or bespoke keepsakes?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-secondary">
            Share names, photos, wedding dates, or custom ribbon preferences — we prepare curated sets to order.
          </p>
          <Link to="/custom-gifts" className="btn-primary mt-8">
            Request custom gifts
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </Link>
        </div>
      </section>

      {/* ── Product Detail Drawer / Mobile Bottom Sheet ── */}
      <AnimatePresence>
        {selected && (() => {
          const gallery = (Array.isArray(selected.photos) && selected.photos.length
            ? selected.photos.map(resolveMedia)
            : [resolveMedia(selected.photo) || productImage(selected)]
          ).filter(Boolean);
          const imgSrc = gallery[activeImgIdx] || gallery[0] || null;
          const unitPrice = Number(selected.sale_price || selected.price || 0);
          const hasDiscount =
            selected.sale_price && Number(selected.sale_price) < Number(selected.price);
          const isCustom = selected.is_customizable === 1 || selected.is_customizable === true;
          const wishlisted = isWishlisted(selected.id);
          const outOfStock = Number(selected.stock) <= 0 || selected.is_available === false;

          return (
            <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label={selected.name}>
              <motion.button
                type="button"
                aria-label="Close product details"
                onClick={() => setSelected(null)}
                className="absolute inset-0 h-full w-full cursor-default"
                style={{ backgroundColor: 'var(--scrim-overlay)' }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
              <motion.aside
                className="absolute inset-x-0 bottom-0 flex max-h-[92dvh] flex-col rounded-t-[20px] border-t bg-surface shadow-elevated lg:inset-x-auto lg:inset-y-0 lg:right-0 lg:max-h-none lg:w-[520px] lg:rounded-none lg:border-l lg:border-t-0"
                style={{ borderColor: 'var(--color-border)' }}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 24 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="flex justify-center pt-3 lg:hidden" aria-hidden="true">
                  <span className="h-1 w-10 rounded-full bg-line-strong opacity-60" />
                </div>

                <div className="flex items-center justify-between border-b px-6 py-4" style={{ borderColor: 'var(--color-border)' }}>
                  <span className="eyebrow-text">{selected.category}</span>
                  <button type="button" onClick={() => setSelected(null)} className="icon-btn" aria-label="Close">
                    <X className="h-5 w-5" strokeWidth={1.35} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto">
                  {/* Zoomable Gallery */}
                  <div className="relative aspect-square w-full overflow-hidden bg-canvas-alt">
                    {imgSrc ? (
                      <button
                        type="button"
                        onClick={() => setZoomed((z) => !z)}
                        aria-label={zoomed ? 'Zoom out image' : 'Zoom in image'}
                        className="relative h-full w-full cursor-zoom-in overflow-hidden"
                      >
                        <img
                          src={imgSrc}
                          alt={selected.name}
                          className={`h-full w-full object-cover transition-transform duration-500 ease-editorial ${
                            zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
                          }`}
                        />
                        <span
                          className="absolute bottom-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm"
                          style={{ backgroundColor: 'var(--chrome-glass)', borderColor: 'var(--color-border)', color: 'var(--color-ink)' }}
                        >
                          <ZoomIn className="h-4 w-4" strokeWidth={1.35} />
                        </span>
                      </button>
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-ink-muted">
                        <ShoppingBag className="h-10 w-10" strokeWidth={1.1} />
                      </div>
                    )}
                  </div>

                  {/* Multi-image Thumbnail Strip */}
                  {gallery.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto border-b px-6 py-3 scrollbar-hide" style={{ borderColor: 'var(--color-border)' }}>
                      {gallery.map((thumb, idx) => (
                        <button
                          key={thumb + idx}
                          type="button"
                          onClick={() => {
                            setActiveImgIdx(idx);
                            setZoomed(false);
                          }}
                          className={`h-14 w-14 flex-shrink-0 overflow-hidden rounded-[2px] border transition-colors ${
                            idx === activeImgIdx ? 'border-brand' : 'border-transparent opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img src={thumb} alt={`${selected.name} ${idx + 1}`} className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h2 className="font-serif text-3xl font-medium leading-tight text-ink">{selected.name}</h2>
                        <div className="mt-2 flex items-baseline gap-2.5 tabular-nums">
                          <span className="font-serif text-2xl font-medium text-ink">
                            ₹{unitPrice.toLocaleString('en-IN')}
                          </span>
                          {hasDiscount && (
                            <span className="text-sm text-ink-muted line-through">
                              ₹{Number(selected.price).toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggle(selected)}
                        aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                        className="icon-btn border"
                        style={{
                          borderColor: 'var(--color-border)',
                          color: wishlisted ? 'var(--color-error)' : 'var(--color-ink-secondary)',
                        }}
                      >
                        <Heart className="h-4 w-4" strokeWidth={1.4} fill={wishlisted ? 'currentColor' : 'none'} />
                      </button>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                      {selected.description || 'Thoughtfully prepared and gift-wrapped for your occasion.'}
                    </p>

                    <p className="mt-3 text-xs text-ink-muted">
                      {outOfStock
                        ? 'Currently out of stock.'
                        : `In stock (${selected.stock} available)`}
                    </p>

                    {isCustom && (
                      <div className="mt-6 rounded-[4px] border bg-canvas p-4" style={{ borderColor: 'var(--color-border)' }}>
                        <p className="text-xs font-medium uppercase tracking-[0.1em] text-champagne-text">
                          Personalisation Available
                        </p>
                        <p className="mt-1.5 text-sm text-ink-secondary">
                          Add names, dates, messages, or photos before preparation.
                        </p>
                        <Link
                          to={`/personalised-gifts?product=${selected.id}`}
                          onClick={() => setSelected(null)}
                          className="btn-editorial mt-3 text-xs"
                        >
                          Personalise this piece
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.4} />
                        </Link>
                      </div>
                    )}

                    {/* Delivery Info Accordion */}
                    <div className="mt-6 border-y" style={{ borderColor: 'var(--color-border)' }}>
                      <button
                        type="button"
                        onClick={() => setDeliveryOpen((o) => !o)}
                        className="flex min-h-[52px] w-full items-center justify-between text-sm font-medium text-ink"
                      >
                        <span>Delivery &amp; Wrapping</span>
                        <ChevronDown
                          className={`h-4 w-4 text-ink-muted transition-transform duration-200 ${deliveryOpen ? 'rotate-180' : ''}`}
                          strokeWidth={1.4}
                        />
                      </button>
                      {deliveryOpen && (
                        <div className="pb-4 text-xs leading-relaxed text-ink-secondary space-y-1.5">
                          <p>Tamil Nadu dispatch: [Placeholder: 3–5 business days].</p>
                          <p>Bulk wedding return orders are scheduled around your event date.</p>
                          <p>GST invoice available upon request at checkout [Placeholder].</p>
                        </div>
                      )}
                    </div>

                    {/* Reviews placeholder */}
                    <div className="mt-5">
                      <p className="eyebrow-text mb-1.5">Client Reviews</p>
                      <p className="text-xs text-ink-muted">
                        [Placeholder — verified customer reviews will appear here.]
                      </p>
                    </div>

                    {/* Related items */}
                    {related.length > 0 && (
                      <div className="mt-6 border-t pt-5" style={{ borderColor: 'var(--color-border)' }}>
                        <p className="eyebrow-text mb-3">You may also like</p>
                        <div className="grid grid-cols-3 gap-3">
                          {related.map((item) => {
                            const rImg = item.photo || productImage(item);
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setSelected(item)}
                                className="group text-left"
                              >
                                <div className="aspect-[4/5] overflow-hidden rounded-[2px] bg-canvas-alt">
                                  {rImg && (
                                    <img
                                      src={rImg}
                                      alt={item.name}
                                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                    />
                                  )}
                                </div>
                                <p className="mt-1.5 line-clamp-1 text-xs font-medium text-ink">{item.name}</p>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Sticky Purchase Footer */}
                <div
                  className="pb-safe flex items-center gap-3 border-t bg-canvas px-6 py-4"
                  style={{ borderColor: 'var(--color-border)' }}
                >
                  <div className="inline-flex h-12 items-center rounded-[2px] border" style={{ borderColor: 'var(--color-border-strong)' }}>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="inline-flex h-11 w-10 items-center justify-center text-ink-secondary hover:text-ink"
                    >
                      <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                    <span className="min-w-[28px] text-center text-sm font-medium text-ink tabular-nums">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.min(selected.stock || 99, q + 1))}
                      aria-label="Increase quantity"
                      className="inline-flex h-11 w-10 items-center justify-center text-ink-secondary hover:text-ink"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={outOfStock || addingId === selected.id}
                    onClick={() => handleAdd(selected, qty)}
                    className="btn-primary flex-1 whitespace-nowrap"
                  >
                    {addingId === selected.id
                      ? 'Adding…'
                      : outOfStock
                      ? 'Unavailable'
                      : `Add · ₹${(unitPrice * qty).toLocaleString('en-IN')}`}
                  </button>
                </div>
              </motion.aside>
            </div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}
