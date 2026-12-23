import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Upload, Check, ShoppingBag, ArrowRight, RotateCcw, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { productImage } from '../utils/productImages';

const BACKEND = (import.meta.env.VITE_API_URL || '').replace(/\/api$/, '');
const resolveMedia = (url) => {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:')) return url;
  return BACKEND + url;
};

const FONTS = [
  { id: 'serif', label: 'Editorial Serif', css: '"Cormorant Garamond", Georgia, serif' },
  { id: 'sans', label: 'Modern Sans', css: 'Inter, system-ui, sans-serif' },
  { id: 'italic', label: 'Classic Italic', css: '"Cormorant Garamond", Georgia, serif', italic: true },
];

const COLORS = [
  { id: 'emerald', label: 'Emerald', bg: '#0E3B28', fg: '#F4F1EA', accent: '#D1B883' },
  { id: 'ivory', label: 'Warm Ivory', bg: '#FAF8F4', fg: '#1A1D1B', accent: '#8A6D3B' },
  { id: 'obsidian', label: 'Obsidian', bg: '#101412', fg: '#F4F1EA', accent: '#D1B883' },
  { id: 'rose', label: 'Muted Rose', bg: '#3E2528', fg: '#FAF8F4', accent: '#E5C89A' },
];

const DESIGNS = [
  { id: 'minimal', label: 'Minimal Frame' },
  { id: 'crest', label: 'Monogram Crest' },
  { id: 'botanical', label: 'Hairline Border' },
];

