import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { productImage } from '../utils/productImages';

export default function CartDrawer() {
  const { items, total, count, isDrawerOpen, closeDrawer, removeFromCart } = useCart();
  const { t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeDrawer();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [isDrawerOpen, closeDrawer]);

  const go = (path) => {
    closeDrawer();
    navigate(path);
  };

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label={t('cart.title')}>
          {/* Backdrop */}
          <motion.button
            type="button"
            aria-label={t('actions.close')}
            onClick={closeDrawer}
            className="absolute inset-0 h-full w-full cursor-default"
            style={{ backgroundColor: 'var(--scrim-overlay)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
          />

          {/* Panel: bottom sheet on mobile, right drawer on desktop */}
          <motion.aside
            className="absolute inset-x-0 bottom-0 flex max-h-[86dvh] flex-col rounded-t-[20px] border-t bg-surface shadow-elevated lg:inset-x-auto lg:inset-y-0 lg:right-0 lg:max-h-none lg:w-[420px] lg:rounded-none lg:border-l lg:border-t-0"
            style={{ borderColor: 'var(--color-border)' }}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Mobile drag handle */}
            <div className="flex justify-center pt-3 lg:hidden" aria-hidden="true">
              <span className="h-1 w-10 rounded-full bg-line-strong opacity-60" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between border-b px-6 py-4" style={{ borderColor: 'var(--color-border)' }}>
              <div className="flex items-baseline gap-2.5">
                <h2 className="font-serif text-2xl font-medium text-ink">{t('cart.title')}</h2>
                <span className="text-xs text-ink-muted tabular-nums">
                  {count} {count === 1 ? t('cart.itemLabel') : t('cart.itemsLabel')}
                </span>
              </div>
              <button type="button" onClick={closeDrawer} className="icon-btn" aria-label={t('actions.close')}>
                <X className="h-5 w-5" strokeWidth={1.35} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-14 text-center">
                  <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-line bg-canvas-alt text-ink-muted">
                    <ShoppingBag className="h-6 w-6" strokeWidth={1.25} />
                  </div>
                  <h3 className="mb-2 font-serif text-xl font-medium text-ink">{t('cart.emptyTitle')}</h3>
                  <p className="mb-7 max-w-[260px] text-sm text-ink-secondary">{t('cart.emptyDesc')}</p>
                  <button type="button" onClick={() => go('/shop')} className="btn-primary">
                    {t('actions.continueBrowsing')}
                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
              ) : (
                <ul className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                  {items.map((item) => {
                    const img = item.photo || productImage(item);
                    const unitPrice = Number(item.sale_price || item.price || 0);
                    return (
                      <li key={item.id} className="flex gap-4 py-4 first:pt-0">
                        <div className="h-24 w-20 flex-shrink-0 overflow-hidden rounded-[2px] bg-canvas-alt">
                          {img ? (
                            <img src={img} alt={item.name || 'Gift'} className="h-full w-full object-cover" loading="lazy" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-ink-muted">
                              <ShoppingBag className="h-5 w-5" strokeWidth={1.25} />
                            </div>
                          )}
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <p className="truncate font-serif text-lg font-medium leading-snug text-ink">
                                {item.name}
                              </p>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.id)}
                                className="inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-status-error-bg hover:text-status-error"
                                aria-label={`${t('actions.remove')} ${item.name}`}
                              >
                                <Trash2 className="h-4 w-4" strokeWidth={1.35} />
                              </button>
                            </div>
                            <p className="mt-1 text-xs text-ink-muted tabular-nums">
                              Qty: {item.quantity}
                            </p>
                          </div>
                          <p className="text-sm font-medium text-ink tabular-nums">
                            ₹{(unitPrice * Number(item.quantity || 1)).toLocaleString('en-IN')}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div
                className="border-t bg-canvas px-6 pt-5 pb-safe"
                style={{ borderColor: 'var(--color-border)' }}
              >
                <div className="mb-1.5 flex items-baseline justify-between">
                  <span className="text-sm text-ink-secondary">{t('cart.subtotal')}</span>
                  <span className="font-serif text-2xl font-medium text-ink tabular-nums">
                    ₹{Number(total || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="mb-5 text-xs text-ink-muted">{t('cart.taxNote')}</p>
                <div className="flex flex-col gap-2.5 pb-5">
                  <button type="button" onClick={() => go('/checkout')} className="btn-primary w-full">
                    {t('actions.checkout')}
                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                  <Link
                    to="/cart"
                    onClick={closeDrawer}
                    className="btn-secondary w-full text-center"
                  >
                    {t('actions.viewBag')}
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
