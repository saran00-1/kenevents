// In dev the Vite proxy handles /uploads → backend.
// In production set VITE_API_URL to your HTTPS server's base URL.
export const API_BASE = import.meta.env.VITE_API_URL || '';

function upgradeInsecureUrl(url) {
  if (
    typeof window !== 'undefined' &&
    window.location.protocol === 'https:' &&
    url.startsWith('http://') &&
    !/^http:\/\/(localhost|127\.0\.0\.1|\:\:1)(:\d+)?(\/|$)/i.test(url)
  ) {
    return url.replace(/^http:\/\//i, 'https://');
  }
  return url;
}

export function mediaUrl(filePath) {
  if (!filePath) return null;
  if (filePath.startsWith('http') || filePath.startsWith('blob:')) return upgradeInsecureUrl(filePath);
  // paths like /uploads/xyz.jpg are served via the proxy in dev
  return filePath.startsWith('/') ? API_BASE + filePath : filePath;
}
