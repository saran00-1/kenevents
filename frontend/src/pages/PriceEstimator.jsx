import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ArrowRight, RotateCcw, MessageCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const EVENT_PRICES = {
  Wedding: { base: 50000, perGuest: 120 },
  'Birthday Party': { base: 8000, perGuest: 80 },
  Engagement: { base: 15000, perGuest: 100 },
  Reception: { base: 20000, perGuest: 100 },
  'Baby Shower': { base: 6000, perGuest: 60 },
  'House Warming': { base: 8000, perGuest: 60 },
  'Corporate Event': { base: 25000, perGuest: 90 },
  Mehendi: { base: 5000, perGuest: 40 },
  'Haldi Ceremony': { base: 4000, perGuest: 40 },
  Anniversary: { base: 10000, perGuest: 80 },
  'Naming Ceremony': { base: 5000, perGuest: 50 },
  'DJ Party': { base: 8000, perGuest: 0 },
  'College Fest': { base: 15000, perGuest: 50 },
  'Cultural Event': { base: 12000, perGuest: 60 },
  'Product Launch': { base: 30000, perGuest: 0 },
};

const SERVICE_ADDONS = [
  { id: 'photography', label: 'Photography & Videography', price: 10000 },
  { id: 'decoration', label: 'Stage & Floral Decoration', price: 8000 },
  { id: 'catering', label: 'Premium Catering', price: 0, perGuest: 120, note: '₹120 / guest' },
  { id: 'dj', label: 'DJ & Sound System', price: 8000 },
  { id: 'makeup', label: 'Makeup & Bridal Styling', price: 4500 },
  { id: 'anchor', label: 'Event Anchoring (TA / EN)', price: 3000 },
  { id: 'chenda', label: 'Chenda Melam Ensemble', price: 5000 },
  { id: 'gifts', label: 'Curated Return Gifts', price: 0, perGuest: 150, note: '₹150 / guest' },
];

const GUEST_BRACKETS = [
  { label: 'Below 50', value: 30 },
  { label: '50 – 100', value: 75 },
  { label: '100 – 200', value: 150 },
  { label: '200 – 500', value: 350 },
  { label: '500 – 1000', value: 750 },
  { label: 'Above 1000', value: 1200 },
];

