import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function CTASection() {
  const navigate = useNavigate();
  const cards = [
    {
      emoji: '🎉', emojiAnim: { rotate: [0, 8, 0, -8, 0] },
      title: 'Plan Your Dream Event',
      desc: 'From intimate gatherings to grand celebrations — our in-house expert team handles every detail so you enjoy every moment.',
      features: ['Free consultation included', 'All services in-house', 'Transparent pricing', 'On-time guarantee'],
      primary: { label: 'Book an Event →', action: () => navigate('/book-event') },
      secondary: { label: '📞 Call Now', action: () => window.location.href='tel:+917092668847' },
      accentBg: 'rgba(22,106,71,0.04)',
      accentBorder: 'rgba(22,106,71,0.2)',
      dotColor: '#166a47',
    },
    {
      emoji: '🎁', emojiAnim: { scale: [1, 1.12, 1], rotate: [-3, 3, -3] },
      title: 'Personalised Gift Shop',
      desc: 'Custom photo frames, mugs, cushions, teddy bears, and luxury hampers — crafted with love for every special occasion.',
      features: ['Photo frames from ₹299', 'Custom name & photo print', 'Same-day delivery available', 'Bulk orders welcome'],
      primary: { label: 'Browse Shop →', action: () => navigate('/shop') },
      secondary: { label: 'Custom Order ✨', action: () => navigate('/custom-gifts') },
      accentBg: 'rgba(107,70,193,0.04)',
      accentBorder: 'rgba(107,70,193,0.2)',
      dotColor: '#7c3aed',
      secondaryStyle: { border: '1.5px solid rgba(124,58,237,0.3)', color: '#7c3aed' },
      primaryStyle: { background: 'linear-gradient(135deg, #6b46c1, #7c3aed)', color: '#ffffff' },
    },
  ];

  return (
    <section className="py-24 relative overflow-hidden" style={{ background: '#f8fbf9' }}>
      <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(22,106,71,0.4), transparent)' }} />
      <div className="absolute bottom-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(22,106,71,0.4), transparent)' }} />
      <div className="absolute inset-0 opacity-[0.015]"
        style={{ backgroundImage: 'linear-gradient(#166a47 1px,transparent 1px),linear-gradient(90deg,#166a47 1px,transparent 1px)', backgroundSize: '60px 60px' }} />

      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <motion.div className="text-center mb-12"
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.5 }}>
          <div className="section-label justify-center">
            <span className="w-6 h-px" style={{ background: '#166a47' }} /> Ready to Begin? <span className="w-6 h-px" style={{ background: '#166a47' }} />
          </div>
          <h2 className="section-title-luxury">Create <span className="text-gold-gradient">Memories</span> That Last Forever</h2>
          <div className="gold-line-center" />
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6">
          {cards.map((card, idx) => (
            <motion.div key={card.title}
              className="relative overflow-hidden p-8 md:p-10 group"
              style={{ background: '#ffffff', border: `1.5px solid ${card.accentBorder}`, boxShadow: '0 4px 24px rgba(0,0,0,0.05)' }}
              initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.55, delay: idx * 0.12 }}
              whileHover={{ y: -4, boxShadow: '0 20px 60px rgba(22,106,71,0.12)' }}>

              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{ background: `radial-gradient(ellipse at 30% 0%, ${card.accentBg}, transparent 70%)` }} />

              <div className="absolute top-0 left-0 w-0 group-hover:w-10 h-0 group-hover:h-10 transition-all duration-500"
                style={{ borderTop: '2px solid #166a47', borderLeft: '2px solid #166a47' }} />
              <div className="absolute bottom-0 right-0 w-0 group-hover:w-10 h-0 group-hover:h-10 transition-all duration-500"
                style={{ borderBottom: '2px solid #166a47', borderRight: '2px solid #166a47' }} />

              <div className="relative z-10">
                <motion.div className="text-5xl mb-5 inline-block"
                  animate={card.emojiAnim}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
                  {card.emoji}
                </motion.div>

                <h3 className="font-extrabold text-xl md:text-2xl mb-3 tracking-wide transition-colors duration-300"
                  style={{ color: '#0c241a' }}>
                  {card.title}
                </h3>
                <p className="text-sm leading-relaxed mb-6" style={{ color: '#2e5043' }}>{card.desc}</p>

                <ul className="space-y-2.5 mb-8">
                  {card.features.map((f, i) => (
                    <motion.li key={f} className="flex items-center gap-3 text-sm"
                      style={{ color: '#1c4a37' }}
                      initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }} transition={{ delay: 0.3 + i * 0.08 }}>
                      <span className="w-1.5 h-1.5 flex-shrink-0" style={{ background: card.dotColor }} />
                      {f}
                    </motion.li>
                  ))}
                </ul>

                <div className="flex flex-col sm:flex-row gap-3">
                  <motion.button
                    onClick={card.primary.action}
                    className={!card.primaryStyle ? 'btn-luxury flex-1 py-3.5 text-xs' : 'flex-1 py-3.5 text-xs font-bold tracking-widest uppercase inline-flex items-center justify-center gap-2 transition-all'}
                    style={card.primaryStyle || {}}
                    whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                    {card.primary.label}
                  </motion.button>
                  <motion.button
                    onClick={card.secondary.action}
                    className={!card.secondaryStyle ? 'btn-outline-luxury flex-1 py-3.5 text-xs' : 'flex-1 py-3.5 text-xs font-bold tracking-widest uppercase inline-flex items-center justify-center gap-2 transition-all'}
                    style={card.secondaryStyle}
                    whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                    {card.secondary.label}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* WhatsApp bar */}
        <motion.a
          href="https://wa.me/917092668847?text=Hi%2C%20I%20want%20to%20enquire%20about%20your%20services"
          target="_blank" rel="noreferrer"
          className="flex items-center justify-between gap-4 mt-6 p-5 transition-all duration-300 group"
          style={{ background: '#ffffff', border: '1.5px solid rgba(34,197,94,0.2)', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.25 }}
          onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(34,197,94,0.5)'; e.currentTarget.style.background='rgba(34,197,94,0.03)'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(34,197,94,0.2)'; e.currentTarget.style.background='#ffffff'; }}>
          <div className="flex items-center gap-4">
            <div className="relative w-11 h-11 flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)' }}>
              <svg viewBox="0 0 24 24" fill="#22c55e" className="w-5 h-5">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-400 rounded-full animate-ping" />
            </div>
            <div>
              <div className="font-bold text-sm transition-colors" style={{ color: '#0c241a' }}>Chat with us on WhatsApp</div>
              <div className="text-xs mt-0.5" style={{ color: '#40695a' }}>+91 70926 68847 · Instant reply · Mon–Sun 9 AM–9 PM</div>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs font-bold tracking-widest uppercase flex-shrink-0 transition-colors"
            style={{ color: '#22c55e' }}>
            Chat Now
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
              <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </motion.a>
      </div>
    </section>
  );
}
