import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Lock, ArrowLeft, ArrowRight, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Checkout() {
  const { items, total: cartTotal, clearCart } = useCart();
  const { user, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const fallbackDelivery = cartTotal >= 999 ? 0 : 80;
  const {
    total = cartTotal + fallbackDelivery,
    discount = 0,
    deliveryFee = fallbackDelivery,
    coupon = '',
  } = location.state || {};

  const [form, setForm] = useState({
    delivery_name: user?.name || '',
    delivery_phone: user?.phone || '',
    delivery_address: '',
    delivery_city: 'Edappadi',
    delivery_pincode: '637101',
  });
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [giftCardInput, setGiftCardInput] = useState('');
  const [appliedGiftCard, setAppliedGiftCard] = useState(null); // { code, balance, applicable_discount }
  const [applyingGC, setApplyingGC] = useState(false);

  const giftCardDiscount = appliedGiftCard
    ? Math.min(Number(appliedGiftCard.balance || 0), Math.max(0, total))
    : 0;
  const payableTotal = Math.max(0, total - giftCardDiscount);

  const applyGiftCard = async () => {
    const code = giftCardInput.trim().toUpperCase();
    if (!code) return;
    setApplyingGC(true);
    try {
      const { data } = await api.post('/gift-cards/validate', { code, order_amount: total });
      setAppliedGiftCard(data.data);
      toast.success(`Gift card applied (-₹${Number(data.data.applicable_discount).toLocaleString('en-IN')})`);
    } catch (err) {
      setAppliedGiftCard(null);
      toast.error(err.response?.data?.message || 'Invalid gift card code');
    } finally {
      setApplyingGC(false);
    }
  };

  useEffect(() => {
    document.title = 'Checkout — Kens Events';
  }, []);

  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: '/checkout' }, replace: true });
    } else if (items.length === 0) {
      navigate('/shop', { replace: true });
    }
  }, [isLoggedIn, items.length, navigate]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const placeOrder = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/orders', {
        items: items.map((i) => ({
          product_id: i.product_id,
          quantity: i.quantity,
          customization: i.customization,
        })),
        ...form,
        coupon_code: coupon,
        gift_card_code: appliedGiftCard?.code || undefined,
        payment_method: paymentMethod,
      });

      if (data.data.razorpay_order_id && window.Razorpay) {
        const rzp = new window.Razorpay({
          key: import.meta.env.VITE_RAZORPAY_KEY || '',
          amount: Math.round(total * 100),
          currency: 'INR',
          order_id: data.data.razorpay_order_id,
          name: 'Kens Events',
          description: 'Curated Gift Boutique Order',
          handler: async (response) => {
            await api.post('/orders/verify-payment', {
              ...response,
              order_id: data.data.order_id,
            });
            await clearCart();
            toast.success('Payment confirmed');
            navigate(`/track/${data.data.order_code}`);
          },
          prefill: { name: form.delivery_name, contact: form.delivery_phone },
          theme: { color: '#166A47' },
        });
        rzp.open();
      } else {
        await clearCart();
        if (paymentMethod === 'whatsapp') {
          toast.success('Order placed — opening WhatsApp confirmation');
          window.open(
            `https://wa.me/917092668847?text=${encodeURIComponent(`Hi Kens Events, I placed order #${data.data.order_code} worth ₹${data.data.final_amount}. Please share payment instructions.`)}`,
            '_blank',
            'noopener,noreferrer'
          );
        } else {
          toast.success('Order placed');
        }
        navigate(`/track/${data.data.order_code}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isLoggedIn || items.length === 0) return null;

  return (
    <div className="min-h-dvh bg-canvas py-10 pb-20 sm:py-14">
      <div className="container-kens max-w-[1040px]">
        <div className="mb-8 flex items-center justify-between">
          <Link to="/cart" className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-ink-secondary hover:text-ink">
            <ArrowLeft className="h-4 w-4" strokeWidth={1.4} />
            Back to bag
          </Link>
          <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
            <Lock className="h-3.5 w-3.5" strokeWidth={1.4} />
            Secure checkout
          </span>
        </div>

        <h1 className="mb-8 font-serif text-4xl font-normal text-ink sm:text-5xl">Checkout</h1>

        {/* Hairline Stepper */}
        <div className="mb-10 grid max-w-md grid-cols-2 gap-4">
          {[
            { id: 1, label: '01 Delivery' },
            { id: 2, label: '02 Payment' },
          ].map((s) => (
            <div key={s.id}>
              <div
                className="h-[2px] w-full"
                style={{ backgroundColor: step >= s.id ? 'var(--color-brand)' : 'var(--color-border)' }}
              />
              <span className={`mt-2 block text-xs font-medium ${step >= s.id ? 'text-brand' : 'text-ink-muted'}`}>
                {s.label}
              </span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {step === 1 && (
              <div className="rounded-[6px] border bg-surface p-6 sm:p-8" style={{ borderColor: 'var(--color-border)' }}>
                <h2 className="font-serif text-2xl font-medium text-ink">Delivery details</h2>
                <div className="mt-6 space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="co-name" className="mb-1.5 block text-xs font-medium text-ink">Full name *</label>
                      <input
                        id="co-name"
                        required
                        value={form.delivery_name}
                        onChange={(e) => set('delivery_name', e.target.value)}
                        className="kens-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="co-phone" className="mb-1.5 block text-xs font-medium text-ink">Mobile number *</label>
                      <input
                        id="co-phone"
                        required
                        value={form.delivery_phone}
                        onChange={(e) => set('delivery_phone', e.target.value)}
                        placeholder="+91 XXXXX XXXXX"
                        className="kens-input tabular-nums"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="co-address" className="mb-1.5 block text-xs font-medium text-ink">Street address *</label>
                    <textarea
                      id="co-address"
                      rows={3}
                      required
                      value={form.delivery_address}
                      onChange={(e) => set('delivery_address', e.target.value)}
                      placeholder="House / street, landmark, locality"
                      className="kens-input resize-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="co-city" className="mb-1.5 block text-xs font-medium text-ink">City *</label>
                      <input
                        id="co-city"
                        required
                        value={form.delivery_city}
                        onChange={(e) => set('delivery_city', e.target.value)}
                        className="kens-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="co-pin" className="mb-1.5 block text-xs font-medium text-ink">Pincode *</label>
                      <input
                        id="co-pin"
                        required
                        value={form.delivery_pincode}
                        onChange={(e) => set('delivery_pincode', e.target.value)}
                        className="kens-input tabular-nums"
                      />
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!form.delivery_name || !form.delivery_address || !form.delivery_phone}
                  onClick={() => setStep(2)}
                  className="btn-primary mt-8 w-full"
                >
                  Continue to payment
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="rounded-[6px] border bg-surface p-6 sm:p-8" style={{ borderColor: 'var(--color-border)' }}>
                <h2 className="font-serif text-2xl font-medium text-ink">Payment method</h2>
                <div className="mt-6 space-y-3">
                  {[
                    { id: 'cod', label: 'Cash on Delivery', sub: 'Pay upon delivery — no advance needed.' },
                    { id: 'whatsapp', label: 'Pay via WhatsApp Link', sub: 'We share a direct UPI payment link after confirming.' },
                    { id: 'razorpay', label: 'Online Payment', sub: 'UPI, debit/credit cards & net banking.' },
                  ].map((opt) => {
                    const active = paymentMethod === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPaymentMethod(opt.id)}
                        className={`flex min-h-[72px] w-full items-center justify-between gap-4 rounded-[4px] border p-4 text-left transition-colors ${
                          active ? 'border-brand bg-brand-soft' : 'bg-canvas hover:border-line-strong'
                        }`}
                        style={{ borderColor: active ? 'var(--color-brand)' : 'var(--color-border)' }}
                      >
                        <div>
                          <span className="block text-sm font-medium text-ink">{opt.label}</span>
                          <span className="mt-0.5 block text-xs text-ink-secondary">{opt.sub}</span>
                        </div>
                        <span
                          className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border ${
                            active ? 'border-brand bg-brand text-brand-ink' : 'border-line-strong'
                          }`}
                        >
                          {active && <Check className="h-3 w-3" strokeWidth={2.5} />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row">
                  <button type="button" onClick={() => setStep(1)} className="btn-secondary sm:flex-1">
                    <ArrowLeft className="h-4 w-4" strokeWidth={1.4} />
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={placeOrder}
                    className="btn-primary sm:flex-1"
                  >
                    {loading ? 'Placing order…' : `Place order · ₹${Math.round(payableTotal).toLocaleString('en-IN')}`}
                  </button>
                </div>
              </div>
            )}
          </div>

          <aside className="lg:col-span-5">
            <div className="sticky top-24 rounded-[6px] border bg-surface p-6 sm:p-7" style={{ borderColor: 'var(--color-border)' }}>
              <h2 className="font-serif text-2xl font-medium text-ink">Order summary</h2>
              <ul className="mt-5 divide-y border-b text-sm" style={{ borderColor: 'var(--color-border)' }}>
                {items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-3 py-3 text-ink-secondary">
                    <span className="truncate">{item.name} × {item.quantity}</span>
                    <span className="flex-shrink-0 font-medium text-ink tabular-nums">
                      ₹{(Number(item.sale_price || item.price) * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </li>
                ))}
              </ul>
              <dl className="mt-4 space-y-2 text-sm">
                {discount > 0 && (
                  <div className="flex justify-between text-status-success">
                    <dt>Discount</dt>
                    <dd className="tabular-nums">-₹{Math.round(discount).toLocaleString('en-IN')}</dd>
                  </div>
                )}
                {giftCardDiscount > 0 && (
                  <div className="flex justify-between text-status-success">
                    <dt>Gift Card ({appliedGiftCard.code})</dt>
                    <dd className="tabular-nums">-₹{Math.round(giftCardDiscount).toLocaleString('en-IN')}</dd>
                  </div>
                )}
                <div className="flex justify-between text-ink-secondary">
                  <dt>Delivery</dt>
                  <dd className="tabular-nums text-ink">{deliveryFee === 0 ? 'Complimentary' : `₹${deliveryFee}`}</dd>
                </div>
                <div className="flex items-baseline justify-between border-t pt-4" style={{ borderColor: 'var(--color-border-strong)' }}>
                  <dt className="font-medium text-ink">Total</dt>
                  <dd className="font-serif text-3xl font-medium text-ink tabular-nums">
                    ₹{Math.round(payableTotal).toLocaleString('en-IN')}
                  </dd>
                </div>
              </dl>

              {/* Digital Gift Card Redemption */}
              <div className="mt-5 border-t pt-4" style={{ borderColor: 'var(--color-border)' }}>
                <label htmlFor="co-gc" className="mb-1.5 block text-xs font-medium text-ink">Redeem Digital Gift Card</label>
                {!appliedGiftCard ? (
                  <div className="flex gap-2">
                    <input
                      id="co-gc"
                      value={giftCardInput}
                      onChange={(e) => setGiftCardInput(e.target.value.toUpperCase())}
                      placeholder="KENS-XXXX-XXXX-XXXX"
                      className="kens-input min-h-[40px] flex-1 py-1.5 text-xs tabular-nums"
                    />
                    <button type="button" disabled={applyingGC} onClick={applyGiftCard} className="btn-secondary min-h-[40px] px-4 py-1 text-xs">
                      {applyingGC ? '…' : 'Apply'}
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between rounded-[4px] bg-brand-soft px-3 py-2 text-xs text-brand">
                    <span className="font-medium tabular-nums">{appliedGiftCard.code} applied</span>
                    <button type="button" onClick={() => { setAppliedGiftCard(null); setGiftCardInput(''); }} className="underline">
                      Remove
                    </button>
                  </div>
                )}
              </div>
              <p className="mt-4 text-xs text-ink-muted">
                Encrypted checkout · GST invoice available on request [Placeholder].
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
