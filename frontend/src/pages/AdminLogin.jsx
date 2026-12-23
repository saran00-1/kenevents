import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import KensLogo from '../components/KensLogo';

export default function AdminLogin() {
  const [error, setError] = useState('');
  const { loginWithGoogle, isLoggedIn, isAdmin, authLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Administration — Kens Events';
  }, []);

  useEffect(() => {
    if (!authLoading && isLoggedIn && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [authLoading, isLoggedIn, isAdmin, navigate]);

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('');
    const res = await loginWithGoogle(credentialResponse?.credential);
    if (!res.success) {
      setError(res.message || 'Google sign-in failed.');
      return;
    }
    if (res.user?.role !== 'admin' && res.user?.role !== 'super_admin') {
      setError('This Google account does not have administrator access.');
      return;
    }
    navigate('/admin', { replace: true });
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
          <p className="mt-1.5 text-sm text-ink-secondary">
            Restricted to approved Kens Events administrator Google accounts.
          </p>

          <div className="mt-6 space-y-4">
            {error && (
              <div
                role="alert"
                className="rounded-[4px] border px-4 py-3 text-xs"
                style={{ backgroundColor: 'var(--color-error-bg)', color: 'var(--color-error)', borderColor: 'var(--color-error)' }}
              >
                {error}
              </div>
            )}
            <div className="flex justify-center pt-2">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => setError('Google sign-in was cancelled or failed.')}
                theme="outline"
                size="large"
                shape="rectangular"
                text="signin_with"
              />
            </div>
            <p className="text-center text-xs text-ink-muted">
              Administrator role is verified server-side on every request.
            </p>
          </div>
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
