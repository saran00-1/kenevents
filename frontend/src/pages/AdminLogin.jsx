import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import KensLogo from '../components/KensLogo';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Administration — Kens Events';
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const res = await login(email, password);
    if (!res.success) {
      setError(res.message || 'Invalid credentials');
      return;
    }
    if (res.user?.role !== 'admin') {
      setError('This account does not have administrator access.');
      return;
    }
    localStorage.setItem('adminLoggedIn', 'true');
    navigate('/admin');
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
          <p className="eyebrow-text mb-2">Administration</p>
          <h1 className="font-serif text-3xl font-medium text-ink">Admin access</h1>
          <p className="mt-1.5 text-sm text-ink-secondary">Restricted to authorised Kens Events personnel.</p>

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
              <label htmlFor="ad-email" className="mb-1.5 block text-xs font-medium text-ink">Email address</label>
              <input
                id="ad-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="kens-input"
              />
            </div>
            <div>
              <label htmlFor="ad-pass" className="mb-1.5 block text-xs font-medium text-ink">Password</label>
              <div className="relative">
                <input
                  id="ad-pass"
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
              {loading ? 'Verifying…' : 'Enter console'}
            </button>
          </form>
        </div>
        <div className="mt-6 text-center">
          <Link to="/" className="inline-flex min-h-[44px] items-center gap-1.5 text-xs text-ink-muted hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to website
          </Link>
        </div>
      </div>
    </div>
  );
}
