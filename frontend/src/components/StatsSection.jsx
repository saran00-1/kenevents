import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const stats = [
  { value: 500,  suffix: '+',  label: 'Events Completed',  sub: 'and counting',    icon: '🎉', decimal: false },
  { value: 50,   suffix: '+',  label: 'Expert Team',       sub: 'in-house staff',  icon: '👥', decimal: false },
  { value: 98,   suffix: '%',  label: 'Satisfaction Rate', sub: 'client rated',    icon: '⭐', decimal: false },
  { value: 4.9,  suffix: '★',  label: 'Google Rating',     sub: '5-star reviews',  icon: '🏆', decimal: true  },
];

function Counter({ target, suffix, decimal }) {
  const [count, setCount] = useState(0);
  const ref     = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        const duration = 2000, steps = 60, inc = target / steps;
        let cur = 0;
        const timer = setInterval(() => {
          cur += inc;
          if (cur >= target) { setCount(target); clearInterval(timer); }
          else setCount(decimal ? Math.round(cur * 10) / 10 : Math.floor(cur));
        }, duration / steps);
      }
    }, { threshold: 0.5 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, decimal]);

  return <span ref={ref}>{decimal ? count.toFixed(1) : count.toLocaleString()}{suffix}</span>;
}

export default function StatsSection() {
  return (
    <section className="py-20 relative overflow-hidden" style={{ background: '#ffffff' }}>
      <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, #166a47, #2fa07d, #166a47, transparent)' }} />
      <div className="absolute bottom-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, #166a47, #2fa07d, #166a47, transparent)' }} />
      <div className="absolute inset-0 opacity-[0.03]"
        style={{ background: 'radial-gradient(ellipse 60% 60% at 50% 50%, #166a47, transparent)' }} />

      <div className="relative z-10 max-w-6xl mx-auto px-4 md:px-6">
        <div className="grid grid-cols-2 md:grid-cols-4" style={{ gap: '1px', background: 'rgba(22,106,71,0.18)' }}>
          {stats.map(({ value, suffix, label, sub, icon, decimal }, i) => (
            <motion.div key={label}
              className="group relative text-center px-6 py-10 cursor-default overflow-hidden"
              style={{ background: '#ffffff' }}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: i * 0.1 }}>

              {/* Hover gold shimmer */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{ background: 'radial-gradient(ellipse at 50% 100%, rgba(22,106,71,0.12), transparent 70%)' }} />

              <div className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-300">{icon}</div>
              <div className="text-4xl md:text-5xl font-extrabold mb-2 text-gold-gradient">
                <Counter target={value} suffix={suffix} decimal={decimal} />
              </div>
              <div className="text-xs font-bold tracking-[0.2em] uppercase mb-1" style={{ color: '#1c4a37' }}>{label}</div>
              <div className="text-[10px] tracking-widest uppercase" style={{ color: '#6f9384' }}>{sub}</div>
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 group-hover:w-12 h-0.5 transition-all duration-500"
                style={{ background: 'linear-gradient(90deg, #166a47, #2fa07d)' }} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
