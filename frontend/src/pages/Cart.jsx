import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, ArrowRight, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { productImage } from '../utils/productImages';

export default function Cart() {
  const { items, total, removeFromCart, clearCart } = useCart();
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState('');

  useEffect(() => {
    document.title = 'Your Bag — Kens Events';
  }, []);

  const deliveryFee = total >= 999 ? 0 : 80;
  const finalTotal = Math.max(0, total - discount + deliveryFee);

  const applyCoupon = async () => {
    const code = coupon.trim().toUpperCase();
    if (!code) return;
    try {
      const { data } = await api.post('/coupons/validate', { code, subtotal: total });
      if (data?.success && data?.data) {
        setDiscount(Number(data.data.discount || 0));
        setCouponApplied(data.data.code);
        toast.success(`Coupon ${data.data.code} applied`);
      }
    } catch (err) {
      setDiscount(0);
      setCouponApplied('');
      toast.error(err.response?.data?.message || 'Invalid or expired coupon code.');
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="section-kens bg-canvas">
        <div className="container-kens-narrow text-center py-12">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-line bg-canvas-alt text-ink-muted">
            <ShoppingBag className="h-6 w-6" strokeWidth={1.25} />
          </div>
          <h1 className="font-serif text-3xl font-medium text-ink">Sign in to view your bag</h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Your saved gifts, orders, and GST invoices are tied to your account.
          </p>
          <button
            type="button"
            onClick={() => navigate('/login', { state: { from: '/cart' } })}
            className="btn-primary mt-8"
          >
            Sign in
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="section-kens bg-canvas">
        <div className="container-kens-narrow text-center py-12">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-line bg-canvas-alt text-ink-muted">
            <ShoppingBag className="h-6 w-6" strokeWidth={1.25} />
          </div>
          <h1 className="font-serif text-3xl font-medium text-ink">Your bag is currently empty</h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Explore curated hampers, frames, and return gifts in our boutique.
          </p>
          <button type="button" onClick={() => navigate('/shop')} className="btn-primary mt-8">
            Explore boutique
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-canvas py-12 pb-28 sm:py-16 lg:pb-24">
      <div className="container-kens">
        <p className="eyebrow-text mb-2">Gift Boutique</p>
        <div className="mb-10 flex items-end justify-between border-b pb-6" style={{ borderColor: 'var(--color-border)' }}>
          <h1 className="font-serif text-4xl font-normal text-ink sm:text-5xl">Your Bag</h1>
          <button
            type="button"
            onClick={() => {
              clearCart();
              toast.success('Bag cleared');
            }}
            className="text-xs text-ink-muted underline hover:text-status-error"
          >
            Clear bag
          </button>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Items */}
          <ul className="divide-y border-b lg:col-span-8" style={{ borderColor: 'var(--color-border)' }}>
            {items.map((item) => {
              const price = Number(item.sale_price || item.price || 0);
              const img = item.photo || productImage(item);
              return (
                <li key={item.id} className="flex gap-5 py-6 first:pt-0">
                  <div className="h-28 w-24 flex-shrink-0 overflow-hidden rounded-[2px] bg-canvas-alt">
                    {img ? (
                      <img src={img} alt={item.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-ink-muted">
                        <ShoppingBag className="h-5 w-5" strokeWidth={1.2} />
                      </div>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <h2 className="font-serif text-xl font-medium text-ink sm:text-2xl">{item.name}</h2>
                        <span className="font-serif text-xl font-medium text-ink tabular-nums">
                          ₹{(price * Number(item.quantity || 1)).toLocaleString('en-IN')}
                        </span>
                      </div>
                      {item.customization && (
                        <p className="mt-1 text-xs text-ink-secondary">Personalisation: {item.customization}</p>
                      )}
                      <p className="mt-1.5 text-xs text-ink-muted tabular-nums">
                        ₹{price.toLocaleString('en-IN')} × {item.quantity}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 self-start text-xs text-ink-muted transition-colors hover:text-status-error"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.35} />
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Summary */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-[6px] border bg-surface p-6 sm:p-7" style={{ borderColor: 'var(--color-border)' }}>
              <h2 className="font-serif text-2xl font-medium text-ink">Order summary</h2>

              <dl className="mt-5 space-y-3 border-b pb-5 text-sm" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex justify-between text-ink-secondary">
                  <dt>Subtotal ({items.length} items)</dt>
                  <dd className="tabular-nums text-ink">₹{Number(total).toLocaleString('en-IN')}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-status-success">
                    <dt>Discount ({couponApplied})</dt>
                    <dd className="tabular-nums">-₹{Math.round(discount).toLocaleString('en-IN')}</dd>
                  </div>
                )}
                <div className="flex justify-between text-ink-secondary">
                  <dt>Delivery</dt>
                  <dd className={`tabular-nums ${deliveryFee === 0 ? 'text-status-success' : 'text-ink'}`}>
                    {deliveryFee === 0 ? 'Complimentary' : `₹${deliveryFee}`}
                  </dd>
                </div>
                {deliveryFee > 0 && (
                  <p className="text-xs text-ink-muted">
                    Complimentary delivery on orders of ₹999 or above.
                  </p>
                )}
              </dl>

              <div className="my-5 flex items-baseline justify-between">
                <span className="text-sm font-medium text-ink">Total</span>
                <span className="font-serif text-3xl font-medium text-ink tabular-nums">
                  ₹{Math.round(finalTotal).toLocaleString('en-IN')}
                </span>
              </div>

              {!couponApplied ? (
                <div className="mb-5 flex gap-2">
                  <label htmlFor="cart-coupon" className="sr-only">Coupon code</label>
                  <input
                    id="cart-coupon"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    placeholder="Coupon code"
                    className="kens-input flex-1"
                  />
                  <button type="button" onClick={applyCoupon} className="btn-secondary px-5">
                    Apply
                  </button>
                </div>
              ) : (
                <div
                  className="mb-5 flex items-center justify-between rounded-[2px] px-3.5 py-2.5 text-xs font-medium"
                  style={{ backgroundColor: 'var(--color-brand-soft)', color: 'var(--color-brand)' }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5" /> {couponApplied} applied
                  </span>
                  <button
                    type="button"
                    aria-label="Remove coupon"
                    onClick={() => {
                      setDiscount(0);
                      setCouponApplied('');
                      setCoupon('');
                    }}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() =>
                  navigate('/checkout', {
                    state: { total: finalTotal, discount, deliveryFee, coupon: couponApplied },
                  })
                }
                className="btn-primary w-full"
              >
                Proceed to checkout
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="mt-3 w-full py-2 text-xs text-ink-muted underline hover:text-ink"
              >
                Continue browsing gifts
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
