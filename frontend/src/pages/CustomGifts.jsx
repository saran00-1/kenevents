import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Upload, Check, ArrowRight, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const PRODUCT_TYPES = [
  { id: 'photo_frame', label: 'Photo Frame', desc: 'Custom photo in refined frame' },
  { id: 'cushion', label: 'Name Cushion', desc: 'Soft cushion with photo or name' },
  { id: 'mug', label: 'Personalised Mug', desc: 'Ceramic mug with custom print' },
  { id: 'teddy', label: 'Teddy with Message', desc: 'Plush keepsake with ribbon note' },
  { id: 'hamper', label: 'Gift Hamper', desc: 'Curated multi-piece celebration box' },
  { id: 'led_frame', label: 'LED Name Frame', desc: 'Warm backlit engraved frame' },
  { id: 'keychain', label: 'Keychain Set', desc: 'Engraved metal favours' },
  { id: 'calendar', label: 'Photo Calendar', desc: '12-month keepsake print' },
  { id: 'other', label: 'Bespoke Request', desc: 'Share your own idea or theme' },
];

export default function CustomGifts() {
  const { isLoggedIn } = useAuth();
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [form, setForm] = useState({
    product_type: searchParams.get('type') || '',
    recipient_name: '',
    custom_message: '',
    size: '',
    color: '',
    quantity: 1,
    special_notes: '',
    budget: '',
    photo: null,
  });

  useEffect(() => {
    document.title = lang === 'ta' ? 'தனிப்பயன் பரிசுகள் — கென்ஸ் ஈவென்ட்ஸ்' : 'Custom Gifts — Kens Events';
  }, [lang]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Please upload an image smaller than 5 MB.');
      return;
    }
    set('photo', file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.product_type) {
      toast.error('Please select a gift type.');
      return;
    }
    if (!isLoggedIn) {
      navigate('/login', { state: { from: '/custom-gifts' } });
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== null && v !== '') fd.append(k, v);
      });
      await api.post('/custom-orders', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSubmitted(true);
      toast.success('Custom gift enquiry submitted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="section-kens bg-canvas">
        <div className="container-kens-narrow">
          <div className="rounded-[6px] border bg-surface p-8 text-center sm:p-12" style={{ borderColor: 'var(--color-border)' }}>
            <div
              className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--color-brand-soft)', color: 'var(--color-brand)' }}
            >
              <Check className="h-6 w-6" strokeWidth={1.6} />
            </div>
            <p className="eyebrow-text mb-2">Request Received</p>
            <h1 className="font-serif text-3xl font-medium text-ink sm:text-4xl">
              Your custom gift brief is with us
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-secondary">
              We will review your message and photo reference and reply via WhatsApp within [Placeholder: 24 hours] with a quote and preparation timeline.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <a href="https://wa.me/917092668847" target="_blank" rel="noreferrer" className="btn-primary">
                <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
                Message on WhatsApp
              </a>
              <button type="button" onClick={() => navigate('/shop')} className="btn-secondary">
                Back to boutique
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-canvas text-ink">
      <section className="border-b bg-canvas py-14 sm:py-20" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens-narrow text-center">
          <p className="eyebrow-text mb-2.5">Personalised Studio</p>
          <h1 className="font-serif text-4xl font-normal leading-tight text-ink sm:text-5xl">
            Made personally for your occasion
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ink-secondary">
            From single birthday keepsakes to bulk wedding return gifts — share your idea, names, and photo reference below.
          </p>
        </div>
      </section>

      <div className="container-kens-narrow py-12 pb-24 sm:py-16">
        <form onSubmit={handleSubmit} className="space-y-10">
          {/* 1. Gift Type */}
          <section className="rounded-[6px] border bg-surface p-6 sm:p-8" style={{ borderColor: 'var(--color-border)' }}>
            <h2 className="font-serif text-2xl font-medium text-ink">1. Select gift style</h2>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {PRODUCT_TYPES.map((pt) => {
                const active = form.product_type === pt.id;
                return (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => set('product_type', pt.id)}
                    className={`flex min-h-[76px] flex-col items-start justify-center rounded-[4px] border p-4 text-left transition-colors ${
                      active ? 'border-brand bg-brand-soft' : 'bg-canvas hover:border-line-strong'
                    }`}
                    style={{ borderColor: active ? 'var(--color-brand)' : 'var(--color-border)' }}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="text-sm font-medium text-ink">{pt.label}</span>
                      {active && <Check className="h-4 w-4 text-brand" strokeWidth={1.8} />}
                    </div>
                    <span className="mt-1 text-xs text-ink-muted">{pt.desc}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Personalisation Details */}
          <section className="rounded-[6px] border bg-surface p-6 sm:p-8" style={{ borderColor: 'var(--color-border)' }}>
            <h2 className="font-serif text-2xl font-medium text-ink">2. Personalisation details</h2>
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="cg-name" className="mb-1.5 block text-xs font-medium text-ink">
                  Recipient name
                </label>
                <input
                  id="cg-name"
                  value={form.recipient_name}
                  onChange={(e) => set('recipient_name', e.target.value)}
                  placeholder="Who is this gift for?"
                  className="kens-input"
                />
              </div>
              <div>
                <label htmlFor="cg-qty" className="mb-1.5 block text-xs font-medium text-ink">
                  Quantity (use 10+ for return gifts)
                </label>
                <input
                  id="cg-qty"
                  type="number"
                  min={1}
                  max={500}
                  value={form.quantity}
                  onChange={(e) => set('quantity', e.target.value)}
                  className="kens-input tabular-nums"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="cg-msg" className="mb-1.5 block text-xs font-medium text-ink">
                  Name, date or message to print
                </label>
                <textarea
                  id="cg-msg"
                  rows={3}
                  value={form.custom_message}
                  onChange={(e) => set('custom_message', e.target.value)}
                  placeholder="e.g. With love, Kavya & Arjun · 14 February 2027"
                  className="kens-input resize-none"
                />
              </div>
              <div>
                <label htmlFor="cg-size" className="mb-1.5 block text-xs font-medium text-ink">
                  Preferred size
                </label>
                <select
                  id="cg-size"
                  value={form.size}
                  onChange={(e) => set('size', e.target.value)}
                  className="kens-input cursor-pointer"
                >
                  <option value="">Select size (if applicable)</option>
                  {['Small (4×6 inches)', 'Medium (6×8 inches)', 'Large (8×10 inches)', 'XL (12×16 inches)', 'Custom size'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="cg-budget" className="mb-1.5 block text-xs font-medium text-ink">
                  Target budget per piece (₹)
                </label>
                <input
                  id="cg-budget"
                  type="number"
                  value={form.budget}
                  onChange={(e) => set('budget', e.target.value)}
                  placeholder="Optional"
                  className="kens-input tabular-nums"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="cg-notes" className="mb-1.5 block text-xs font-medium text-ink">
                  Wrapping &amp; colour notes
                </label>
                <textarea
                  id="cg-notes"
                  rows={2}
                  value={form.special_notes}
                  onChange={(e) => set('special_notes', e.target.value)}
                  placeholder="Ivory box, emerald ribbon, delivery date…"
                  className="kens-input resize-none"
                />
              </div>
            </div>
          </section>

          {/* 3. Photo Upload */}
          <section className="rounded-[6px] border bg-surface p-6 sm:p-8" style={{ borderColor: 'var(--color-border)' }}>
            <h2 className="font-serif text-2xl font-medium text-ink">
              3. Reference photo <span className="font-sans text-xs font-normal text-ink-muted">(optional)</span>
            </h2>
            <label className="mt-5 block cursor-pointer">
              <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
              {preview ? (
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                  <div className="h-36 w-36 overflow-hidden rounded-[4px] border bg-canvas-alt" style={{ borderColor: 'var(--color-border)' }}>
                    <img src={preview} alt="Uploaded preview" className="h-full w-full object-cover" />
                  </div>
                  <span className="btn-editorial text-xs">Replace image</span>
                </div>
              ) : (
                <div
                  className="flex flex-col items-center justify-center rounded-[4px] border border-dashed bg-canvas py-12 text-center transition-colors hover:border-brand"
                  style={{ borderColor: 'var(--color-border-strong)' }}
                >
                  <Upload className="mb-3 h-5 w-5 text-ink-muted" strokeWidth={1.35} />
                  <p className="text-sm font-medium text-ink">Select a photo from your device</p>
                  <p className="mt-1 text-xs text-ink-muted">JPG or PNG, up to 5 MB</p>
                </div>
              )}
            </label>
          </section>

          <button type="submit" disabled={!form.product_type || loading} className="btn-primary w-full">
            {loading ? 'Submitting…' : isLoggedIn ? 'Submit custom gift request' : 'Sign in & submit request'}
            {!loading && <ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
          </button>
        </form>
      </div>
    </div>
  );
}
