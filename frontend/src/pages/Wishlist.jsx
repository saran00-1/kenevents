import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { productImage } from '../utils/productImages';

export default function Wishlist() {
  const { wishlist, toggle } = useWishlist();
  const { addToCart, openDrawer } = useCart();
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Wishlist — Kens Events';
  }, []);

  const handleAdd = async (product) => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: '/wishlist' } });
      return;
    }
    const res = await addToCart(product.id, 1);
    if (res?.success) {
      toast.success(`${product.name} moved to bag`);
      toggle(product);
      openDrawer();
    } else {
      toast.error(res?.message || 'Unable to add item');
    }
  };

  return (
    <div className="bg-canvas text-ink">
      <section className="border-b bg-canvas py-14 sm:py-20" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens">
          <p className="eyebrow-text mb-2.5">Saved Collection</p>
          <h1 className="font-serif text-4xl font-normal text-ink sm:text-5xl">Wishlist</h1>
          <p className="mt-2 text-sm text-ink-secondary tabular-nums">
            {wishlist.length} saved {wishlist.length === 1 ? 'piece' : 'pieces'}
          </p>
        </div>
      </section>

      <section className="section-kens bg-canvas">
        <div className="container-kens">
          {wishlist.length === 0 ? (
            <div className="mx-auto max-w-md py-16 text-center">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-line bg-canvas-alt text-ink-muted">
                <Heart className="h-6 w-6" strokeWidth={1.25} />
              </div>
              <h2 className="font-serif text-2xl font-medium text-ink">Your wishlist is empty</h2>
              <p className="mt-2 text-sm text-ink-secondary">
                Save gift hampers and return favours as you browse.
              </p>
              <button type="button" onClick={() => navigate('/shop')} className="btn-primary mt-8">
                Explore boutique
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
              {wishlist.map((product) => {
                const img = product.photo || productImage(product);
                const price = Number(product.sale_price || product.price || 0);
                const hasDiscount =
                  product.sale_price && Number(product.sale_price) < Number(product.price);
                return (
                  <article key={product.id} className="flex flex-col">
                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-canvas-alt">
                      {img ? (
                        <img src={img} alt={product.name} className="h-full w-full object-cover" loading="lazy" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-ink-muted">
                          <ShoppingBag className="h-8 w-8" strokeWidth={1.1} />
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => toggle(product)}
                        aria-label={`Remove ${product.name} from wishlist`}
                        className="absolute right-2 top-2 inline-flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-sm text-ink-secondary hover:text-status-error"
                        style={{ backgroundColor: 'var(--chrome-glass)', borderColor: 'var(--color-border)' }}
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.35} />
                      </button>
                    </div>
                    <div className="flex flex-1 flex-col pt-3.5">
                      <span className="text-[11px] uppercase tracking-[0.1em] text-ink-muted">
                        {product.category}
                      </span>
                      <h2 className="mt-1 font-serif text-lg font-medium text-ink sm:text-xl">
                        {product.name}
                      </h2>
                      <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
                        <span className="text-sm font-medium text-ink">₹{price.toLocaleString('en-IN')}</span>
                        {hasDiscount && (
                          <span className="text-xs text-ink-muted line-through">
                            ₹{Number(product.price).toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={product.stock === 0}
                        onClick={() => handleAdd(product)}
                        className="btn-secondary mt-auto w-full min-h-[40px] py-2 text-xs mt-4"
                      >
                        Move to bag
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

