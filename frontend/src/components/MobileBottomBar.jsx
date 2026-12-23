import { Link, useLocation } from 'react-router-dom';
import { Home, Gift, Calendar, ShoppingBag, User } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function MobileBottomBar() {
  const location = useLocation();
  const { count, openDrawer } = useCart();
  const { isLoggedIn, isAdmin } = useAuth();
  const { t } = useLanguage();

  const path = location.pathname;
  const isActive = (target) => (target === '/' ? path === '/' : path.startsWith(target));

  const accountHref = isLoggedIn ? (isAdmin ? '/admin' : '/customer-dashboard') : '/login';

  return (
    <nav
      aria-label="Mobile navigation"
      className="chrome-frosted pb-safe fixed inset-x-0 bottom-0 z-40 border-t lg:hidden"
      style={{ borderColor: 'var(--color-border)' }}
    >
      <div className="grid h-[60px] grid-cols-5 items-center">
        <Link
          to="/"
          className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
            isActive('/') ? 'text-brand' : 'text-ink-muted'
          }`}
        >
          <Home className="h-[20px] w-[20px]" strokeWidth={isActive('/') ? 1.8 : 1.35} />
          <span className="truncate">{t('nav.home')}</span>
        </Link>

        <Link
          to="/shop"
          className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
            isActive('/shop') || isActive('/custom-gifts') ? 'text-brand' : 'text-ink-muted'
          }`}
        >
          <Gift className="h-[20px] w-[20px]" strokeWidth={isActive('/shop') ? 1.8 : 1.35} />
          <span className="truncate">{t('nav.gifts')}</span>
        </Link>

        <Link
          to="/events"
          className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
            isActive('/events') || isActive('/services') || isActive('/book')
              ? 'text-brand'
              : 'text-ink-muted'
          }`}
        >
          <Calendar className="h-[20px] w-[20px]" strokeWidth={isActive('/events') || isActive('/services') ? 1.8 : 1.35} />
          <span className="truncate">{t('nav.events')}</span>
        </Link>

        <button
          type="button"
          onClick={openDrawer}
          aria-label={t('nav.cart')}
          className={`relative flex h-full min-h-[44px] flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
            isActive('/cart') ? 'text-brand' : 'text-ink-muted'
          }`}
        >
          <span className="relative">
            <ShoppingBag className="h-[20px] w-[20px]" strokeWidth={1.35} />
            {count > 0 && (
              <span
                className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9px] font-semibold tabular-nums"
                style={{ backgroundColor: 'var(--color-brand)', color: 'var(--color-brand-ink)' }}
              >
                {count}
              </span>
            )}
          </span>
          <span className="truncate">{t('nav.cart')}</span>
        </button>

        <Link
          to={accountHref}
          className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
            isActive('/customer-dashboard') || isActive('/login') || isActive('/admin')
              ? 'text-brand'
              : 'text-ink-muted'
          }`}
        >
          <User className="h-[20px] w-[20px]" strokeWidth={isActive('/customer-dashboard') || isActive('/login') ? 1.8 : 1.35} />
          <span className="truncate">{isLoggedIn ? t('nav.account') : t('nav.signIn')}</span>
        </Link>
      </div>
    </nav>
  );
}
