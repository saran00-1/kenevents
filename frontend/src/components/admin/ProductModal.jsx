import { useState, useEffect } from 'react';
import { X, Upload, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';

const BACKEND = (import.meta.env.VITE_API_URL || '').replace(/\/api\/?$/, '').replace(/\/+$/, '');
const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

function resolveUrl(path) {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('blob:') || path.startsWith('data:')) return path;
  return BACKEND + (path.startsWith('/') ? path : `/${path}`);
}

export default function ProductModal({ product, categories = [], onClose, onSaved }) {
  const isEdit = Boolean(product?.id);

  const [form, setForm] = useState({
    name: product?.name || '',
    sku: product?.sku || '',
    category: product?.category || (categories[0]?.name || ''),
    description: product?.description || '',
    price: product?.price ?? '',
    sale_price: product?.sale_price ?? '',
    stock: product?.stock ?? 0,
    low_stock_threshold: product?.low_stock_threshold ?? 5,
    tags: product?.tags || '',
    status: product?.status || 'published',
    is_available: product ? product.is_available !== false : true,
    featured: Boolean(product?.featured),
    bestseller: Boolean(product?.bestseller),
    is_customizable: Boolean(product?.is_customizable),
    customization_fee: product?.customization_fee ?? 0,
    customization_options: product?.customization_options || '',
  });

  const initialExisting = Array.isArray(product?.photos) && product.photos.length
    ? product.photos
    : product?.photo
    ? [product.photo]
    : [];

  const [existingPhotos, setExistingPhotos] = useState(initialExisting);
  const [newFiles, setNewFiles] = useState([]); // [{ file, preview }]
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      newFiles.forEach((f) => URL.revokeObjectURL(f.preview));
    };
  }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleFiles = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const totalCount = existingPhotos.length + newFiles.length + files.length;
    if (totalCount > 8) {
      toast.error('Maximum 8 images allowed per product.');
      return;
    }

    const valid = [];
    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        toast.error(`${file.name} is not a supported image (JPG, PNG, WebP, GIF).`);
        continue;
      }
      if (file.size > MAX_SIZE_BYTES) {
        toast.error(`${file.name} exceeds the 5 MB limit.`);
        continue;
      }
      valid.push({ file, preview: URL.createObjectURL(file) });
    }
    if (valid.length) setNewFiles((prev) => [...prev, ...valid]);
    e.target.value = '';
  };

  const removeExisting = (url) => {
    setExistingPhotos((prev) => prev.filter((u) => u !== url));
  };

  const removeNew = (idx) => {
    setNewFiles((prev) => {
      const target = prev[idx];
      if (target) URL.revokeObjectURL(target.preview);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.category.trim() || form.price === '') {
      toast.error('Name, category, and regular price are required.');
      return;
    }
    if (form.sale_price !== '' && Number(form.sale_price) > Number(form.price)) {
      toast.error('Discount price cannot exceed regular price.');
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name.trim());
      fd.append('sku', form.sku.trim());
      fd.append('category', form.category.trim());
      fd.append('description', form.description);
      fd.append('price', form.price);
      fd.append('sale_price', form.sale_price === '' ? '' : form.sale_price);
      fd.append('stock', String(Math.max(0, parseInt(form.stock, 10) || 0)));
      fd.append('low_stock_threshold', String(Math.max(0, parseInt(form.low_stock_threshold, 10) || 0)));
      fd.append('tags', form.tags);
      fd.append('status', form.status);
      fd.append('is_available', String(form.is_available));
      fd.append('featured', String(form.featured));
      fd.append('bestseller', String(form.bestseller));
      fd.append('is_customizable', String(form.is_customizable));
      fd.append('customization_fee', String(Math.max(0, Number(form.customization_fee || 0) || 0)));
      fd.append('customization_options', form.customization_options || '');

      if (isEdit) {
        fd.append('existing_photos', JSON.stringify(existingPhotos));
      }
      newFiles.forEach(({ file }) => fd.append('photos', file));

      if (isEdit) {
        await api.put(`/products/${product.id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Product updated');
      } else {
        await api.post('/products', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Product created');
      }
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true">
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default"
        style={{ backgroundColor: 'var(--scrim-overlay)' }}
      />
      <div
        className="relative z-10 flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-[8px] border bg-surface shadow-elevated"
        style={{ borderColor: 'var(--color-border)' }}
      >
        <div className="flex items-center justify-between border-b px-6 py-4" style={{ borderColor: 'var(--color-border)' }}>
          <h2 className="font-serif text-2xl font-medium text-ink">
            {isEdit ? 'Edit product' : 'Add new gift'}
          </h2>
          <button type="button" onClick={onClose} className="icon-btn" aria-label="Close">
            <X className="h-5 w-5" strokeWidth={1.35} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Basic info */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-ink">Product name *</label>
              <input required value={form.name} onChange={(e) => set('name', e.target.value)} className="kens-input" />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink">Category *</label>
              <input
                list="kens-categories-list"
                required
                value={form.category}
                onChange={(e) => set('category', e.target.value)}
                placeholder="Select or type category"
                className="kens-input"
              />
              <datalist id="kens-categories-list">
                {categories.map((c) => (
                  <option key={c.id || c.name} value={c.name} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink">SKU</label>
              <input value={form.sku} onChange={(e) => set('sku', e.target.value)} placeholder="e.g. KENS-FRM-001" className="kens-input" />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink">Regular price (₹) *</label>
              <input type="number" step="0.01" min="0" required value={form.price} onChange={(e) => set('price', e.target.value)} className="kens-input tabular-nums" />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink">Discount price (₹)</label>
              <input type="number" step="0.01" min="0" value={form.sale_price} onChange={(e) => set('sale_price', e.target.value)} placeholder="Optional" className="kens-input tabular-nums" />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink">Stock quantity *</label>
              <input type="number" min="0" required value={form.stock} onChange={(e) => set('stock', e.target.value)} className="kens-input tabular-nums" />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink">Low-stock alert threshold</label>
              <input type="number" min="0" value={form.low_stock_threshold} onChange={(e) => set('low_stock_threshold', e.target.value)} className="kens-input tabular-nums" />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-ink">Description</label>
              <textarea rows={3} value={form.description} onChange={(e) => set('description', e.target.value)} className="kens-input resize-none" />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink">Tags (comma separated)</label>
              <input value={form.tags} onChange={(e) => set('tags', e.target.value)} placeholder="wedding, return gift, keepsake" className="kens-input" />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink">Publish status</label>
              <select value={form.status} onChange={(e) => set('status', e.target.value)} className="kens-input cursor-pointer">
                <option value="published">Published (visible in shop)</option>
                <option value="draft">Draft (hidden from shop)</option>
              </select>
            </div>
          </div>

          {/* Toggles */}
          <div className="grid grid-cols-2 gap-3 rounded-[4px] border bg-canvas p-4 sm:grid-cols-4" style={{ borderColor: 'var(--color-border)' }}>
            {[
              { key: 'is_available', label: 'Available' },
              { key: 'featured', label: 'Featured' },
              { key: 'bestseller', label: 'Bestseller' },
              { key: 'is_customizable', label: 'Customisable' },
            ].map(({ key, label }) => (
              <label key={key} className="flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
                <input
                  type="checkbox"
                  checked={Boolean(form[key])}
                  onChange={(e) => set(key, e.target.checked)}
                  className="h-4 w-4 accent-[#166A47]"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>

          {/* Personalisation settings (shown when Customisable enabled) */}
          {form.is_customizable && (
            <div className="grid grid-cols-1 gap-4 rounded-[4px] border bg-canvas p-4 sm:grid-cols-2" style={{ borderColor: 'var(--color-border)' }}>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink">Additional customisation fee (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.customization_fee}
                  onChange={(e) => set('customization_fee', e.target.value)}
                  className="kens-input min-h-[40px] py-1.5 tabular-nums"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink">Customisation options note</label>
                <input
                  value={form.customization_options}
                  onChange={(e) => set('customization_options', e.target.value)}
                  placeholder="e.g. Name engraving, photo print"
                  className="kens-input min-h-[40px] py-1.5"
                />
              </div>
            </div>
          )}

          {/* Multiple Image Upload */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-medium text-ink">Product images (up to 8, max 5 MB each)</label>
              <span className="text-[11px] text-ink-muted tabular-nums">
                {existingPhotos.length + newFiles.length}/8
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {existingPhotos.map((url, idx) => (
                <div key={url} className="group relative aspect-square overflow-hidden rounded-[4px] border bg-canvas-alt" style={{ borderColor: 'var(--color-border)' }}>
                  <img
                    src={resolveUrl(url)}
                    alt={`Product ${idx + 1}`}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  {idx === 0 && (
                    <span className="absolute left-1.5 top-1.5 rounded-[2px] bg-black/70 px-1.5 py-0.5 text-[9px] font-medium text-white">
                      Cover
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => removeExisting(url)}
                    aria-label="Remove image"
                    className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white hover:bg-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}

              {newFiles.map((item, idx) => (
                <div key={item.preview} className="group relative aspect-square overflow-hidden rounded-[4px] border border-brand bg-canvas-alt">
                  <img src={item.preview} alt="New upload preview" className="h-full w-full object-cover" />
                  <span className="absolute left-1.5 top-1.5 rounded-[2px] bg-brand px-1.5 py-0.5 text-[9px] font-medium text-brand-ink">
                    New
                  </span>
                  <button
                    type="button"
                    onClick={() => removeNew(idx)}
                    aria-label="Remove new image"
                    className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white hover:bg-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}

              {existingPhotos.length + newFiles.length < 8 && (
                <label
                  className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-[4px] border border-dashed bg-canvas text-center transition-colors hover:border-brand"
                  style={{ borderColor: 'var(--color-border-strong)' }}
                >
                  <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleFiles} className="hidden" />
                  <Upload className="mb-1.5 h-5 w-5 text-ink-muted" strokeWidth={1.35} />
                  <span className="text-[11px] font-medium text-ink-secondary">Upload</span>
                </label>
              )}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end" style={{ borderColor: 'var(--color-border)' }}>
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
