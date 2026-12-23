import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const MAX_ITEMS = 4;

// Call this from any page to track views
export function trackView(item) {
  // item = { id, title, subtitle, href, emoji }
  try {
    const key = 'recentlyViewed';
    const existing = JSON.parse(localStorage.getItem(key) || '[]');
    const filtered  = existing.filter(i => i.id !== item.id);
    const updated   = [item, ...filtered].slice(0, MAX_ITEMS);
    localStorage.setItem(key, JSON.stringify(updated));
  } catch { /* silent */ }
}

export default function RecentlyViewed() {
  const [items, setItems]   = useState([]);
  const [visible, setVisible] = useState(false);
  const navigate = useNavigate();

  const load = () => {
    try {
      const data = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
      setItems(data);
      setVisible(data.length > 0);
    } catch { /* silent */ }
  };

  useEffect(() => { load(); }, []);

  if (!visible || items.length === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed bottom-32 left-4 z-40 max-w-xs"
        initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }}
        exit={{ opacity:0, x:-20 }} transition={{ duration:0.3 }}>

        <div className="glass border border-gold/15 overflow-hidden shadow-[0_8px_40px_rgba(0,0,0,0.6)]">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5">
            <span className="text-[9px] font-bold text-gold/70 tracking-[0.3em] uppercase">Recently Viewed</span>
            <button onClick={() => setVisible(false)} className="text-gray-600 hover:text-white transition-colors text-xs">✕</button>
          </div>

          {/* Items */}
          <div className="p-2 space-y-1">
            {items.map((item, i) => (
              <motion.button
                key={item.id}
                onClick={() => navigate(item.href)}
                className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-white/5 text-left transition-colors rounded-none group"
                initial={{ opacity:0, x:-10 }} animate={{ opacity:1, x:0 }}
                transition={{ delay: i * 0.05 }}>
                <span className="text-xl flex-shrink-0">{item.emoji}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-white text-xs font-semibold truncate group-hover:text-gold transition-colors">{item.title}</div>
                  <div className="text-gray-600 text-[10px] truncate">{item.subtitle}</div>
                </div>
                <span className="text-gold/40 text-[10px] flex-shrink-0">→</span>
              </motion.button>
            ))}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
