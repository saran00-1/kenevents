import axios from 'axios';

const STATE_CHANGING = new Set(['post', 'put', 'patch', 'delete']);

// In-memory CSRF token fallback for cross-origin deployments (e.g. Cloudflare Pages -> Railway)
let memoryCsrfToken = '';

export function setCsrfToken(token) {
  if (typeof token === 'string' && token) {
    memoryCsrfToken = token;
  }
}

function readCookie(name) {
  if (typeof document === 'undefined') return '';
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : '';
}

const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '') + '/api',
  withCredentials: true,
  timeout: 60000, // Allow Render free-tier cold start to complete cleanly
  headers: { 'Content-Type': 'application/json' },
});

// Attach CSRF token on state-changing requests (cookie-authenticated sessions)
api.interceptors.request.use((config) => {
  const method = String(config.method || '').toLowerCase();
  if (STATE_CHANGING.has(method)) {
    const csrf = memoryCsrfToken || readCookie('kens_csrf');
    if (csrf) {
      config.headers['X-CSRF-Token'] = csrf;
    }
  }
  return config;
});

// Handle 401 globally without looping on /auth/* requests
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;
    const reqUrl = err.config?.url || '';
    if (status === 401 && !reqUrl.startsWith('/auth/')) {
      window.dispatchEvent(new CustomEvent('kens:auth-expired'));
    }
    return Promise.reject(err);
  }
);

export default api;
