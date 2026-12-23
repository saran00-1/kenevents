import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Users, Copy, Check, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { productImage } from '../utils/productImages';

const BACKEND = (import.meta.env.VITE_API_URL || '').replace(/\/api$/, '');
const resolveMedia = (url) => {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return BACKEND + url;
};

export default function GiftTogether() {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [productId, setProductId] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [occasion, setOccasion] = useState('Birthday');
  const [targetAmount, setTargetAmount] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [copiedCode, setCopiedCode] = useState('');

  useEffect(() => {
    document.title = 'Gift Together — Group Gifting | Kens Events';
  }, []);

  useEffect(() => {
    api.get('/products').then(({ data }) => {
      const list = data.data || [];
      setProducts(list);
      if (list.length) {
        setProductId(String(list[0].id));
        setTargetAmount(String(list[0].sale_price || list[0].price));
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      api.get('/group-gifts/my').then(({ data }) => setCampaigns(data.data || [])).catch(() => {});
    }
  }, [isLoggedIn]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      navigate('/login', { state: { from: '/gift-together' } });
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/group-gifts', {
        product_id: Number(productId),
        recipient_name: recipientName,
        occasion,
        message,
        target_amount: Number(targetAmount),
        expires_at: expiresAt || null,
      });
      toast.success('Campaign created!');
      navigate(`/gift-together/${data.data.code}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create campaign');
    } finally {
      setSubmitting(false);
    }
  };

  const shareUrl = (code) => `${window.location.origin}/gift-together/${code}`;
  const copyLink = async (code) => {
    try {
      await navigator.clipboard.writeText(shareUrl(code));
      setCopiedCode(code);
      toast.success('Invite link copied');
      setTimeout(() => setCopiedCode(''), 1800);
    } catch { /* silent */ }
  };

  return (
    <div className="bg-canvas text-ink">
      <section className="border-b bg-canvas py-14 sm:py-20" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens">
          <p className="eyebrow-text mb-2.5">Group Gifting</p>
          <h1 className="font-serif text-4xl font-normal text-ink sm:text-5xl">Gift Together</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary">
            Invite friends and family to contribute toward one meaningful gift. Track progress transparently and receive an email as soon as the target is reached.
          </p>
        </div>
      </section>

      <section className="section-kens bg-canvas pb-28">
        <div className="container-kens grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Create Campaign */}
          <form onSubmit={handleCreate} className="space-y-5 rounded-[6px] border bg-surface p-6 sm:p-8 lg:col-span-7" style={{ borderColor: 'var(--color-border)' }}>
            <h2 className="font-serif text-2xl font-medium text-ink">Start a group gift</h2>

            <div>
              <label htmlFor="gt-prod" className="mb-1.5 block text-xs font-medium text-ink">Select gift product *</label>
              <select
                id="gt-prod"
                required
                value={productId}
                onChange={(e) => {
                  setProductId(e.target.value);
                  const found = products.find((p) => String(p.id) === e.target.value);
                  if (found) setTargetAmount(String(found.sale_price || found.price));
                }}
                className="kens-input cursor-pointer"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — ₹{Number(p.sale_price || p.price).toLocaleString('en-IN')}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="gt-rec" className="mb-1.5 block text-xs font-medium text-ink">Recipient name *</label>
                <input id="gt-rec" required value={recipientName} onChange={(e) => setRecipientName(e.target.value)} className="kens-input" />
              </div>
              <div>
                <label htmlFor="gt-occ" className="mb-1.5 block text-xs font-medium text-ink">Occasion *</label>
                <select id="gt-occ" value={occasion} onChange={(e) => setOccasion(e.target.value)} className="kens-input cursor-pointer">
                  <option>Birthday</option>
                  <option>Wedding</option>
                  <option>Engagement</option>
                  <option>Anniversary</option>
                  <option>Baby Shower</option>
                  <option>House Warming</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="gt-target" className="mb-1.5 block text-xs font-medium text-ink">Target amount (₹) *</label>
                <input id="gt-target" type="number" min="100" required value={targetAmount} onChange={(e) => setTargetAmount(e.target.value)} className="kens-input tabular-nums" />
              </div>
              <div>
                <label htmlFor="gt-exp" className="mb-1.5 block text-xs font-medium text-ink">Closing date (optional)</label>
                <input id="gt-exp" type="date" min={new Date().toISOString().split('T')[0]} value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} className="kens-input" />
              </div>
            </div>

            <div>
              <label htmlFor="gt-msg" className="mb-1.5 block text-xs font-medium text-ink">Note for contributors</label>
              <textarea id="gt-msg" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Let's chip in together to make this special!" className="kens-input resize-none" />
            </div>

            <p className="rounded-[4px] border bg-canvas p-3.5 text-xs leading-relaxed text-ink-muted" style={{ borderColor: 'var(--color-border)' }}>
              <strong>Refund policy:</strong> If a campaign expires or is cancelled before reaching its target, all verified contributions are marked for full refund to contributors within 7 business days.
            </p>

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              <Users className="h-4 w-4" strokeWidth={1.4} />
              {submitting ? 'Creating…' : isLoggedIn ? 'Create & get invite link' : 'Sign in & create campaign'}
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </form>

          {/* My Campaigns */}
          <aside className="space-y-4 lg:col-span-5">
            <h2 className="font-serif text-2xl font-medium text-ink">Your campaigns</h2>
            {!isLoggedIn ? (
              <div className="rounded-[6px] border bg-surface p-6 text-sm text-ink-secondary" style={{ borderColor: 'var(--color-border)' }}>
                Sign in with Google to view and share campaigns you organise.
              </div>
            ) : campaigns.length === 0 ? (
              <div className="rounded-[6px] border bg-surface p-6 text-sm text-ink-muted" style={{ borderColor: 'var(--color-border)' }}>
                No campaigns created yet.
              </div>
            ) : (
              <ul className="space-y-4">
                {campaigns.map((c) => {
                  const pct = Math.min(100, Math.round((Number(c.collected_amount) / Math.max(1, Number(c.target_amount))) * 100));
                  const img = resolveMedia(c.product_photo) || productImage({ name: c.product_name });
                  return (
                    <li key={c.id} className="rounded-[6px] border bg-surface p-5" style={{ borderColor: 'var(--color-border)' }}>
                      <div className="flex items-start gap-3">
                        <div className="h-14 w-12 flex-shrink-0 overflow-hidden rounded-[2px] bg-canvas-alt">
                          {img && <img src={img} alt={c.product_name} className="h-full w-full object-cover" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <Link to={`/gift-together/${c.code}`} className="font-serif text-xl font-medium text-ink hover:text-brand">
                            {c.title}
                          </Link>
                          <p className="text-xs capitalize text-ink-muted">{c.status} · {c.contributor_count || 0} contributors</p>
                        </div>
                      </div>
                      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-canvas-alt">
                        <div className="h-full bg-brand transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="mt-2 flex items-center justify-between text-xs tabular-nums">
                        <span className="font-medium text-ink">₹{Number(c.collected_amount).toLocaleString('en-IN')} raised</span>
                        <span className="text-ink-muted">of ₹{Number(c.target_amount).toLocaleString('en-IN')}</span>
                      </div>
                      <div className="mt-3 flex gap-2">
                        <button type="button" onClick={() => copyLink(c.code)} className="btn-secondary min-h-[36px] flex-1 px-3 py-1 text-xs">
                          {copiedCode === c.code ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                          Copy link
                        </button>
                        <Link to={`/gift-together/${c.code}`} className="btn-primary min-h-[36px] px-4 py-1 text-xs">
                          Open
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </aside>
        </div>
      </section>
    </div>
  );
}
