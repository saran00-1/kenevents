import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Check, ArrowLeft, ArrowRight, Gift, Copy, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  productImage,
  returnGiftsImg,
  hamperImg,
  chocolateImg,
  photoFrameImg,
} from '../utils/productImages';

const BACKEND = import.meta.env.VITE_API_URL || '';
const DRAFT_KEY = 'kens_booking_draft_v1';

const EVENT_TYPES = [
  'Wedding', 'Birthday Party', 'Baby Shower', 'Engagement', 'Reception',
  'House Warming', 'Corporate Event', 'DJ Party', 'Music Concert',
  'Mehendi Ceremony', 'Haldi Ceremony', 'Anniversary', 'College Fest',
  'Cultural Event', 'Naming Ceremony', 'Religious Function', 'Product Launch', 'Other',
];

const GUEST_COUNTS = ['Below 50', '50 – 100', '100 – 200', '200 – 500', '500 – 1000', 'Above 1000'];

const FALLBACK_SERVICES = [
  { id: 1, title: 'Wedding Planning & Decoration', category: 'Wedding', price: 50000, price_unit: 'per event', photo: null },
  { id: 2, title: 'Birthday Party Setup', category: 'Birthday', price: 8000, price_unit: 'per event', photo: null },
  { id: 3, title: 'DJ & Sound System', category: 'DJ & Sound', price: 8000, price_unit: 'per event', photo: null },
  { id: 4, title: 'Photography & Videography', category: 'Photography', price: 12000, price_unit: 'per event', photo: null },
  { id: 5, title: 'Premium Catering', category: 'Catering', price: 120, price_unit: 'per plate', photo: null },
  { id: 6, title: 'Stage & Floral Decoration', category: 'Decoration', price: 15000, price_unit: 'per event', photo: null },
  { id: 7, title: 'Makeup & Bridal Styling', category: 'Makeup', price: 4500, price_unit: 'per session', photo: null },
  { id: 8, title: 'Event Anchoring', category: 'Entertainment', price: 3000, price_unit: 'per event', photo: null },
  { id: 9, title: 'Chenda Melam', category: 'Traditional', price: 5000, price_unit: 'per event', photo: null },
];

const FALLBACK_GIFTS = [
  { id: 8, name: 'Wedding Return Gift Set', price: 399, category: 'Wedding Gifts', photo: returnGiftsImg },
  { id: 5, name: 'Photo Gift Hamper', price: 1999, category: 'Hampers', photo: hamperImg },
  { id: 7, name: 'Chocolate Gift Box', price: 599, category: 'Food Gifts', photo: chocolateImg },
  { id: 1, name: 'Customized Photo Frame', price: 599, category: 'Photo Frames', photo: photoFrameImg },
];

const STEPS = [
  { id: 1, label: 'Event' },
  { id: 2, label: 'Date & Venue' },
  { id: 3, label: 'Gift Add-ons' },
  { id: 4, label: 'Review' },
];

