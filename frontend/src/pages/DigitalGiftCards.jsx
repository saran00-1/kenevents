import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Gift, Search, Copy, Check, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function DigitalGiftCards() {
  const { isLoggedIn, user } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState('buy');
  const [config, setConfig] = useState({ amounts: [250, 500, 1000, 2000], expiryDays: 365, terms: '' });
  const [designs, setDesigns] = useState([]);
  const [paymentsEnabled, setPaymentsEnabled] = useState(false);

  const [amount, setAmount] = useState(1000);
  const [designId, setDesignId] = useState(null);
  const [receiverName, setReceiverName] = useState('');
  const [receiverEmail, setReceiverEmail] = useState('');
  const [greeting, setGreeting] = useState('');
  const [deliveryMode, setDeliveryMode] = useState('immediate');
  const [scheduledFor, setScheduledFor] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Balance checker
  const [checkCode, setCheckCode] = useState('');
  const [balanceResult, setBalanceResult] = useState(null);
  const [checkError, setCheckError] = useState('');

  // My cards
  const [myCards, setMyCards] = useState([]);
  const [copiedCode, setCopiedCode] = useState('');

  useEffect(() => {
    document.title = 'Digital Gift Cards — Kens Events';
  }, []);

  useEffect(() => {
    api
      .get('/gift-cards/config')
      .then(({ data }) => {
        if (data?.data) {
          setConfig(data.data.config || config);
          const list = data.data.designs || [];
          setDesigns(list);
          if (list.length) setDesignId(list[0].id);
          if (data.data.config?.amounts?.length) setAmount(data.data.config.amounts[2] || data.data.config.amounts[0]);
          setPaymentsEnabled(Boolean(data.data.paymentsEnabled));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (tab === 'my' && isLoggedIn) {
      api.get('/gift-cards/my').then(({ data }) => setMyCards(data.data || [])).catch(() => {});
    }
  }, [tab, isLoggedIn]);

  const activeDesign = designs.find((d) => d.id === designId) || {
    name: 'Emerald Crest',
    bg_style: 'linear-gradient(135deg, #0E3B28 0%, #166A47 100%)',
    accent_color: '#D1B883',
    text_color: '#F4F1EA',
  };

  const handlePurchase = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      navigate('/login', { state: { from: '/gift-cards' } });
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/gift-cards/create-order', {
        amount,
        design_id: designId,
        receiver_name: receiverName,
        receiver_email: receiverEmail,
        greeting,
        delivery_mode: deliveryMode,
        scheduled_for: deliveryMode === 'scheduled' ? scheduledFor : null,
      });

      const orderData = data.data;
      if (!window.Razorpay) {
        toast.error('Razorpay checkout script is not loaded. Add it to index.html for live online payments.');
        setSubmitting(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.razorpay_key_id,
        amount: Math.round(orderData.amount * 100),
        currency: 'INR',
        order_id: orderData.razorpay_order_id,
        name: 'Kens Events',
        description: `Digital Gift Card — ₹${orderData.amount}`,
        prefill: { name: user?.name || '', email: user?.email || '' },
        theme: { color: '#166A47' },
        handler: async (response) => {
          try {
            const verify = await api.post('/gift-cards/verify-payment', {
              gift_card_id: orderData.gift_card_id,
              ...response,
            });
            toast.success(`Gift card issued: ${verify.data.data.code}`);
            setReceiverName('');
            setReceiverEmail('');
            setGreeting('');
            setTab('my');
          } catch (err) {
            toast.error(err.response?.data?.message || 'Payment verification failed');
          }
        },
      });
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to initiate gift card purchase');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckBalance = async (e) => {
    e.preventDefault();
    setCheckError('');
    setBalanceResult(null);
    try {
      const { data } = await api.post('/gift-cards/check-balance', { code: checkCode });
      setBalanceResult(data.data);
    } catch (err) {
      setCheckError(err.response?.data?.message || 'Gift card not found');
    }
  };

  const copy = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(''), 1800);
    } catch { /* silent */ }
  };

  return (
    <div className="bg-canvas text-ink">
      <section className="border-b bg-canvas py-14 sm:py-20" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens">
          <p className="eyebrow-text mb-2.5">Digital Gift Cards</p>
          <h1 className="font-serif text-4xl font-normal text-ink sm:text-5xl">
            Give the freedom to choose
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary">
            Instant or scheduled digital gift cards redeemable across the Kens Events Gift Boutique. Codes are activated securely only after verified payment.
          </p>

          <div className="mt-8 flex gap-6 border-b" style={{ borderColor: 'var(--color-border)' }}>
            {[
              { id: 'buy', label: 'Send a gift card' },
              { id: 'balance', label: 'Check balance' },
              { id: 'my', label: 'My gift cards' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative pb-3 text-sm font-medium transition-colors ${
                  tab === item.id ? 'text-brand' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {item.label}
                {tab === item.id && (
                  <span className="absolute inset-x-0 bottom-0 h-[1.5px]" style={{ backgroundColor: 'var(--color-brand)' }} />
                )}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="section-kens bg-canvas pb-28">
        <div className="container-kens">
          {tab === 'buy' && (
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              {/* Live Gift Card Preview */}
              <div className="lg:col-span-5">
                <div className="sticky top-24 space-y-4">
                  <div
                    className="relative flex aspect-[16/10] flex-col justify-between overflow-hidden rounded-[8px] border p-7 shadow-elevated"
                    style={{
                      background: activeDesign.bg_style,
                      color: activeDesign.text_color,
                      borderColor: activeDesign.accent_color,
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-lg tracking-[0.2em] uppercase">Kens Events</span>
                      <Gift className="h-5 w-5" style={{ color: activeDesign.accent_color }} strokeWidth={1.35} />
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.16em]" style={{ color: activeDesign.accent_color }}>
                        Digital Gift Card
                      </p>
                      <p className="mt-1 font-serif text-4xl font-medium tabular-nums">
                        ₹{Number(amount).toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div className="flex items-end justify-between gap-4 text-xs opacity-90">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{receiverName.trim() || 'Receiver Name'}</p>
                        {greeting && <p className="truncate opacity-75">“{greeting}”</p>}
                      </div>
                      <span className="whitespace-nowrap opacity-75">Valid {config.expiryDays} days</span>
                    </div>
                  </div>
                  {!paymentsEnabled && (
                    <p
                      className="rounded-[4px] border px-4 py-3 text-xs leading-relaxed"
                      style={{
                        backgroundColor: 'var(--color-warning-bg)',
                        color: 'var(--color-warning)',
                        borderColor: 'var(--color-border)',
                      }}
                    >
                      Live checkout requires Razorpay credentials (`RAZORPAY_KEY_ID` &amp; `RAZORPAY_KEY_SECRET`) in `backend/.env`. Cards are never activated without verified payment.
                    </p>
                  )}
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handlePurchase} className="space-y-6 rounded-[6px] border bg-surface p-6 sm:p-8 lg:col-span-7" style={{ borderColor: 'var(--color-border)' }}>
                <div>
                  <label className="mb-2.5 block text-xs font-medium text-ink">Select amount</label>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {(config.amounts || [250, 500, 1000, 2000]).map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setAmount(Number(val))}
                        className={`min-h-[48px] rounded-[4px] border text-sm font-medium tabular-nums transition-colors ${
                          Number(amount) === Number(val) ? 'border-brand bg-brand-soft text-brand' : 'bg-canvas text-ink hover:border-line-strong'
                        }`}
                        style={{ borderColor: Number(amount) === Number(val) ? 'var(--color-brand)' : 'var(--color-border)' }}
                      >
                        ₹{Number(val).toLocaleString('en-IN')}
                      </button>
                    ))}
                  </div>
                </div>

                {designs.length > 0 && (
                  <div>
                    <label className="mb-2.5 block text-xs font-medium text-ink">Choose design</label>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {designs.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => setDesignId(d.id)}
                          className={`overflow-hidden rounded-[4px] border text-left transition-colors ${
                            designId === d.id ? 'border-brand' : 'border-line'
                          }`}
                        >
                          <div className="h-10 w-full" style={{ background: d.bg_style }} />
                          <p className="truncate px-2 py-1.5 text-[11px] font-medium text-ink">{d.name}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="gc-name" className="mb-1.5 block text-xs font-medium text-ink">Receiver name *</label>
                    <input id="gc-name" required value={receiverName} onChange={(e) => setReceiverName(e.target.value)} className="kens-input" />
                  </div>
                  <div>
                    <label htmlFor="gc-email" className="mb-1.5 block text-xs font-medium text-ink">Receiver email *</label>
                    <input id="gc-email" type="email" required value={receiverEmail} onChange={(e) => setReceiverEmail(e.target.value)} className="kens-input" />
                  </div>
                </div>

                <div>
                  <label htmlFor="gc-greeting" className="mb-1.5 block text-xs font-medium text-ink">Personal greeting</label>
                  <textarea id="gc-greeting" rows={3} value={greeting} onChange={(e) => setGreeting(e.target.value)} placeholder="Wishing you joy and celebration…" className="kens-input resize-none" />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink">Delivery timing</label>
                    <select value={deliveryMode} onChange={(e) => setDeliveryMode(e.target.value)} className="kens-input cursor-pointer">
                      <option value="immediate">Send immediately after payment</option>
                      <option value="scheduled">Schedule for a date</option>
                    </select>
                  </div>
                  {deliveryMode === 'scheduled' && (
                    <div>
                      <label htmlFor="gc-date" className="mb-1.5 block text-xs font-medium text-ink">Delivery date *</label>
                      <input id="gc-date" type="date" required min={new Date().toISOString().split('T')[0]} value={scheduledFor} onChange={(e) => setScheduledFor(e.target.value)} className="kens-input" />
                    </div>
                  )}
                </div>

                {config.terms && <p className="text-xs text-ink-muted">{config.terms}</p>}

                <button type="submit" disabled={submitting} className="btn-primary w-full">
                  {submitting ? 'Preparing checkout…' : isLoggedIn ? `Purchase gift card · ₹${Number(amount).toLocaleString('en-IN')}` : 'Sign in & purchase'}
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </form>
            </div>
          )}

          {tab === 'balance' && (
            <div className="mx-auto max-w-lg rounded-[6px] border bg-surface p-6 sm:p-8" style={{ borderColor: 'var(--color-border)' }}>
              <h2 className="font-serif text-2xl font-medium text-ink">Check gift card balance</h2>
              <form onSubmit={handleCheckBalance} className="mt-5 flex flex-col gap-3 sm:flex-row">
                <input
                  value={checkCode}
                  onChange={(e) => setCheckCode(e.target.value.toUpperCase())}
                  placeholder="KENS-XXXX-XXXX-XXXX"
                  className="kens-input flex-1 tabular-nums"
                />
                <button type="submit" className="btn-primary whitespace-nowrap">
                  <Search className="h-4 w-4" strokeWidth={1.4} />
                  Check
                </button>
              </form>
              {checkError && <p role="alert" className="mt-3 text-xs text-status-error">{checkError}</p>}
              {balanceResult && (
                <dl className="mt-6 divide-y rounded-[4px] border bg-canvas p-4 text-sm" style={{ borderColor: 'var(--color-border)' }}>
                  <div className="flex justify-between py-2"><dt className="text-ink-muted">Code</dt><dd className="font-medium tabular-nums">{balanceResult.code}</dd></div>
                  <div className="flex justify-between py-2"><dt className="text-ink-muted">Remaining balance</dt><dd className="font-serif text-2xl font-medium text-brand tabular-nums">₹{Number(balanceResult.balance).toLocaleString('en-IN')}</dd></div>
                  <div className="flex justify-between py-2"><dt className="text-ink-muted">Original value</dt><dd className="tabular-nums">₹{Number(balanceResult.amount).toLocaleString('en-IN')}</dd></div>
                  <div className="flex justify-between py-2"><dt className="text-ink-muted">Status</dt><dd className="capitalize">{balanceResult.status.replace(/_/g, ' ')}</dd></div>
                  {balanceResult.expires_at && (
                    <div className="flex justify-between py-2"><dt className="text-ink-muted">Expires</dt><dd className="tabular-nums">{new Date(balanceResult.expires_at).toLocaleDateString('en-IN')}</dd></div>
                  )}
                </dl>
              )}
            </div>
          )}

          {tab === 'my' && (
            <div className="max-w-3xl">
              {!isLoggedIn ? (
                <div className="rounded-[6px] border bg-surface p-10 text-center" style={{ borderColor: 'var(--color-border)' }}>
                  <p className="text-sm text-ink-secondary">Sign in with Google to view your purchased gift cards.</p>
                  <button type="button" onClick={() => navigate('/login', { state: { from: '/gift-cards' } })} className="btn-primary mt-5">
                    Sign in
                  </button>
                </div>
              ) : myCards.length === 0 ? (
                <p className="rounded-[6px] border bg-surface p-10 text-center text-sm text-ink-muted" style={{ borderColor: 'var(--color-border)' }}>
                  You have not purchased any digital gift cards yet.
                </p>
              ) : (
                <ul className="space-y-4">
                  {myCards.map((c) => (
                    <li key={c.id} className="flex flex-wrap items-center justify-between gap-4 rounded-[6px] border bg-surface p-5" style={{ borderColor: 'var(--color-border)' }}>
                      <div>
                        <p className="font-serif text-xl font-medium text-ink">For {c.receiver_name}</p>
                        <p className="text-xs text-ink-muted">{c.receiver_email}</p>
                        {c.code ? (
                          <div className="mt-2 inline-flex items-center gap-2 rounded-[2px] border bg-canvas px-2.5 py-1 text-xs font-medium tabular-nums" style={{ borderColor: 'var(--color-border)' }}>
                            <span>{c.code}</span>
                            <button type="button" onClick={() => copy(c.code)} aria-label="Copy code">
                              {copiedCode === c.code ? <Check className="h-3.5 w-3.5 text-brand" /> : <Copy className="h-3.5 w-3.5 text-ink-muted" />}
                            </button>
                          </div>
                        ) : (
                          <p className="mt-1 text-xs text-status-warning">Awaiting payment verification</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-serif text-2xl font-medium text-ink tabular-nums">₹{Number(c.balance || 0).toLocaleString('en-IN')}</p>
                        <p className="text-xs capitalize text-ink-muted">{c.status.replace(/_/g, ' ')}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
