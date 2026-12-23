import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Search, Check, Package, ArrowLeft } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { productImage } from '../utils/productImages';

const STATUS_STEPS = [
  { key: 'placed', label: 'Order Placed', desc: 'Your order has been received.' },
  { key: 'processing', label: 'Preparing', desc: 'Curating and wrapping your items.' },
  { key: 'shipped', label: 'Dispatched', desc: 'Handed to our delivery partner.' },
  { key: 'out_for_delivery', label: 'Out for Delivery', desc: 'Arriving at your address.' },
  { key: 'delivered', label: 'Delivered', desc: 'Order safely received.' },
];

export default function TrackOrder() {
  const { code } = useParams();
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const [searchCode, setSearchCode] = useState(code || '');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Track Order — Kens Events';
  }, []);

  const fetchOrder = async (c) => {
    if (!c?.trim()) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/orders/${c.trim()}`);
      setOrder(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'No order matched that code. Please verify and try again.');
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (code && isLoggedIn) fetchOrder(code);
  }, [code, isLoggedIn]);

  const currentStep = order ? STATUS_STEPS.findIndex((s) => s.key === order.order_status) : -1;

  if (!isLoggedIn) {
    return (
      <div className="section-kens bg-canvas">
        <div className="container-kens-narrow text-center py-12">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-line bg-canvas-alt text-ink-muted">
            <Package className="h-6 w-6" strokeWidth={1.25} />
          </div>
          <h1 className="font-serif text-3xl font-medium text-ink">Sign in to track orders</h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Order tracking protects your delivery address and purchase details.
          </p>
          <button
            type="button"
            onClick={() => navigate('/login', { state: { from: code ? `/track/${code}` : '/track' } })}
            className="btn-primary mt-8"
          >
            Sign in
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-canvas py-12 pb-24 sm:py-16">
      <div className="container-kens-narrow">
        <p className="eyebrow-text mb-2 text-center">Delivery Tracking</p>
        <h1 className="mb-10 text-center font-serif text-4xl font-normal text-ink sm:text-5xl">
          Track your order
        </h1>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchOrder(searchCode);
          }}
          className="mb-8 rounded-[6px] border bg-surface p-5 sm:p-6"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <label htmlFor="track-input" className="mb-2 block text-xs font-medium text-ink">
            Order reference code
          </label>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <input
              id="track-input"
              value={searchCode}
              onChange={(e) => setSearchCode(e.target.value.toUpperCase())}
              placeholder="e.g. ORD12345678"
              className="kens-input flex-1 tabular-nums"
            />
            <button type="submit" disabled={loading} className="btn-primary whitespace-nowrap">
              <Search className="h-4 w-4" strokeWidth={1.4} />
              {loading ? 'Checking…' : 'Track'}
            </button>
          </div>
          {error && (
            <p role="alert" className="mt-3 text-xs text-status-error">
              {error}
            </p>
          )}
        </form>

        {order && (
          <div className="space-y-6">
            <section className="rounded-[6px] border bg-surface p-6" style={{ borderColor: 'var(--color-border)' }}>
              <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-5" style={{ borderColor: 'var(--color-border)' }}>
                <div>
                  <p className="eyebrow-text">Order Code</p>
                  <p className="mt-1 font-serif text-2xl font-medium text-ink tabular-nums">{order.order_code}</p>
                </div>
                <span
                  className="rounded-[2px] px-3 py-1 text-xs font-medium capitalize"
                  style={{ backgroundColor: 'var(--color-brand-soft)', color: 'var(--color-brand)' }}
                >
                  {order.order_status?.replace(/_/g, ' ')}
                </span>
              </div>
              <dl className="mt-5 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
                <div>
                  <dt className="text-xs text-ink-muted">Placed on</dt>
                  <dd className="mt-0.5 font-medium text-ink tabular-nums">
                    {new Date(order.created_at).toLocaleDateString('en-IN')}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">Total</dt>
                  <dd className="mt-0.5 font-medium text-ink tabular-nums">
                    ₹{Number(order.final_amount || 0).toLocaleString('en-IN')}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">Payment</dt>
                  <dd className="mt-0.5 font-medium capitalize text-ink">{order.payment_status}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">Estimated</dt>
                  <dd className="mt-0.5 font-medium text-ink tabular-nums">
                    {order.estimated_date
                      ? new Date(order.estimated_date).toLocaleDateString('en-IN')
                      : '3–5 business days'}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Timeline */}
            <section className="rounded-[6px] border bg-surface p-6" style={{ borderColor: 'var(--color-border)' }}>
              <h2 className="mb-6 font-serif text-2xl font-medium text-ink">Status timeline</h2>
              <ol className="space-y-0">
                {STATUS_STEPS.map((st, idx) => {
                  const done = idx <= currentStep;
                  const active = idx === currentStep;
                  return (
                    <li key={st.key} className="flex gap-4 pb-6 last:pb-0">
                      <div className="flex flex-col items-center">
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs ${
                            done
                              ? 'border-brand bg-brand text-brand-ink'
                              : 'border-line-strong bg-canvas text-ink-muted'
                          }`}
                        >
                          {done ? <Check className="h-3.5 w-3.5" strokeWidth={2} /> : idx + 1}
                        </span>
                        {idx < STATUS_STEPS.length - 1 && (
                          <span
                            className="mt-1 w-px flex-1"
                            style={{
                              minHeight: '22px',
                              backgroundColor: done ? 'var(--color-brand)' : 'var(--color-border)',
                            }}
                          />
                        )}
                      </div>
                      <div className="pt-0.5">
                        <p className={`text-sm font-medium ${active ? 'text-brand' : done ? 'text-ink' : 'text-ink-muted'}`}>
                          {st.label}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-secondary">{st.desc}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>

            {order.items?.length > 0 && (
              <section className="rounded-[6px] border bg-surface p-6" style={{ borderColor: 'var(--color-border)' }}>
                <h2 className="mb-4 font-serif text-2xl font-medium text-ink">Items</h2>
                <ul className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                  {order.items.map((item) => {
                    const img = item.photo || productImage(item);
                    return (
                      <li key={item.id} className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0">
                        <div className="h-14 w-12 flex-shrink-0 overflow-hidden rounded-[2px] bg-canvas-alt">
                          {img && <img src={img} alt={item.name} className="h-full w-full object-cover" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-ink">{item.name}</p>
                          <p className="text-xs text-ink-muted tabular-nums">Qty {item.quantity}</p>
                        </div>
                        <span className="text-sm font-medium text-ink tabular-nums">
                          ₹{(Number(item.price) * Number(item.quantity)).toLocaleString('en-IN')}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            <section className="rounded-[6px] border bg-surface p-6 text-sm text-ink-secondary" style={{ borderColor: 'var(--color-border)' }}>
              <h2 className="mb-2 font-serif text-2xl font-medium text-ink">Delivery address</h2>
              <p className="font-medium text-ink">{order.delivery_name}</p>
              <p>{order.delivery_address}</p>
              <p>{order.delivery_city} – {order.delivery_pincode}</p>
              <p className="mt-1 tabular-nums">{order.delivery_phone}</p>
            </section>
          </div>
        )}

        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => navigate('/customer-dashboard')}
            className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-ink-secondary hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.4} />
            Back to my account
          </button>
        </div>
      </div>
    </div>
  );
}
