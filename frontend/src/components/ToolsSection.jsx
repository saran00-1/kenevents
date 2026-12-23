import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const tools = [
  {
    emoji: '💰',
    title: 'Price Estimator',
    desc: 'Get an instant cost estimate for your event. Choose event type, guest count, and services — get a quote in seconds.',
    cta: 'Estimate Cost',
    href: '/estimate',
    badge: 'Free Tool',
    badgeColor: 'rgba(22,106,71,0.1)',
    badgeText: '#166a47',
    accentColor: '#166a47',
    hoverBorder: 'rgba(22,106,71,0.5)',
  },
  {
    emoji: '📅',
    title: 'Check Availability',
    desc: 'View our booking calendar to see which dates are open. Pick your preferred date and proceed to book instantly.',
    cta: 'View Calendar',
    href: '/availability',
    badge: 'Live Calendar',
    badgeColor: 'rgba(34,197,94,0.1)',
    badgeText: '#16a34a',
    accentColor: '#16a34a',
    hoverBorder: 'rgba(34,197,94,0.5)',
  },
  {
    emoji: '✨',
    title: 'Custom Gift Order',
    desc: 'Design a personalised gift — photo frames, cushions, mugs, hampers — crafted exactly to your specifications.',
    cta: 'Order Custom Gift',
    href: '/custom-gifts',
    badge: 'Personalised',
    badgeColor: 'rgba(124,58,237,0.1)',
    badgeText: '#7c3aed',
    accentColor: '#7c3aed',
    hoverBorder: 'rgba(124,58,237,0.5)',
  },
];

export default function ToolsSection() {
  const navigate = useNavigate();

  return (
    <section className="py-20 relative overflow-hidden" style={{ background: '#eaf3ee' }}>
      <div className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(22,106,71,0.3), transparent)' }} />
      <div className="absolute bottom-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(22,106,71,0.3), transparent)' }} />
      <div className="absolute inset-0 opacity-[0.025]"
        style={{ backgroundImage: 'linear-gradient(#166a47 1px,transparent 1px),linear-gradient(90deg,#166a47 1px,transparent 1px)', backgroundSize: '70px 70px' }} />

      <div className="max-w-7xl mx-auto px-4 md:px-6">

        {/* Heading */}
        <motion.div className="text-center mb-12"
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.5 }}>
          <div className="section-label justify-center">
            <span className="w-6 h-px" style={{ background: '#166a47' }} /> Quick Tools <span className="w-6 h-px" style={{ background: '#166a47' }} />
          </div>
          <h2 className="section-title-luxury">
            Plan Smarter, <span className="text-gold-gradient">Book Faster</span>
          </h2>
          <div className="gold-line-center" />
          <p className="text-sm max-w-xl mx-auto" style={{ color: '#2e5043' }}>
            Use our free tools to estimate your budget, check availability, and customise gifts — all without leaving the website.
          </p>
        </motion.div>

        {/* Cards */}
        <div className="grid sm:grid-cols-3 gap-5">
          {tools.map((t, i) => (
            <motion.div
              key={t.title}
              onClick={() => navigate(t.href)}
              className="group relative overflow-hidden cursor-pointer p-8 transition-all duration-300"
              style={{
                background: '#ffffff',
                border: `1.5px solid rgba(22,106,71,0.15)`,
                boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
              }}
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.45, delay: i * 0.1 }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = t.hoverBorder;
                e.currentTarget.style.boxShadow = `0 20px 50px rgba(0,0,0,0.08)`;
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'rgba(22,106,71,0.15)';
                e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.05)';
              }}>

              {/* Hover radial glow */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{ background: `radial-gradient(ellipse at 50% 0%, ${t.badgeColor}, transparent 70%)` }} />

              {/* Top accent bar */}
              <div className="absolute top-0 left-0 right-0 h-0.5 w-0 group-hover:w-full transition-all duration-500"
                style={{ background: t.accentColor }} />

              {/* Badge */}
              <span className="inline-block text-[9px] font-bold tracking-widest uppercase px-3 py-1 mb-5 relative z-10"
                style={{ background: t.badgeColor, color: t.badgeText }}>
                {t.badge}
              </span>

              {/* Emoji */}
              <div className="text-5xl mb-5 group-hover:scale-110 transition-transform duration-300 relative z-10 leading-none">
                {t.emoji}
              </div>

              {/* Title */}
              <h3 className="font-bold text-base mb-3 relative z-10 transition-colors duration-300"
                style={{ color: '#0c241a' }}
                onMouseEnter={e => e.target.style.color = t.accentColor}
                onMouseLeave={e => e.target.style.color = '#0c241a'}>
                {t.title}
              </h3>

              {/* Desc */}
              <p className="text-sm leading-relaxed mb-6 relative z-10" style={{ color: '#40695a' }}>
                {t.desc}
              </p>

              {/* CTA link */}
              <div className="relative z-10 flex items-center gap-2 text-[10px] font-bold tracking-widest uppercase transition-colors duration-300"
                style={{ color: t.accentColor }}>
                {t.cta}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-3 h-3 group-hover:translate-x-1 transition-transform duration-200">
                  <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>

              {/* Corner accents */}
              <div className="absolute top-0 left-0 w-0 h-0 group-hover:w-6 group-hover:h-6 transition-all duration-300"
                style={{ borderTop: `2px solid ${t.accentColor}`, borderLeft: `2px solid ${t.accentColor}` }} />
              <div className="absolute bottom-0 right-0 w-0 h-0 group-hover:w-6 group-hover:h-6 transition-all duration-300"
                style={{ borderBottom: `2px solid ${t.accentColor}`, borderRight: `2px solid ${t.accentColor}` }} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