export default function PersonalisedGiftCreator() {
  const { addToCart, openDrawer } = useCart();
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [selectedId, setSelectedId] = useState(searchParams.get('product') || '');

  const [recipientName, setRecipientName] = useState('');
  const [message, setMessage] = useState('');
  const [fontId, setFontId] = useState('serif');
  const [colorId, setColorId] = useState('emerald');
  const [designId, setDesignId] = useState('minimal');
  const [uploadedUrl, setUploadedUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    document.title = 'Create Your Personalised Gift — Kens Events';
  }, []);

  useEffect(() => {
    api
      .get('/products')
      .then(({ data }) => {
        const list = (data.data || []).filter((p) => p.is_customizable || p.is_customizable === 1);
        const all = list.length ? list : data.data || [];
        setProducts(all);
        if (!selectedId && all.length) setSelectedId(String(all[0].id));
      })
      .catch(() => setProducts([]))
      .finally(() => setLoadingProducts(false));
  }, []);

  const selectedProduct = useMemo(
    () => products.find((p) => String(p.id) === String(selectedId)) || null,
    [products, selectedId]
  );

  const selectedFont = FONTS.find((f) => f.id === fontId) || FONTS[0];
  const selectedColor = COLORS.find((c) => c.id === colorId) || COLORS[0];
  const customFee = Number(selectedProduct?.customization_fee || 0);
  const basePrice = Number(selectedProduct?.sale_price || selectedProduct?.price || 0);
  const unitTotal = basePrice + customFee;
  const grandTotal = unitTotal * quantity;
  const outOfStock = selectedProduct && (Number(selectedProduct.stock) <= 0 || selectedProduct.is_available === false);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!isLoggedIn) {
      toast('Please sign in with Google to upload your custom photo.');
      navigate('/login', { state: { from: '/personalised-gifts' } });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Please choose an image smaller than 5 MB.');
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('photo', file);
      const { data } = await api.post('/products/customization-upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setUploadedUrl(data.data.url);
      toast.success('Photo uploaded');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleAddToBag = async () => {
    if (!selectedProduct) return toast.error('Select a gift first');
    if (outOfStock) return toast.error('Selected gift is currently unavailable');
    if (!recipientName.trim()) return toast.error('Please enter the recipient name');
    if (!isLoggedIn) {
      navigate('/login', { state: { from: `/personalised-gifts?product=${selectedProduct.id}` } });
      return;
    }

    setAdding(true);
    const customizationPayload = JSON.stringify({
      recipientName: recipientName.trim(),
      message: message.trim(),
      font: selectedFont.label,
      color: selectedColor.label,
      design: DESIGNS.find((d) => d.id === designId)?.label || 'Minimal Frame',
      imageUrl: uploadedUrl || null,
      fee: customFee,
    });

    const res = await addToCart(selectedProduct.id, quantity, customizationPayload);
    setAdding(false);
    if (res?.success) {
      toast.success('Personalised gift added to your bag');
      openDrawer();
    } else {
      toast.error(res?.message || 'Could not add to bag');
    }
  };

  const reset = () => {
    setRecipientName('');
    setMessage('');
    setFontId('serif');
    setColorId('emerald');
    setDesignId('minimal');
    setUploadedUrl('');
    setQuantity(1);
  };

  const productImg = selectedProduct ? resolveMedia(selectedProduct.photo) || productImage(selectedProduct) : null;

  return (
    <div className="bg-canvas text-ink">
      <section className="border-b bg-canvas py-14 sm:py-20" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens">
          <p className="eyebrow-text mb-2.5">Personalised Studio</p>
          <h1 className="font-serif text-4xl font-normal leading-tight text-ink sm:text-5xl">
            Create Your Personalised Gift
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary">
            Choose a gift piece, compose your dedication, pick typography and palette, and preview every detail before adding to your bag.
          </p>
        </div>
      </section>

      <section className="section-kens bg-canvas pb-28">
        <div className="container-kens grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Live Preview (Left / Sticky Desktop) */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 space-y-5">
              <div
                className="relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-[6px] border p-7 transition-colors duration-300"
                style={{
                  backgroundColor: selectedColor.bg,
                  color: selectedColor.fg,
                  borderColor: selectedColor.accent,
                }}
              >
                {/* Design border overlay */}
                {designId === 'botanical' && (
                  <div
                    className="pointer-events-none absolute inset-3 rounded-[4px] border"
                    style={{ borderColor: selectedColor.accent, opacity: 0.45 }}
                  />
                )}
                {designId === 'crest' && (
                  <div
                    className="pointer-events-none absolute right-6 top-6 flex h-9 w-9 items-center justify-center rounded-full border font-serif text-sm"
                    style={{ borderColor: selectedColor.accent, color: selectedColor.accent }}
                  >
                    K
                  </div>
                )}

                <div className="relative z-10">
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em]" style={{ color: selectedColor.accent }}>
                    {selectedProduct?.name || 'Personalised Keepsake'}
                  </p>
                </div>

                {/* Image preview */}
                <div className="relative z-10 mx-auto my-4 aspect-[4/3] w-full max-w-[260px] overflow-hidden rounded-[4px] border" style={{ borderColor: `${selectedColor.accent}55` }}>
                  {uploadedUrl ? (
                    <img src={resolveMedia(uploadedUrl)} alt="Your upload" className="h-full w-full object-cover" />
                  ) : productImg ? (
                    <img src={productImg} alt={selectedProduct?.name || 'Gift'} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center opacity-50">
                      <Sparkles className="h-8 w-8" />
                    </div>
                  )}
                </div>

                <div className="relative z-10 text-center">
                  <p
                    className="text-2xl leading-snug sm:text-3xl"
                    style={{
                      fontFamily: selectedFont.css,
                      fontStyle: selectedFont.italic ? 'italic' : 'normal',
                    }}
                  >
                    {recipientName.trim() || 'Recipient Name'}
                  </p>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed opacity-85">
                    {message.trim() || 'Your personal dedication message appears here.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span>Live preview · Final print checked by our team</span>
                <button type="button" onClick={reset} className="inline-flex items-center gap-1 underline hover:text-ink">
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              </div>
            </div>
          </div>

          {/* Customiser Controls (Right) */}
          <div className="space-y-8 lg:col-span-7">
            {/* 1. Product */}
            <div className="rounded-[6px] border bg-surface p-6" style={{ borderColor: 'var(--color-border)' }}>
              <h2 className="font-serif text-2xl font-medium text-ink">1. Select gift piece</h2>
              {loadingProducts ? (
                <div className="mt-4 h-24 skeleton rounded-[4px]" />
              ) : products.length === 0 ? (
                <p className="mt-4 text-sm text-ink-muted">No customisable products are currently published.</p>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {products.map((p) => {
                    const active = String(p.id) === String(selectedId);
                    const pImg = resolveMedia(p.photo) || productImage(p);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedId(String(p.id))}
                        className={`flex items-center gap-3 rounded-[4px] border p-3 text-left transition-colors ${
                          active ? 'border-brand bg-brand-soft' : 'bg-canvas hover:border-line-strong'
                        }`}
                        style={{ borderColor: active ? 'var(--color-brand)' : 'var(--color-border)' }}
                      >
                        <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-[2px] bg-canvas-alt">
                          {pImg && <img src={pImg} alt={p.name} className="h-full w-full object-cover" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-ink">{p.name}</p>
                          <p className="text-xs text-ink-muted tabular-nums">
                            ₹{Number(p.sale_price || p.price).toLocaleString('en-IN')}
                            {Number(p.customization_fee) > 0 ? ` + ₹${Number(p.customization_fee)} custom` : ''}
                          </p>
                        </div>
                        {active && <Check className="h-4 w-4 text-brand" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 2. Dedication */}
            <div className="rounded-[6px] border bg-surface p-6 space-y-4" style={{ borderColor: 'var(--color-border)' }}>
              <h2 className="font-serif text-2xl font-medium text-ink">2. Recipient &amp; dedication</h2>
              <div>
                <label htmlFor="pg-name" className="mb-1.5 block text-xs font-medium text-ink">Recipient name *</label>
                <input
                  id="pg-name"
                  maxLength={60}
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="e.g. Kavya & Arjun"
                  className="kens-input"
                />
              </div>
              <div>
                <label htmlFor="pg-msg" className="mb-1.5 block text-xs font-medium text-ink">Personal message</label>
                <textarea
                  id="pg-msg"
                  rows={3}
                  maxLength={220}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write a note, date, or greeting to include…"
                  className="kens-input resize-none"
                />
                <p className="mt-1 text-right text-[11px] text-ink-muted tabular-nums">{message.length}/220</p>
              </div>
            </div>

            {/* 3. Style options */}
            <div className="rounded-[6px] border bg-surface p-6 space-y-5" style={{ borderColor: 'var(--color-border)' }}>
              <h2 className="font-serif text-2xl font-medium text-ink">3. Typography, palette &amp; style</h2>

              <div>
                <p className="mb-2 text-xs font-medium text-ink-secondary">Font style</p>
                <div className="flex flex-wrap gap-2">
                  {FONTS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFontId(f.id)}
                      className={`min-h-[40px] rounded-[2px] border px-4 text-xs font-medium transition-colors ${
                        fontId === f.id ? 'border-brand bg-brand-soft text-brand' : 'text-ink-secondary hover:text-ink'
                      }`}
                      style={{ borderColor: fontId === f.id ? 'var(--color-brand)' : 'var(--color-border-strong)' }}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium text-ink-secondary">Palette</p>
                <div className="flex flex-wrap gap-2.5">
                  {COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setColorId(c.id)}
                      className={`inline-flex min-h-[40px] items-center gap-2 rounded-[2px] border px-3.5 text-xs font-medium ${
                        colorId === c.id ? 'border-brand bg-brand-soft text-brand' : 'text-ink-secondary'
                      }`}
                      style={{ borderColor: colorId === c.id ? 'var(--color-brand)' : 'var(--color-border-strong)' }}
                    >
                      <span className="h-3.5 w-3.5 rounded-full border border-black/15" style={{ backgroundColor: c.bg }} />
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium text-ink-secondary">Design option</p>
                <div className="flex flex-wrap gap-2">
                  {DESIGNS.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDesignId(d.id)}
                      className={`min-h-[40px] rounded-[2px] border px-4 text-xs font-medium ${
                        designId === d.id ? 'border-brand bg-brand-soft text-brand' : 'text-ink-secondary'
                      }`}
                      style={{ borderColor: designId === d.id ? 'var(--color-brand)' : 'var(--color-border-strong)' }}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium text-ink-secondary">Upload custom photo (optional)</p>
                <label
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-[4px] border border-dashed bg-canvas px-4 py-5 text-xs font-medium text-ink-secondary transition-colors hover:border-brand"
                  style={{ borderColor: 'var(--color-border-strong)' }}
                >
                  <Upload className="h-4 w-4" strokeWidth={1.4} />
                  <span>{uploading ? 'Uploading…' : uploadedUrl ? 'Replace uploaded photo' : 'Choose JPG/PNG (max 5 MB)'}</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleImageUpload} />
                </label>
              </div>
            </div>

            {/* Pricing Summary + Add to Bag */}
            <div className="rounded-[6px] border bg-surface p-6" style={{ borderColor: 'var(--color-border)' }}>
              <dl className="space-y-2 border-b pb-4 text-sm" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex justify-between text-ink-secondary">
                  <dt>Base gift price</dt>
                  <dd className="tabular-nums text-ink">₹{basePrice.toLocaleString('en-IN')}</dd>
                </div>
                <div className="flex justify-between text-ink-secondary">
                  <dt>Personalisation charge</dt>
                  <dd className="tabular-nums text-ink">{customFee > 0 ? `₹${customFee.toLocaleString('en-IN')}` : 'Complimentary'}</dd>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <dt className="text-ink-secondary">Quantity</dt>
                  <dd>
                    <input
                      type="number"
                      min="1"
                      max={selectedProduct?.stock || 50}
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                      className="kens-input min-h-[40px] w-24 py-1.5 text-center tabular-nums"
                    />
                  </dd>
                </div>
              </dl>

              <div className="my-4 flex items-baseline justify-between">
                <span className="text-sm font-medium text-ink">Total</span>
                <span className="font-serif text-3xl font-medium text-ink tabular-nums">
                  ₹{grandTotal.toLocaleString('en-IN')}
                </span>
              </div>

              <button
                type="button"
                disabled={adding || outOfStock || !selectedProduct}
                onClick={handleAddToBag}
                className="btn-primary w-full"
              >
                <ShoppingBag className="h-4 w-4" strokeWidth={1.4} />
                {adding ? 'Adding to bag…' : outOfStock ? 'Currently unavailable' : 'Add personalised gift to bag'}
                {!adding && !outOfStock && <ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
