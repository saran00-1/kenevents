import { useState, useEffect } from 'react';
import { WifiOff } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function OfflineBanner() {
  const [offline, setOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const { t } = useLanguage();

  useEffect(() => {
    const onOffline = () => setOffline(true);
    const onOnline = () => setOffline(false);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  if (!offline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-center gap-2 border-b px-4 py-2 text-xs font-medium"
      style={{
        backgroundColor: 'var(--color-warning-bg)',
        color: 'var(--color-warning)',
        borderColor: 'var(--color-border)',
      }}
    >
      <WifiOff className="h-3.5 w-3.5" strokeWidth={1.5} />
      <span>{t('offline')}</span>
    </div>
  );
}
