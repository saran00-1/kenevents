import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Copy, Check, ArrowLeft, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { productImage } from '../utils/productImages';

const BACKEND = (import.meta.env.VITE_API_URL || '').replace(/\/api$/, '');
const resolveMedia = (url) => {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return BACKEND + url;
};

export default function GroupGiftDetail() {
  const { code } = useParams();
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [amount, setAmount] = useState(500);
  const [message, setMessage] = useState('');
  const [contributing, setContributing] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get(`/group-gifts/${code}`)
      .then(({ data }) => setCampaign(data.data))
      .catch(() => setCampaign(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success('Invitation link copied');
      setTimeout(() => setCopied(false), 1800);
    } catch { /* silent */ }
  };

  const handleContribute = async (e) => {
    e.preventDefault();
    setContributing(true);
    try {
      const { data } = await api.post(`/group-gifts/${code}/contribute`, {
        contributor_name: name,
        contributor_email: email,
        amount: Number(amount),
        message,
      });
      const orderData = data.data;
      if (!window.Razorpay) {
        toast.error('Razorpay checkout script is not loaded. Add it to index.html for live payments.');
        setContributing(false);
        return;
      }
      const rzp = new window.Razorpay({
        key: orderData.razorpay_key_id,
        amount: Math.round(orderData.amount * 100),
        currency: 'INR',
        order_id: orderData.razorpay_order_id,
        name: 'Kens Events',
        description: `Group Gift Contribution — ${campaign.title}`,
        prefill: { name, email },
        theme: { color: '#166A47' },
        handler: async (response) => {
          try {
            await api.post(`/group-gifts/${code}/verify-payment`, {
              contribution_id: orderData.contribution_id,
              ...response,
            });
            toast.success('Thank you for contributing!');
            setName('');
            setEmail('');
            setMessage('');
            load();
          } catch (err) {
            toast.error(err.response?.data?.message || 'Payment verification failed');
          }
        },
      });
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to start contribution');
    } finally {
      setContributing(false);
    }
  };

  if (loading) {
    return (
      <div className="section-kens container-kens-narrow">
        <div className="h-72 skeleton rounded-[6px]" />
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="section-kens container-kens-narrow text-center">
        <h1 className="font-serif text-3xl text-ink">Campaign not found</h1>
        <Link to="/gift-together" className="btn-primary mt-6">Back to Gift Together</Link>
      </div>
    );
  }

  const pct = Math.min(100, Math.round((Number(campaign.collected_amount) / Math.max(1, Number(campaign.target_amount))) * 100));
  const img = resolveMedia(campaign.product_photo) || productImage({ name: campaign.product_name });

  return (
    <div className="bg-canvas py-12 pb-28 sm:py-16">
      <div className="container-kens max-w-[1040px]">
        <Link to="/gift-together" className="mb-6 inline-flex min-h-[40px] items-center gap-2 text-xs text-ink-secondary hover:text-ink">
          <ArrowLeft className="h-4 w-4" strokeWidth={1.4} />
          All Gift Together campaigns
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="overflow-hidden rounded-[6px] border bg-surface" style={{ borderColor: 'var(--color-border)' }}>
              {img && (
                <div className="aspect-[16/10] w-full overflow-hidden bg-canvas-alt">
                  <img src={img} alt={campaign.product_name} className="h-full w-full object-cover" />
                </div>
              )}
              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="eyebrow-text">{campaign.occasion} · Organised by {campaign.organiser_name}</p>
                    <h1 className="mt-1 font-serif text-3xl font-medium text-ink sm:text-4xl">{campaign.title}</h1>
                  </div>
                  <button type="button" onClick={handleCopy} className="btn-secondary min-h-[40px] px-4 text-xs">
                    {copied ? <Check className="h-3.5 w-3.5 text-brand" /> : <Copy className="h-3.5 w-3.5" />}
                    Share link
                  </button>
                </div>

                {campaign.message && <p className="mt-4 text-sm leading-relaxed text-ink-secondary">{campaign.message}</p>}

                {/* Progress */}
                <div className="mt-6 rounded-[4px] border bg-canvas p-5" style={{ borderColor: 'var(--color-border)' }}>
                  <div className="flex items-baseline justify-between gap-4 tabular-nums">
                    <div>
                      <span className="font-serif text-3xl font-medium text-ink">
                        ₹{Number(campaign.collected_amount).toLocaleString('en-IN')}
                      </span>
                      <span className="ml-2 text-xs text-ink-muted">collected of ₹{Number(campaign.target_amount).toLocaleString('en-IN')}</span>
                    </div>
                    <span className="text-sm font-medium text-brand">{pct}%</span>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-canvas-alt">
                    <div className="h-full bg-brand transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="mt-2.5 flex justify-between text-xs text-ink-muted tabular-nums">
                    <span>₹{Number(campaign.remaining_amount).toLocaleString('en-IN')} remaining</span>
                    <span className="capitalize">Status: {campaign.status}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Contributors */}
            <div className="rounded-[6px] border bg-surface p-6" style={{ borderColor: 'var(--color-border)' }}>
              <h2 className="inline-flex items-center gap-2 font-serif text-2xl font-medium text-ink">
                <Users className="h-4 w-4 text-ink-muted" /> Contributors ({(campaign.contributions || []).length})
              </h2>
              {(campaign.contributions || []).length === 0 ? (
                <p className="mt-4 text-sm text-ink-muted">Be the first to contribute toward this gift.</p>
              ) : (
                <ul className="mt-4 divide-y" style={{ borderColor: 'var(--color-border)' }}>
                  {campaign.contributions.map((c) => (
                    <li key={c.id} className="flex items-start justify-between gap-4 py-3.5 text-sm">
                      <div>
                        <p className="font-medium text-ink">{c.contributor_name}</p>
                        {c.message && <p className="mt-0.5 text-xs text-ink-secondary">“{c.message}”</p>}
                      </div>
                      <span className="font-medium text-brand tabular-nums">₹{Number(c.amount).toLocaleString('en-IN')}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Contribution Form */}
          <aside className="lg:col-span-5">
            <div className="sticky top-24 rounded-[6px] border bg-surface p-6 sm:p-7" style={{ borderColor: 'var(--color-border)' }}>
              <h2 className="font-serif text-2xl font-medium text-ink">Contribute</h2>
              {campaign.status !== 'active' ? (
                <p className="mt-3 text-sm text-ink-secondary">
                  This campaign is currently <strong className="capitalize">{campaign.status}</strong> and no longer accepts contributions.
                </p>
              ) : (
                <form onSubmit={handleContribute} className="mt-5 space-y-4">
                  {!campaign.paymentsEnabled && (
                    <p
                      className="rounded-[4px] border px-3.5 py-2.5 text-xs leading-relaxed"
                      style={{ backgroundColor: 'var(--color-warning-bg)', color: 'var(--color-warning)', borderColor: 'var(--color-border)' }}
                    >
                      Razorpay credentials are required in `backend/.env` before live contributions can be processed.
                    </p>
                  )}
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink">Your name *</label>
                    <input required value={name} onChange={(e) => setName(e.target.value)} className="kens-input" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink">Your email *</label>
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="kens-input" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink">Amount (₹, min ₹50) *</label>
                    <input type="number" min="50" required value={amount} onChange={(e) => setAmount(e.target.value)} className="kens-input tabular-nums" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink">Message (optional)</label>
                    <textarea rows={2} value={message} onChange={(e) => setMessage(e.target.value)} className="kens-input resize-none" />
                  </div>
                  <button type="submit" disabled={contributing} className="btn-primary w-full">
                    {contributing ? 'Preparing payment…' : `Contribute ₹${Number(amount || 0).toLocaleString('en-IN')}`}
                  </button>
                  <p className="text-[11px] leading-relaxed text-ink-muted">
                    Every payment is verified server-side. If the campaign expires without reaching its goal, verified contributions are eligible for refund.
                  </p>
                </form>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
