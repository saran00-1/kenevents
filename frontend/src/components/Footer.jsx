import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Check, ArrowRight } from 'lucide-react';
import KensLogo from './KensLogo';
import { useLanguage } from '../context/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    window.open(
      `https://wa.me/917092668847?text=${encodeURIComponent(`Hi Kens Events, please add ${email.trim()} to your updates.`)}`,
      '_blank',
      'noopener,noreferrer'
    );
    setDone(true);
    setEmail('');
  };

  return (
    <footer className="mb-mobile-nav border-t bg-canvas-alt" style={{ borderColor: 'var(--color-border)' }}>
      {/* Quiet newsletter strip */}
      <div className="border-b" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens flex flex-col gap-6 py-12 md:flex-row md:items-center md:justify-between">
          <div className="max-w-md">
            <h3 className="font-serif text-2xl font-medium text-ink">{t('footer.newsletterTitle')}</h3>
            <p className="mt-1 text-sm text-ink-secondary">{t('footer.newsletterDesc')}</p>
          </div>
          {done ? (
            <div className="inline-flex items-center gap-2 text-sm font-medium text-status-success">
              <Check className="h-4 w-4" strokeWidth={1.6} />
              <span>{t('footer.newsletterDone')}</span>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex w-full max-w-md flex-col gap-2.5 sm:flex-row">
              <label htmlFor="footer-email" className="sr-only">
                {t('footer.newsletterPlaceholder')}
              </label>
              <input
                id="footer-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('footer.newsletterPlaceholder')}
                className="kens-input flex-1"
              />
              <button type="submit" className="btn-primary whitespace-nowrap">
                {t('footer.newsletterCta')}
                <ArrowRight className="h-4 w-4" strokeWidth={1.4} />
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Main 4-column editorial grid */}
      <div className="container-kens grid grid-cols-1 gap-12 py-16 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Link to="/" className="inline-flex items-center">
            <KensLogo />
          </Link>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-ink-secondary">
            {t('footer.blurb')}
          </p>
          <p className="mt-5 text-xs text-ink-muted">
            Serving Salem · Edappadi · Namakkal · Erode · Coimbatore
          </p>
        </div>

        <div className="lg:col-span-2">
          <p className="eyebrow-text mb-4">{t('footer.explore')}</p>
          <ul className="space-y-1">
            {[
              { label: t('nav.home'), href: '/' },
              { label: t('nav.events'), href: '/events' },
              { label: t('nav.gifts'), href: '/shop' },
              { label: t('nav.gallery'), href: '/gallery' },
              { label: t('nav.about'), href: '/about' },
              { label: t('nav.blog'), href: '/blog' },
            ].map((item) => (
              <li key={item.href}>
                <Link to={item.href} className="inline-flex min-h-[36px] items-center text-sm text-ink-secondary transition-colors hover:text-ink">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <p className="eyebrow-text mb-4">{t('footer.planning')}</p>
          <ul className="space-y-1">
            {[
              { label: t('actions.planEvent'), href: '/book-event' },
              { label: t('nav.estimator'), href: '/estimate' },
              { label: t('nav.availability'), href: '/availability' },
              { label: t('nav.customGifts'), href: '/custom-gifts' },
              { label: t('nav.trackOrder'), href: '/track' },
              { label: t('nav.wishlist'), href: '/wishlist' },
            ].map((item) => (
              <li key={item.href}>
                <Link to={item.href} className="inline-flex min-h-[36px] items-center text-sm text-ink-secondary transition-colors hover:text-ink">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <p className="eyebrow-text mb-4">{t('footer.contactTitle')}</p>
          <ul className="space-y-3 text-sm text-ink-secondary">
            <li>
              <a href="tel:+917092668847" className="inline-flex min-h-[36px] items-center gap-2.5 transition-colors hover:text-ink tabular-nums">
                <Phone className="h-4 w-4 flex-shrink-0 text-ink-muted" strokeWidth={1.35} />
                <span>+91 70926 68847</span>
              </a>
            </li>
            <li>
              <a href="mailto:kavinku1122@gmail.com" className="inline-flex min-h-[36px] items-center gap-2.5 transition-colors hover:text-ink break-all">
                <Mail className="h-4 w-4 flex-shrink-0 text-ink-muted" strokeWidth={1.35} />
                <span>kavinku1122@gmail.com</span>
              </a>
            </li>
            <li className="flex items-start gap-2.5 pt-1">
              <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-ink-muted" strokeWidth={1.35} />
              <span>Edappadi, Tamil Nadu – 637101</span>
            </li>
          </ul>
          <div className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
            <Link to="/privacy" className="hover:text-ink">Privacy</Link>
            <Link to="/terms" className="hover:text-ink">Terms</Link>
            <Link to="/refund" className="hover:text-ink">Refunds</Link>
            <Link to="/retailer-login" className="hover:text-ink">Partner</Link>
            <Link to="/admin-login" className="hover:text-ink">Admin</Link>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens flex flex-col gap-2 py-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {t('footer.rights')}</p>
          <p>{t('footer.paymentsNote')}</p>
        </div>
      </div>
    </footer>
  );
}
