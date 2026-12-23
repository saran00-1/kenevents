import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import KensLogo from '../components/KensLogo';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

export default function CustomerLogin() {
  const [error, setError] = useState('');
  const { loginWithGoogle, isLoggedIn, isAdmin, authLoading, loading } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const rawFrom = location.state?.from;
  const from =
    rawFrom && !['/login', '/customer-login', '/retailer-login', '/admin-login'].includes(rawFrom)
      ? rawFrom
      : '/customer-dashboard';

  useEffect(() => {
    document.title = 'Sign In — Kens Events';
  }, []);

  // Redirect authenticated users straight away — never show login screen again
  useEffect(() => {
    if (!authLoading && isLoggedIn) {
      navigate(isAdmin ? '/admin' : from, { replace: true });
    }
  }, [authLoading, isLoggedIn, isAdmin, from, navigate]);

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('');
    if (!credentialResponse?.credential) {
      setError('Google did not return a sign-in credential. Please try again.');
      return;
    }
    const res = await loginWithGoogle(credentialResponse.credential);
    if (res.success) {
      toast.success(`Welcome, ${res.user.name}`);
      navigate(res.user.role === 'admin' ? '/admin' : from, { replace: true });
    } else {
      setError(res.message || 'Google sign-in failed. Please try again.');
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-4">
        <KensLogo />
        <div
          className="mt-6 h-5 w-5 animate-spin rounded-full border-2 border-line border-t-brand"
          role="status"
          aria-label="Checking session"
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-canvas px-4 py-12">
      <div className="w-full max-w-[440px]">
        <div className="mb-8 text-center">
          <Link to="/" className="inline-flex justify-center">
            <KensLogo />
          </Link>
        </div>

        <div
          className="rounded-[6px] border bg-surface p-7 text-center sm:p-9"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <p className="eyebrow-text mb-2">Account Access</p>
          <h1 className="font-serif text-3xl font-medium text-ink">
            Sign in to Kens Events
          </h1>
          <p className="mx-auto mt-2.5 max-w-xs text-sm leading-relaxed text-ink-secondary">
            Continue securely with your Google account to manage event enquiries, gift orders, and your wishlist.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-[4px] border px-4 py-3 text-left text-xs leading-relaxed"
              style={{
                backgroundColor: 'var(--color-error-bg)',
                color: 'var(--color-error)',
                borderColor: 'var(--color-error)',
              }}
            >
              {error}
            </div>
          )}

          {/* Google OAuth 2.0 Only */}
          <div className="mt-8 flex flex-col items-center gap-3">
            {GOOGLE_CLIENT_ID ? (
              <div className="flex w-full justify-center">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => setError('Google sign-in was cancelled or failed. Please try again.')}
                  theme={isDark ? 'filled_black' : 'outline'}
                  size="large"
                  shape="rectangular"
                  text="continue_with"
                  width="320"
                />
              </div>
            ) : (
              <p className="text-xs text-status-error">
                Google OAuth Client ID is missing. Add <code>VITE_GOOGLE_CLIENT_ID</code> to your <code>.env</code> file.
              </p>
            )}

            {loading && (
              <p className="text-xs text-ink-muted">Signing you in…</p>
            )}
          </div>

          <p className="mt-7 text-[11px] leading-relaxed text-ink-muted">
            Your session stays active securely on this device until you choose to sign out.
          </p>
        </div>

        <div className="mt-6 text-center">
          <Link to="/" className="inline-flex min-h-[44px] items-center gap-1.5 text-xs text-ink-muted hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.4} />
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