export default function BookEvent() {
  const { isLoggedIn } = useAuth();
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [step, setStep] = useState(1);
  const [services, setServices] = useState([]);
  const [gifts, setGifts] = useState([]);
  const [selectedGiftIds, setSelectedGiftIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [bookingCode, setBookingCode] = useState('');
  const [copied, setCopied] = useState(false);

  const [form, setForm] = useState(() => {
    let saved = null;
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch { /* silent */ }

    const pkg = searchParams.get('package');
    const urlNotes = pkg ? `Interested in ${pkg} package tier.` : '';

    return {
      service_id: searchParams.get('service') || saved?.service_id || '',
      event_type: searchParams.get('type') || saved?.event_type || '',
      event_date: searchParams.get('date') || saved?.event_date || '',
      event_time: saved?.event_time || '',
      venue: saved?.venue || '',
      city: searchParams.get('city') || saved?.city || 'Edappadi',
      guest_count: saved?.guest_count || '',
      special_notes: saved?.special_notes || urlNotes,
      total_amount: searchParams.get('budget') || saved?.total_amount || '',
    };
  });

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    document.title = lang === 'ta' ? 'விழா முன்பதிவு — கென்ஸ் ஈவென்ட்ஸ்' : 'Plan an Event — Kens Events';
  }, [lang]);

  useEffect(() => {
    try {
      if (!submitted) {
        sessionStorage.setItem(DRAFT_KEY, JSON.stringify(form));
      }
    } catch { /* silent */ }
  }, [form, submitted]);

  useEffect(() => {
    api
      .get('/services')
      .then(({ data }) => setServices(data.data?.length ? data.data : FALLBACK_SERVICES))
      .catch(() => setServices(FALLBACK_SERVICES));

    api
      .get('/products')
      .then(({ data }) => {
        const list = (data.data || []).slice(0, 6);
        setGifts(list.length ? list : FALLBACK_GIFTS);
      })
      .catch(() => setGifts(FALLBACK_GIFTS));
  }, []);

  const selectedService = useMemo(
    () => services.find((s) => String(s.id) === String(form.service_id)),
    [services, form.service_id]
  );

  const selectedGifts = useMemo(
    () => gifts.filter((g) => selectedGiftIds.includes(g.id)),
    [gifts, selectedGiftIds]
  );

  const toggleGift = (id) => {
    setSelectedGiftIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async () => {
    if (!isLoggedIn) {
      toast('Please sign in to submit your enquiry — your entries are saved.');
      navigate('/login', { state: { from: '/book-event' } });
      return;
    }
    if (!form.service_id || !form.event_type || !form.event_date) {
      toast.error('Please select a service, event type, and preferred date.');
      return;
    }

    const giftNote =
      selectedGifts.length > 0
        ? `\nOptional gift add-on interest: ${selectedGifts.map((g) => g.name).join(', ')}`
        : '';

    setLoading(true);
    try {
      const { data } = await api.post('/bookings', {
        ...form,
        special_notes: `${form.special_notes || ''}${giftNote}`.trim(),
        total_amount: form.total_amount || selectedService?.price || 0,
      });
      setBookingCode(data.data.booking_code);
      setSubmitted(true);
      try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* silent */ }
      toast.success('Enquiry received');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit enquiry. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(bookingCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* silent */ }
  };

  if (submitted) {
    return (
      <div className="section-kens bg-canvas">
        <div className="container-kens-narrow">
          <div
            className="rounded-[6px] border bg-surface p-8 text-center sm:p-12"
            style={{ borderColor: 'var(--color-border)' }}
          >
            <div
              className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--color-brand-soft)', color: 'var(--color-brand)' }}
            >
              <Check className="h-6 w-6" strokeWidth={1.6} />
            </div>
            <p className="eyebrow-text mb-2">Enquiry Received</p>
            <h1 className="font-serif text-3xl font-medium text-ink sm:text-4xl">
              Thank you for sharing your celebration
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-secondary">
              Our coordinator will review your details and reach out within [Placeholder: 24 hours] with tailored options.
            </p>

            <div className="mx-auto mt-7 inline-flex items-center gap-3 rounded-[4px] border bg-canvas px-5 py-3" style={{ borderColor: 'var(--color-border)' }}>
              <span className="text-xs uppercase tracking-[0.12em] text-ink-muted">Reference</span>
              <span className="font-sans text-base font-medium text-ink tabular-nums">{bookingCode}</span>
              <button
                type="button"
                onClick={copyCode}
                aria-label="Copy reference code"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-muted hover:bg-canvas-alt hover:text-ink"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-brand" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>

            <div className="mx-auto mt-8 max-w-sm border-t pt-6 text-left" style={{ borderColor: 'var(--color-border)' }}>
              <p className="eyebrow-text mb-3">What happens next</p>
              <ol className="space-y-2.5 text-sm text-ink-secondary">
                <li>1. Consultation call to refine styling &amp; venue details</li>
                <li>2. Transparent final quote with optional return-gift pricing</li>
                <li>3. Date reservation confirmed upon agreement</li>
              </ol>
            </div>

            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <a
                href={`https://wa.me/917092668847?text=${encodeURIComponent(`Hi Kens Events, my enquiry reference is ${bookingCode}.`)}`}
                target="_blank"
                rel="noreferrer"
                className="btn-primary"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
                Share on WhatsApp
              </a>
              <button type="button" onClick={() => navigate('/customer-dashboard')} className="btn-secondary">
                View my bookings
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-canvas text-ink">
      {/* Header */}
      <section className="border-b bg-canvas py-12 sm:py-16" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens-narrow text-center">
          <p className="eyebrow-text mb-2.5">Plan an Event</p>
          <h1 className="font-serif text-4xl font-normal leading-tight text-ink sm:text-5xl">
            Begin your celebration enquiry
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-ink-secondary">
            Your entries are preserved as you move between steps.
          </p>
        </div>
      </section>

      <div className="container-kens-narrow py-10 pb-24 sm:py-14">
        {/* Hairline Stepper */}
        <ol className="mb-10 grid grid-cols-4 gap-2 sm:gap-4" aria-label="Booking progress">
          {STEPS.map((s) => {
            const active = step === s.id;
            const done = step > s.id;
            return (
              <li key={s.id} className="flex flex-col gap-2">
                <span
                  className="h-[2px] w-full transition-colors duration-200"
                  style={{
                    backgroundColor: active || done ? 'var(--color-brand)' : 'var(--color-border)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (s.id < step) setStep(s.id);
                  }}
                  disabled={s.id > step}
                  className={`flex items-center gap-1.5 text-left text-[11px] font-medium sm:text-xs ${
                    active ? 'text-brand' : done ? 'text-ink' : 'text-ink-muted cursor-default'
                  }`}
                >
                  <span className="tabular-nums">0{s.id}</span>
                  <span className="truncate">{s.label}</span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="rounded-[6px] border bg-surface p-6 sm:p-9" style={{ borderColor: 'var(--color-border)' }}>
          {/* Step 1: Event & Service */}
          {step === 1 && (
            <div>
              <h2 className="font-serif text-2xl font-medium text-ink">Select a core service</h2>
              <p className="mt-1 text-sm text-ink-secondary">Choose the primary focus of your occasion.</p>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {services.map((s) => {
                  const active = String(form.service_id) === String(s.id);
                  const imgSrc = s.photo ? BACKEND + s.photo : null;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => set('service_id', s.id)}
                      className={`flex min-h-[76px] items-center gap-4 rounded-[4px] border p-4 text-left transition-colors ${
                        active ? 'border-brand bg-brand-soft' : 'bg-canvas hover:border-line-strong'
                      }`}
                      style={{ borderColor: active ? 'var(--color-brand)' : 'var(--color-border)' }}
                    >
                      <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-[2px] bg-canvas-alt">
                        {imgSrc ? (
                          <img src={imgSrc} alt={s.title} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs font-medium text-ink-muted">
                            {s.category?.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink">{s.title}</p>
                        <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
                          From ₹{Number(s.price).toLocaleString('en-IN')} {s.price_unit}
                        </p>
                      </div>
                      {active && <Check className="h-4 w-4 flex-shrink-0 text-brand" strokeWidth={1.8} />}
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (!form.service_id) {
                      toast.error('Please select a service to continue.');
                      return;
                    }
                    setStep(2);
                  }}
                  className="btn-primary w-full sm:w-auto"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Date, Venue & Guests */}
          {step === 2 && (
            <div>
              <h2 className="font-serif text-2xl font-medium text-ink">Date, venue &amp; guest count</h2>
              <p className="mt-1 text-sm text-ink-secondary">
                Share what you know today — venue and timing can be finalised later.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="bk-type" className="mb-1.5 block text-xs font-medium text-ink">
                    Event type *
                  </label>
                  <select
                    id="bk-type"
                    required
                    value={form.event_type}
                    onChange={(e) => set('event_type', e.target.value)}
                    className="kens-input cursor-pointer"
                  >
                    <option value="">Select occasion</option>
                    {EVENT_TYPES.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="bk-date" className="mb-1.5 block text-xs font-medium text-ink">
                    Preferred date *
                  </label>
                  <input
                    id="bk-date"
                    type="date"
                    required
                    value={form.event_date}
                    onChange={(e) => set('event_date', e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="kens-input"
                  />
                </div>

                <div>
                  <label htmlFor="bk-time" className="mb-1.5 block text-xs font-medium text-ink">
                    Event time
                  </label>
                  <input
                    id="bk-time"
                    type="time"
                    value={form.event_time}
                    onChange={(e) => set('event_time', e.target.value)}
                    className="kens-input"
                  />
                </div>

                <div>
                  <label htmlFor="bk-guests" className="mb-1.5 block text-xs font-medium text-ink">
                    Expected guests
                  </label>
                  <select
                    id="bk-guests"
                    value={form.guest_count}
                    onChange={(e) => set('guest_count', e.target.value)}
                    className="kens-input cursor-pointer"
                  >
                    <option value="">Select range</option>
                    {GUEST_COUNTS.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="bk-venue" className="mb-1.5 block text-xs font-medium text-ink">
                    Venue / mandapam
                  </label>
                  <input
                    id="bk-venue"
                    type="text"
                    value={form.venue}
                    onChange={(e) => set('venue', e.target.value)}
                    placeholder="Optional"
                    className="kens-input"
                  />
                </div>

                <div>
                  <label htmlFor="bk-city" className="mb-1.5 block text-xs font-medium text-ink">
                    City
                  </label>
                  <input
                    id="bk-city"
                    type="text"
                    value={form.city}
                    onChange={(e) => set('city', e.target.value)}
                    placeholder="e.g. Salem, Edappadi, Erode"
                    className="kens-input"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="bk-budget" className="mb-1.5 block text-xs font-medium text-ink">
                    Indicative budget (₹)
                  </label>
                  <input
                    id="bk-budget"
                    type="number"
                    value={form.total_amount}
                    onChange={(e) => set('total_amount', e.target.value)}
                    placeholder={selectedService ? String(selectedService.price) : 'Optional'}
                    className="kens-input tabular-nums"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="bk-notes" className="mb-1.5 block text-xs font-medium text-ink">
                    Notes &amp; preferences
                  </label>
                  <textarea
                    id="bk-notes"
                    rows={3}
                    value={form.special_notes}
                    onChange={(e) => set('special_notes', e.target.value)}
                    placeholder="Floral palette, language preference (Tamil / English), dietary notes…"
                    className="kens-input resize-none"
                  />
                </div>
              </div>

              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                <button type="button" onClick={() => setStep(1)} className="btn-secondary">
                  <ArrowLeft className="h-4 w-4" strokeWidth={1.4} />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!form.event_type || !form.event_date) {
                      toast.error('Please enter event type and date.');
                      return;
                    }
                    setStep(3);
                  }}
                  className="btn-primary"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Optional Gift Add-ons (never blocking) */}
          {step === 3 && (
            <div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="mb-1 flex items-center gap-2 text-champagne-text">
                    <Gift className="h-4 w-4" strokeWidth={1.4} />
                    <span className="eyebrow-text">Optional Step</span>
                  </div>
                  <h2 className="font-serif text-2xl font-medium text-ink">
                    Pair your celebration with return gifts
                  </h2>
                  <p className="mt-1 text-sm text-ink-secondary">
                    Note any gift styles you’d like quoted alongside your event. Nothing is billed today.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="btn-editorial self-start whitespace-nowrap text-xs"
                >
                  Skip this step
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {gifts.map((g) => {
                  const active = selectedGiftIds.includes(g.id);
                  const img = g.photo || productImage(g);
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => toggleGift(g.id)}
                      className={`flex items-center gap-4 rounded-[4px] border p-3.5 text-left transition-colors ${
                        active ? 'border-brand bg-brand-soft' : 'bg-canvas hover:border-line-strong'
                      }`}
                      style={{ borderColor: active ? 'var(--color-brand)' : 'var(--color-border)' }}
                    >
                      <div className="h-16 w-14 flex-shrink-0 overflow-hidden rounded-[2px] bg-canvas-alt">
                        {img && <img src={img} alt={g.name} className="h-full w-full object-cover" loading="lazy" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink">{g.name}</p>
                        <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
                          From ₹{Number(g.price || 0).toLocaleString('en-IN')} / piece
                        </p>
                      </div>
                      <span
                        className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-[2px] border ${
                          active ? 'border-brand bg-brand text-brand-ink' : 'border-line-strong'
                        }`}
                      >
                        {active && <Check className="h-3.5 w-3.5" strokeWidth={2} />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                <button type="button" onClick={() => setStep(2)} className="btn-secondary">
                  <ArrowLeft className="h-4 w-4" strokeWidth={1.4} />
                  Back
                </button>
                <button type="button" onClick={() => setStep(4)} className="btn-primary">
                  {selectedGiftIds.length > 0 ? `Review (${selectedGiftIds.length} gift noted)` : 'Review enquiry'}
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Review & Submit */}
          {step === 4 && (
            <div>
              <h2 className="font-serif text-2xl font-medium text-ink">Review your enquiry</h2>
              <p className="mt-1 text-sm text-ink-secondary">
                No payment is collected now. Our team confirms availability and final pricing personally.
              </p>

              <dl className="mt-6 divide-y border-y" style={{ borderColor: 'var(--color-border)' }}>
                {[
                  { label: 'Service', value: selectedService?.title || '—', go: 1 },
                  { label: 'Occasion', value: form.event_type || '—', go: 2 },
                  {
                    label: 'Date',
                    value: form.event_date
                      ? new Date(form.event_date).toLocaleDateString('en-IN', {
                          weekday: 'short',
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })
                      : '—',
                    go: 2,
                  },
                  { label: 'Time', value: form.event_time || 'Flexible', go: 2 },
                  { label: 'Venue & City', value: [form.venue, form.city].filter(Boolean).join(', ') || '—', go: 2 },
                  { label: 'Guests', value: form.guest_count || 'Not specified', go: 2 },
                  {
                    label: 'Budget / Base',
                    value: `₹${Number(form.total_amount || selectedService?.price || 0).toLocaleString('en-IN')}`,
                    go: 2,
                  },
                  {
                    label: 'Gift Add-ons',
                    value: selectedGifts.length ? selectedGifts.map((g) => g.name).join(', ') : 'None selected',
                    go: 3,
                  },
                ].map((row) => (
                  <div key={row.label} className="flex items-start justify-between gap-4 py-3.5 text-sm">
                    <dt className="text-ink-muted">{row.label}</dt>
                    <dd className="flex items-start gap-3 text-right">
                      <span className="font-medium text-ink tabular-nums">{row.value}</span>
                      <button
                        type="button"
                        onClick={() => setStep(row.go)}
                        className="text-xs text-brand underline"
                      >
                        Edit
                      </button>
                    </dd>
                  </div>
                ))}
              </dl>

              {form.special_notes && (
                <div className="mt-5 rounded-[4px] bg-canvas-alt p-4 text-sm text-ink-secondary">
                  <span className="mb-1 block text-xs font-medium uppercase tracking-[0.1em] text-ink-muted">
                    Notes
                  </span>
                  {form.special_notes}
                </div>
              )}

              {!isLoggedIn && (
                <p className="mt-5 text-xs text-ink-muted">
                  You will be asked to sign in on the next tap. All details above stay saved automatically.
                </p>
              )}

              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                <button type="button" onClick={() => setStep(3)} className="btn-secondary">
                  <ArrowLeft className="h-4 w-4" strokeWidth={1.4} />
                  Back
                </button>
                <button type="button" disabled={loading} onClick={handleSubmit} className="btn-primary">
                  {loading ? 'Submitting…' : isLoggedIn ? 'Request booking' : 'Sign in & request booking'}
                  {!loading && <ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Helpful links */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-ink-muted">
          <Link to="/availability" className="hover:text-ink underline">Check open dates</Link>
          <Link to="/estimate" className="hover:text-ink underline">Open price estimator</Link>
          <a href="https://wa.me/917092668847" target="_blank" rel="noreferrer" className="hover:text-ink underline">
            Ask on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
