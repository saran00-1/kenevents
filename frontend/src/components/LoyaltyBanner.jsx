import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const rewards = [
  { emoji: '🎪', label: 'Event Booking',  pts: '+500', sub: 'per booking'  },
  { emoji: '🎁', label: 'Gift Order',     pts: '+50',  sub: 'per order'    },
  { emoji: '⭐', label: 'Leave a Review', pts: '+100', sub: 'per review'   },
  { emoji: '👥', label: 'Refer a Friend', pts: '+200', sub: 'per referral' },
];

export default function LoyaltyBanner() {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  return (
    <motion.section
      className="py-16 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #f8fbf9 0%, #eaf3ee 50%, #f8fbf9 100%)' }}
      initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
      viewport={{ once: true }} transition={{ duration: 0.6 }}>

      <div className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(22,106,71,0.4), transparent)' }} />
      <div className="absolute bottom-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(22,106,71,0.4), transparent)' }} />

      <div className="absolute inset-0 opacity-[0.02] pointer-events-none"
        style={{ backgroundImage: 'linear-gradient(#166a47 1px,transparent 1px),linear-gradient(90deg,#166a47 1px,transparent 1px)', backgroundSize: '60px 60px' }} />

      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-10">

          {/* Left */}
          <div className="text-center lg:text-left max-w-lg">
            <motion.div
              className="inline-flex items-center gap-2 px-4 py-2 mb-5"
              style={{ background: 'rgba(22,106,71,0.08)', border: '1px solid rgba(22,106,71,0.3)' }}
              initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.5 }}>
              <span className="text-xl">👑</span>
              <span className="font-extrabold text-xs tracking-[0.3em] uppercase" style={{ color: '#166a47' }}>Loyalty Rewards Programme</span>
            </motion.div>

            <motion.h3 className="font-extrabold text-2xl md:text-3xl mb-3 leading-tight"
              style={{ color: '#0c241a' }}
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.1 }}>
              Earn Points on Every<br />
              <span className="text-gold-gradient">Booking & Purchase</span>
            </motion.h3>

            <motion.p className="text-sm leading-relaxed mb-2"
              style={{ color: '#2e5043' }}
              initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
              viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.2 }}>
              Every event and order earns you reward points.
              <span className="font-bold" style={{ color: '#166a47' }}> 1,000 points = ₹100 off</span> your next booking.
            </motion.p>
            <p className="text-xs tracking-wide" style={{ color: '#6f9384' }}>
              Regular clients get priority slots, exclusive discounts & early access.
            </p>
          </div>

          {/* Reward cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-3 flex-shrink-0">
            {rewards.map(({ emoji, label, pts, sub }, i) => (
              <motion.div key={label}
                className="px-5 py-4 text-center cursor-default transition-all duration-300 group"
                style={{ background: '#ffffff', border: '1px solid rgba(22,106,71,0.2)', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                whileHover={{ scale: 1.06, y: -3, borderColor: 'rgba(22,106,71,0.5)', boxShadow: '0 12px 30px rgba(22,106,71,0.15)' }}>
                <div className="text-2xl mb-2 group-hover:scale-110 transition-transform duration-300">{emoji}</div>
                <div className="font-extrabold text-lg leading-none text-gold-gradient">{pts}</div>
                <div className="text-[9px] mb-1" style={{ color: '#6f9384' }}>{sub}</div>
                <div className="text-[9px] tracking-widest uppercase" style={{ color: '#2e5043' }}>{label}</div>
              </motion.div>
            ))}
          </div>

          {/* CTA */}
          <motion.div className="flex flex-col items-center gap-3 flex-shrink-0"
            initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.3 }}>
            <motion.button
              onClick={() => navigate(isLoggedIn ? '/customer-dashboard' : '/login')}
              className="btn-luxury px-8 py-4 text-xs whitespace-nowrap"
              whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(22,106,71,0.35)' }}
              whileTap={{ scale: 0.97 }}>
              {isLoggedIn ? '👑 View My Points' : 'Join & Earn Points'} →
            </motion.button>
            <p className="text-[10px] tracking-widest uppercase" style={{ color: '#6f9384' }}>
              Free to join · Instant points
            </p>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}
