import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import KensLogo from '../components/KensLogo';

export default function RetailerLogin() {
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ email: '', password: '' });
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Partner Portal — Kens Events';
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await login(form.email, form.password);
    setLoading(false);
    if (res.success && res.user.role === 'admin') navigate('/admin');
    else if (res.success) setError('This account does not have partner access.');
    else setError(res.message || 'Unable to sign in.');
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-canvas px-4 py-12">
      <div className="w-full max-w-[440px]">
        <div className="mb-8 text-center">
          <Link to="/" className="inline-flex justify-center">
            <KensLogo />
          </Link>
        </div>
        <div className="rounded-[6px] border bg-surface p-7 sm:p-9" style={{ borderColor: 'var(--color-border)' }}>
          <p className="eyebrow-text mb-2">Partner Portal</p>
          <h1 className="font-serif text-3xl font-medium text-ink">Sign in to manage</h1>
          <p className="mt-1.5 text-sm text-ink-secondary">Authorised partner &amp; team access.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div
                role="alert"
                className="rounded-[4px] border px-4 py-3 text-xs"
                style={{ backgroundColor: 'var(--color-error-bg)', color: 'var(--color-error)', borderColor: 'var(--color-error)' }}
              >
                {error}
              </div>
            )}
            <div>
              <label htmlFor="rt-email" className="mb-1.5 block text-xs font-medium text-ink">Email address</label>
              <input
                id="rt-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                className="kens-input"
              />
            </div>
            <div>
              <label htmlFor="rt-pass" className="mb-1.5 block text-xs font-medium text-ink">Password</label>
              <div className="relative">
                <input
                  id="rt-pass"
                  type={showPass ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  className="kens-input pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted hover:text-ink"
                >
                  {showPass ? <EyeOff className="h-4 w-4" strokeWidth={1.4} /> : <Eye className="h-4 w-4" strokeWidth={1.4} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary mt-2 w-full">
              {loading ? 'Signing in…' : 'Enter portal'}
            </button>
          </form>
        </div>
        <div className="mt-6 flex items-center justify-center gap-6 text-xs text-ink-muted">
          <Link to="/login" className="hover:text-ink">Customer login</Link>
          <Link to="/" className="inline-flex items-center gap-1 hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> Home
          </Link>
        </div>
      </div>
    </div>
  );
}