export default function PriceEstimator() {
  const { lang } = useLanguage();
  const navigate = useNavigate();

  const [eventType, setEventType] = useState('Wedding');
  const [guestBracket, setGuestBracket] = useState(GUEST_BRACKETS[2]);
  const [addons, setAddons] = useState([]);

  useEffect(() => {
    document.title = lang === 'ta' ? 'மதிப்பீட்டுக் கணிப்பான் — கென்ஸ் ஈவென்ட்ஸ்' : 'Price Estimator — Kens Events';
  }, [lang]);

  const toggleAddon = (id) => {
    setAddons((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const summary = useMemo(() => {
    const cfg = EVENT_PRICES[eventType];
    const guests = guestBracket?.value || 0;
    const rows = [{ label: `${eventType} base`, amount: cfg.base }];
    let total = cfg.base;

    if (cfg.perGuest > 0) {
      const gc = cfg.perGuest * guests;
      rows.push({ label: `Setup (${guests} guests)`, amount: gc });
      total += gc;
    }

    addons.forEach((id) => {
      const addon = SERVICE_ADDONS.find((a) => a.id === id);
      if (!addon) return;
      const cost = addon.perGuest ? addon.perGuest * guests : addon.price;
      rows.push({ label: addon.label, amount: cost });
      total += cost;
    });

    return { rows, total };
  }, [eventType, guestBracket, addons]);

  const reset = () => {
    setEventType('Wedding');
    setGuestBracket(GUEST_BRACKETS[2]);
    setAddons([]);
  };

  return (
    <div className="bg-canvas text-ink">
      <section className="border-b bg-canvas py-14 sm:py-20" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens">
          <p className="eyebrow-text mb-2.5">{lang === 'ta' ? 'மதிப்பீட்டுக் கணிப்பான்' : 'Price Estimator'}</p>
          <h1 className="font-serif text-4xl font-normal leading-tight text-ink sm:text-5xl">
            {lang === 'ta' ? 'உங்கள் விழாவிற்கான உத்தேச மதிப்பீடு' : 'Estimate your celebration'}
          </h1>
          <p className="mt-3 max-w-xl text-sm text-ink-secondary">
            Indicative starting figures — no sign-up required. Final quotes are tailored after a brief consultation.
          </p>
        </div>
      </section>

      <section className="section-kens bg-canvas pb-28 lg:pb-24">
        <div className="container-kens grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Configurator */}
          <div className="space-y-10 lg:col-span-8">
            {/* 1. Occasion */}
            <div>
              <h2 className="mb-4 font-serif text-2xl font-medium text-ink">1. Select occasion</h2>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {Object.keys(EVENT_PRICES).map((type) => {
                  const active = eventType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setEventType(type)}
                      className={`flex min-h-[60px] flex-col items-start justify-center rounded-[4px] border px-4 py-3 text-left transition-colors ${
                        active ? 'border-brand bg-brand-soft' : 'bg-surface hover:border-line-strong'
                      }`}
                      style={{ borderColor: active ? 'var(--color-brand)' : 'var(--color-border)' }}
                    >
                      <span className="text-sm font-medium text-ink">{type}</span>
                      <span className="mt-0.5 text-xs text-ink-muted tabular-nums">
                        From ₹{EVENT_PRICES[type].base.toLocaleString('en-IN')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Guests */}
            <div>
              <h2 className="mb-4 font-serif text-2xl font-medium text-ink">2. Expected guest count</h2>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {GUEST_BRACKETS.map((gb) => {
                  const active = guestBracket?.label === gb.label;
                  return (
                    <button
                      key={gb.label}
                      type="button"
                      onClick={() => setGuestBracket(gb)}
                      className={`flex min-h-[56px] flex-col items-center justify-center rounded-[4px] border px-4 py-2.5 text-center transition-colors ${
                        active ? 'border-brand bg-brand-soft' : 'bg-surface hover:border-line-strong'
                      }`}
                      style={{ borderColor: active ? 'var(--color-brand)' : 'var(--color-border)' }}
                    >
                      <span className="text-sm font-medium text-ink tabular-nums">{gb.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Services & Return Gifts */}
            <div>
              <h2 className="mb-4 font-serif text-2xl font-medium text-ink">3. Optional services &amp; gifts</h2>
              <div className="divide-y rounded-[6px] border bg-surface" style={{ borderColor: 'var(--color-border)' }}>
                {SERVICE_ADDONS.map((addon) => {
                  const active = addons.includes(addon.id);
                  const cost = addon.perGuest ? addon.perGuest * (guestBracket?.value || 0) : addon.price;
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon.id)}
                      className="flex min-h-[58px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-canvas"
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-[2px] border ${
                            active ? 'border-brand bg-brand text-brand-ink' : 'border-line-strong'
                          }`}
                        >
                          {active && <Check className="h-3.5 w-3.5" strokeWidth={2} />}
                        </span>
                        <div>
                          <span className="block text-sm font-medium text-ink">{addon.label}</span>
                          {addon.note && <span className="block text-xs text-ink-muted">{addon.note}</span>}
                        </div>
                      </div>
                      <span className="text-sm font-medium text-ink tabular-nums">
                        +₹{cost.toLocaleString('en-IN')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sticky Live Estimate Summary */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-[6px] border bg-surface p-6 sm:p-7" style={{ borderColor: 'var(--color-border)' }}>
              <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: 'var(--color-border)' }}>
                <div>
                  <p className="eyebrow-text">Indicative Quote</p>
                  <h2 className="mt-1 font-serif text-2xl font-medium text-ink">{eventType}</h2>
                </div>
                <button
                  type="button"
                  onClick={reset}
                  aria-label="Reset estimator"
                  className="icon-btn"
                >
                  <RotateCcw className="h-4 w-4" strokeWidth={1.35} />
                </button>
              </div>

              <dl className="divide-y py-2" style={{ borderColor: 'var(--color-border)' }}>
                {summary.rows.map((row) => (
                  <div key={row.label} className="flex items-baseline justify-between gap-3 py-2.5 text-sm">
                    <dt className="text-ink-secondary">{row.label}</dt>
                    <dd className="font-medium text-ink tabular-nums">₹{row.amount.toLocaleString('en-IN')}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-2 flex items-baseline justify-between border-t pt-4" style={{ borderColor: 'var(--color-border-strong)' }}>
                <span className="text-sm font-medium text-ink">Estimated total</span>
                <span className="font-serif text-3xl font-medium text-ink tabular-nums">
                  ₹{summary.total.toLocaleString('en-IN')}
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-ink-muted">
                Placeholder estimate only. Final pricing depends on venue, floral choices, and exact guest count.
              </p>

              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/book-event?type=${encodeURIComponent(eventType)}&budget=${summary.total}`)
                  }
                  className="btn-primary w-full"
                >
                  Carry into enquiry
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </button>
                <a
                  href={`https://wa.me/917092668847?text=${encodeURIComponent(`Hi Kens Events, I estimated ₹${summary.total.toLocaleString('en-IN')} for a ${eventType} (${guestBracket?.label} guests).`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary w-full"
                >
                  <MessageCircle className="h-4 w-4" strokeWidth={1.4} />
                  Discuss on WhatsApp
                </a>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
