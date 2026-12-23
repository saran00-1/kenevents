import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const SLOTS_LEFT = 3;

// Always point to end of current month
function getDeadline() {
  const now  = new Date();
  const last = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
  return last;
}

function useCountdown() {
  const [time, setTime] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  useEffect(() => {
    const update = () => {
      const diff = getDeadline() - Date.now();
      if (diff <= 0) { setTime({ days: 0, hours: 0, mins: 0, secs: 0 }); return; }
      setTime({
        days:  Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        mins:  Math.floor((diff % 3600000)  / 60000),
        secs:  Math.floor((diff % 60000)    / 1000),
      });
    };
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, []);

  return time;
}

export default function UrgencyBanner() {
  const [closed, setClosed] = useState(() => {
    try {
      const saved = localStorage.getItem('urgencyBannerDay');
      return saved === String(new Date().getDate());
    } catch { return false; }
  });
  const navigate = useNavigate();
  const time     = useCountdown();

  const monthName = getDeadline().toLocaleString('en-IN', { month: 'long', year: 'numeric' });

  const close = () => {
    setClosed(true);
    try { localStorage.setItem('urgencyBannerDay', String(new Date().getDate())); } catch { /**/ }
  };

  return (
    <AnimatePresence>
      {!closed && (
        <motion.div
          className="relative overflow-hidden border-b"
          style={{
            background: 'linear-gradient(90deg, #f8fbf9 0%, #fdf3e3 50%, #f8fbf9 100%)',
            borderColor: 'rgba(22,106,71,0.25)',
          }}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3 }}>

          {/* Animated shimmer */}
          <motion.div className="absolute inset-0 opacity-[0.10]"
            style={{ background: 'linear-gradient(105deg, transparent 30%, rgba(22,106,71,0.5) 50%, transparent 70%)', backgroundSize: '300% 100%' }}
            animate={{ backgroundPosition: ['200% 0', '-100% 0'] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'linear' }} />

          <div className="relative max-w-7xl mx-auto px-4 md:px-6 py-2.5 flex items-center justify-between gap-3 flex-wrap">

            {/* Left — message + countdown */}
            <div className="flex items-center gap-3 flex-wrap flex-1 min-w-0">
              <span className="text-[10px] font-extrabold tracking-[0.25em] uppercase whitespace-nowrap" style={{ color: '#c2410c' }}>
                🔥 Only {SLOTS_LEFT} slots left — {monthName}!
              </span>

              <div className="flex items-center gap-1 flex-shrink-0">
                {time.days > 0 && (
                  <>
                    <TimeBox val={time.days} label="d" />
                    <span className="font-bold text-xs" style={{ color: 'rgba(22,106,71,0.5)' }}>:</span>
                  </>
                )}
                <TimeBox val={time.hours} label="h" />
                <span className="font-bold text-xs" style={{ color: 'rgba(22,106,71,0.5)' }}>:</span>
                <TimeBox val={time.mins} label="m" />
                <span className="font-bold text-xs" style={{ color: 'rgba(22,106,71,0.5)' }}>:</span>
                <TimeBox val={time.secs} label="s" key={time.secs} animate />
              </div>
            </div>

            {/* Right — CTA + close */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <motion.button
                onClick={() => navigate('/availability')}
                className="text-[10px] font-extrabold tracking-[0.2em] uppercase text-white px-4 py-1.5 transition-colors"
                style={{ background: '#166a47', boxShadow: '0 2px 10px rgba(22,106,71,0.3)' }}
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }}>
                Book Now
              </motion.button>
              <button onClick={close}
                className="text-[#6f9384] hover:text-[#0c241a] transition-colors text-base leading-none px-1"
                aria-label="Close banner">
                ✕
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function TimeBox({ val, label, animate }) {
  return (
    <div className="flex items-baseline gap-0.5">
      <motion.span
        className="border text-[10px] font-mono font-extrabold px-1.5 py-0.5 min-w-[22px] text-center tabular-nums"
        style={{
          background: 'rgba(22,106,71,0.08)',
          borderColor: 'rgba(22,106,71,0.3)',
          color: '#9a3412',
        }}
        key={animate ? val : undefined}
        initial={animate ? { opacity: 0.4 } : false}
        animate={animate ? { opacity: 1 } : false}
        transition={{ duration: 0.2 }}>
        {String(val).padStart(2, '0')}
      </motion.span>
      <span className="text-[9px]" style={{ color: '#6f9384' }}>{label}</span>
    </div>
  );
}
