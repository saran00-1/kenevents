import { useState, useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  Sun,
  Moon,
  LogOut,
  ArrowRight,
} from 'lucide-react';
import KensLogo from './KensLogo';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { homeServices, searchPages, searchTools, getServiceHref } from '../config/services';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { count, openDrawer } = useCart();
  const { isLoggedIn, isAdmin, logout } = useAuth();
  const { count: wcount } = useWishlist();
  const { isDark, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLanguage();

  const navLinks = useMemo(
    () => [
      { label: t('nav.gifts'), href: '/shop' },
      { label: lang === 'ta' ? 'தனிப்பயன் பரிசு' : 'Personalised Gifts', href: '/personalised-gifts' },
      { label: lang === 'ta' ? 'பரிசு அட்டைகள்' : 'Digital Gift Cards', href: '/gift-cards' },
      { label: lang === 'ta' ? 'குழு பரிசு' : 'Gift Together', href: '/gift-together' },
      { label: t('nav.events'), href: '/events' },
    ],
    [t, lang]
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!menuOpen && !searchOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen, searchOpen]);

  const isActive = (href) => {
    const base = href.split('#')[0];
    if (href.includes('#')) return location.pathname === base && location.hash === `#${href.split('#')[1]}`;
    if (base === '/events') return (location.pathname === '/events' || location.pathname === '/services') && !location.hash;
    return base === '/' ? location.pathname === '/' : location.pathname.startsWith(base);
  };

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        pages: searchPages.slice(0, 5),
        tools: searchTools,
        services: homeServices.slice(0, 4),
      };
    }
    return {
      pages: searchPages.filter(
        (p) => p.title.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q)
      ),
      tools: searchTools.filter(
        (p) => p.title.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q)
      ),
      services: homeServices.filter(
        (s) => s.title.toLowerCase().includes(q) || s.cat.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q)
      ),
    };
  }, [query]);

  const hasResults =
    searchResults.pages.length > 0 ||
    searchResults.tools.length > 0 ||
    searchResults.services.length > 0;

  return (
    <>
      <header
        className={`pt-safe sticky top-0 z-50 w-full transition-colors duration-200 ${
          scrolled ? 'chrome-frosted border-b' : 'bg-canvas border-b border-transparent'
        }`}
        style={{ borderColor: scrolled ? 'var(--color-border)' : 'var(--color-border)' }}
      >
        <div className="container-kens-wide">
          <div className="flex h-[60px] items-center justify-between gap-4 lg:h-[72px]">
            {/* Brand Logo */}
            <Link to="/" className="flex min-h-[44px] items-center flex-shrink-0" aria-label="Kens Events home">
              <KensLogo />
            </Link>

            {/* Desktop Primary Navigation (5 quiet links) */}
            <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
              {navLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    to={link.href}
                    className={`relative inline-flex min-h-[44px] items-center text-[13px] font-medium tracking-[0.04em] transition-colors ${
                      active ? 'text-brand' : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {link.label}
                    {active && (
                      <span
                        className="absolute inset-x-0 bottom-2.5 h-[1px]"
                        style={{ backgroundColor: 'var(--color-brand)' }}
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Utility Actions */}
            <div className="flex items-center gap-1 sm:gap-1.5">
              {/* EN / தமிழ் toggle */}
              <button
                type="button"
                onClick={toggleLang}
                aria-label={lang === 'en' ? 'Switch language to Tamil' : 'Switch language to English'}
                className="inline-flex h-11 min-w-[44px] items-center justify-center rounded-full px-2.5 text-xs font-medium tracking-[0.04em] text-ink-secondary transition-colors hover:bg-canvas-alt hover:text-ink"
              >
                {lang === 'en' ? 'தமிழ்' : 'EN'}
              </button>

              {/* Light / Dark toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? t('theme.toLight') : t('theme.toDark')}
                className="icon-btn"
              >
                {isDark ? (
                  <Sun className="h-[18px] w-[18px]" strokeWidth={1.35} />
                ) : (
                  <Moon className="h-[18px] w-[18px]" strokeWidth={1.35} />
                )}
              </button>

              {/* Search */}
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label={t('nav.search')}
                className="icon-btn hidden sm:inline-flex"
              >
                <Search className="h-[18px] w-[18px]" strokeWidth={1.35} />
              </button>

              {/* Desktop Wishlist */}
              <Link
                to="/wishlist"
                aria-label={t('nav.wishlist')}
                className="icon-btn relative hidden lg:inline-flex"
              >
                <Heart className="h-[18px] w-[18px]" strokeWidth={1.35} />
                {wcount > 0 && (
                  <span
                    className="absolute right-2 top-2 h-2 w-2 rounded-full"
                    style={{ backgroundColor: 'var(--color-gold-line)' }}
                    aria-hidden="true"
                  />
                )}
              </Link>

              {/* Desktop Cart Drawer Trigger */}
              <button
                type="button"
                onClick={openDrawer}
                aria-label={t('nav.cart')}
                className="icon-btn relative hidden lg:inline-flex"
              >
                <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.35} />
                {count > 0 && (
                  <span
                    className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-semibold tabular-nums"
                    style={{ backgroundColor: 'var(--color-brand)', color: 'var(--color-brand-ink)' }}
                  >
                    {count}
                  </span>
                )}
              </button>

              {/* Desktop Account */}
              {isLoggedIn ? (
                <div className="ml-1 hidden items-center gap-1 lg:flex">
                  <Link
                    to={isAdmin ? '/admin' : '/customer-dashboard'}
                    className="inline-flex h-11 items-center gap-2 rounded-[2px] border px-4 text-xs font-medium tracking-[0.04em] text-ink transition-colors hover:border-ink"
                    style={{ borderColor: 'var(--color-border-strong)' }}
                  >
                    <User className="h-3.5 w-3.5" strokeWidth={1.35} />
                    <span>{isAdmin ? t('nav.admin') : t('nav.account')}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      navigate('/login', { replace: true });
                    }}
                    aria-label={t('nav.logout')}
                    className="icon-btn"
                  >
                    <LogOut className="h-4 w-4" strokeWidth={1.35} />
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="ml-1 hidden h-11 items-center gap-2 px-3 text-[13px] font-medium text-ink-secondary transition-colors hover:text-ink lg:inline-flex"
                >
                  <User className="h-4 w-4" strokeWidth={1.35} />
                  <span>{t('nav.signIn')}</span>
                </Link>
              )}

              {/* Mobile Menu Trigger */}
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label={t('nav.menu')}
                className="icon-btn lg:hidden"
              >
                <Menu className="h-5 w-5" strokeWidth={1.35} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label={t('nav.menu')}>
            <motion.button
              type="button"
              aria-label={t('actions.close')}
              onClick={() => setMenuOpen(false)}
              className="absolute inset-0 h-full w-full cursor-default"
              style={{ backgroundColor: 'var(--scrim-overlay)' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            />
            <motion.aside
              className="pt-safe pb-safe absolute inset-y-0 right-0 flex w-[85vw] max-w-[360px] flex-col border-l bg-surface shadow-elevated"
              style={{ borderColor: 'var(--color-border)' }}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex h-[60px] items-center justify-between border-b px-5" style={{ borderColor: 'var(--color-border)' }}>
                <KensLogo />
                <button type="button" onClick={() => setMenuOpen(false)} className="icon-btn" aria-label={t('actions.close')}>
                  <X className="h-5 w-5" strokeWidth={1.35} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-6">
                {/* Search shortcut inside mobile drawer */}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setSearchOpen(true);
                  }}
                  className="mb-6 flex min-h-[48px] w-full items-center gap-3 rounded-[2px] border px-4 text-left text-sm text-ink-muted"
                  style={{ borderColor: 'var(--color-border-strong)' }}
                >
                  <Search className="h-4 w-4" strokeWidth={1.35} />
                  <span>{t('search.placeholder')}</span>
                </button>

                <div className="space-y-1">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      to={link.href}
                      onClick={() => setMenuOpen(false)}
                      className={`flex min-h-[48px] items-center justify-between border-b font-serif text-2xl font-normal transition-colors ${
                        isActive(link.href) ? 'text-brand' : 'text-ink'
                      }`}
                      style={{ borderColor: 'var(--color-border)' }}
                    >
                      <span>{link.label}</span>
                      <ArrowRight className="h-4 w-4 text-ink-muted" strokeWidth={1.25} />
                    </Link>
                  ))}
                </div>

                <div className="mt-8">
                  <p className="eyebrow-text mb-3">{t('nav.tools') !== 'nav.tools' ? t('nav.tools') : t('search.tools')}</p>
                  <div className="grid grid-cols-1 gap-1">
                    {[
                      { label: t('nav.availability'), href: '/availability' },
                      { label: t('nav.estimator'), href: '/estimate' },
                      { label: t('nav.customGifts'), href: '/custom-gifts' },
                      { label: t('nav.trackOrder'), href: '/track' },
                      { label: t('nav.wishlist'), href: '/wishlist' },
                      { label: t('nav.blog'), href: '/blog' },
                      { label: t('nav.contact'), href: '/contact' },
                    ].map((item) => (
                      <Link
                        key={item.href}
                        to={item.href}
                        onClick={() => setMenuOpen(false)}
                        className="flex min-h-[44px] items-center text-sm text-ink-secondary hover:text-ink"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              <div className="border-t p-5" style={{ borderColor: 'var(--color-border)' }}>
                <Link
                  to="/book-event"
                  onClick={() => setMenuOpen(false)}
                  className="btn-primary mb-3 w-full"
                >
                  {t('actions.planEvent')}
                </Link>
                {isLoggedIn && (
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMenuOpen(false);
                      navigate('/login', { replace: true });
                    }}
                    className="btn-secondary w-full"
                  >
                    <LogOut className="h-4 w-4" strokeWidth={1.35} />
                    {t('nav.logout')}
                  </button>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Global Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <div className="fixed inset-0 z-[75] flex items-start justify-center p-4 pt-16 sm:pt-24" role="dialog" aria-modal="true" aria-label={t('nav.search')}>
            <motion.button
              type="button"
              aria-label={t('actions.close')}
              onClick={() => setSearchOpen(false)}
              className="absolute inset-0 h-full w-full cursor-default"
              style={{ backgroundColor: 'var(--scrim-overlay)' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.div
              className="relative z-10 w-full max-w-[640px] overflow-hidden rounded-[8px] border bg-surface-elevated shadow-elevated"
              style={{ borderColor: 'var(--color-border)' }}
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center gap-3 border-b px-5" style={{ borderColor: 'var(--color-border)' }}>
                <Search className="h-4 w-4 flex-shrink-0 text-ink-muted" strokeWidth={1.35} />
                <input
                  type="search"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('search.placeholder')}
                  className="h-14 w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
                />
                <button type="button" onClick={() => setSearchOpen(false)} className="icon-btn" aria-label={t('actions.close')}>
                  <X className="h-4 w-4" strokeWidth={1.35} />
                </button>
              </div>

              <div className="max-h-[60dvh] overflow-y-auto p-5">
                {!hasResults ? (
                  <p className="py-10 text-center text-sm text-ink-muted">{t('search.empty')}</p>
                ) : (
                  <div className="space-y-6">
                    {searchResults.services.length > 0 && (
                      <div>
                        <p className="eyebrow-text mb-2.5">{t('search.services')}</p>
                        <div className="grid gap-1">
                          {searchResults.services.map((s) => (
                            <Link
                              key={s.title}
                              to={getServiceHref(s)}
                              onClick={() => setSearchOpen(false)}
                              className="flex min-h-[44px] items-center justify-between rounded-[4px] px-3 py-2 text-sm text-ink transition-colors hover:bg-canvas-alt"
                            >
                              <span>{s.title}</span>
                              <span className="text-xs text-ink-muted tabular-nums">{s.price}</span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    {searchResults.tools.length > 0 && (
                      <div>
                        <p className="eyebrow-text mb-2.5">{t('search.tools')}</p>
                        <div className="grid gap-1 sm:grid-cols-2">
                          {searchResults.tools.map((tool) => (
                            <Link
                              key={tool.id}
                              to={tool.href}
                              onClick={() => setSearchOpen(false)}
                              className="flex min-h-[44px] flex-col justify-center rounded-[4px] px-3 py-2 transition-colors hover:bg-canvas-alt"
                            >
                              <span className="text-sm font-medium text-ink">{tool.title}</span>
                              <span className="text-xs text-ink-muted">{tool.subtitle}</span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    {searchResults.pages.length > 0 && (
                      <div>
                        <p className="eyebrow-text mb-2.5">{t('search.pages')}</p>
                        <div className="flex flex-wrap gap-2">
                          {searchResults.pages.map((p) => (
                            <Link
                              key={p.id}
                              to={p.href}
                              onClick={() => setSearchOpen(false)}
                              className="inline-flex min-h-[40px] items-center rounded-full border px-4 text-xs font-medium text-ink-secondary transition-colors hover:border-ink hover:text-ink"
                              style={{ borderColor: 'var(--color-border)' }}
                            >
                              {p.title}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
