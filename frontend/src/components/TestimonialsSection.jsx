import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { StarIcon, ChevronLeftIcon, ChevronRightIcon } from './LuxuryIcons';

const testimonials = [
  { name: 'Priya Sundaram',  role: 'Bride',             event: 'Wedding',             location: 'Edappadi', rating: 5, initial: 'P', color: '#c2185b', text: "Every detail of our wedding was breathtaking. The flowers, the stage, the lighting — everything was beyond what we imagined. Our guests still talk about it months later!" },
  { name: 'Karthik Rajan',   role: 'Corporate Manager', event: 'Annual Company Event', location: 'Salem',    rating: 5, initial: 'K', color: '#1565c0', text: "World-class audio-visual setup, exceptional catering, and an incredibly professional team. We've used them for every company event since." },
  { name: 'Meena Krishnan',  role: 'Parent',            event: 'Birthday Party',       location: 'Namakkal', rating: 5, initial: 'M', color: '#e65100', text: "My son's birthday was absolutely magical. Stunning decorations, DJ kept everyone dancing, and the food was delicious. Every detail handled with such care." },
  { name: 'Suresh Babu',     role: 'Regular Client',    event: 'Multiple Events',      location: 'Erode',    rating: 5, initial: 'S', color: '#2e7d32', text: "I have booked with them 8 times now — each event better than the last. Professional, punctual, and truly passionate about their craft." },
  { name: 'Lakshmi Devi',    role: 'Homeowner',         event: 'House Warming',        location: 'Edappadi', rating: 5, initial: 'L', color: '#6a1b9a', text: "The Chenda Melam was wonderful, the Mehendi artist incredible, and the ceremony handled with such grace. A truly beautiful day." },
  { name: 'Ramesh Kumar',    role: 'Father',            event: 'Engagement Ceremony',  location: 'Salem',    rating: 5, initial: 'R', color: '#b71c1c', text: "From stage decoration to photography, everything was perfect. The team is so attentive and professional. Worth every rupee." },
];

export default function TestimonialsSection() {
  const [active, setActive] = useState(0);
  const [dir, setDir]       = useState(1);
  const go = (next) => { setDir(next > active ? 1 : -1); setActive(next); };
  const t = testimonials[active];

  return (
    <section className="py-24 relative overflow-hidden" style={{ background: '#eaf3ee' }}>
      <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(22,106,71,0.3), transparent)' }} />
      <div className="absolute inset-0 opacity-[0.03]"
        style={{ background: 'radial-gradient(ellipse 80% 50% at 50% 100%, #166a47, transparent)' }} />

      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <motion.div className="text-center mb-14"
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.55 }}>
          <div className="section-label justify-center">
            <span className="w-6 h-px" style={{ background: '#166a47' }} /> Client Stories <span className="w-6 h-px" style={{ background: '#166a47' }} />
          </div>
          <h2 className="section-title-luxury">What Our Clients <span className="text-gold-gradient">Say</span></h2>
          <div className="gold-line-center" />
          <p className="text-sm max-w-md mx-auto" style={{ color: '#40695a' }}>Over 500 events. Hundreds of happy families. Here's what they remember.</p>
        </motion.div>

        <div className="grid lg:grid-cols-5 gap-6 items-start">
          {/* Featured card */}
          <motion.div className="lg:col-span-3"
            initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="relative p-8 md:p-10 overflow-hidden min-h-[300px] flex flex-col justify-between"
              style={{ background: '#ffffff', border: '1.5px solid rgba(22,106,71,0.2)', boxShadow: '0 20px 60px rgba(22,106,71,0.1)' }}>

              {/* Big quote watermark */}
              <div className="absolute top-4 left-6 text-[120px] leading-none font-serif select-none pointer-events-none" style={{ color: 'rgba(22,106,71,0.07)' }}>"</div>

              <AnimatePresence mode="wait" custom={dir}>
                <motion.div key={active}
                  custom={dir}
                  initial={{ opacity: 0, x: dir > 0 ? 50 : -50 }}
                  animate={{ opacity: 1, x: 0, transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] } }}
                  exit={{ opacity: 0, x: dir > 0 ? -30 : 30, transition: { duration: 0.25 } }}
                  className="relative z-10">
                  <div className="flex gap-1 mb-5">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }}
                        transition={{ delay: i * 0.06, type: 'spring', stiffness: 400 }}>
                        <StarIcon size={16} className="text-gold" filled />
                      </motion.span>
                    ))}
                  </div>
                  <p className="text-lg leading-relaxed italic mb-8" style={{ color: '#14362a' }}>"{t.text}"</p>
                  <div className="flex items-center gap-4">
                    <div className="relative w-14 h-14 flex items-center justify-center flex-shrink-0 text-white font-extrabold text-xl"
                      style={{ background: t.color }}>
                      <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-white/30" />
                      <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-white/30" />
                      {t.initial}
                    </div>
                    <div>
                      <div className="font-bold" style={{ color: '#0c241a' }}>{t.name}</div>
                      <div className="text-sm" style={{ color: '#40695a' }}>{t.role} · {t.event}</div>
                      <div className="text-[10px] tracking-widest uppercase mt-0.5" style={{ color: '#166a47' }}>📍 {t.location}</div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="relative z-10 flex items-center justify-between mt-8 pt-6" style={{ borderTop: '1px solid rgba(22,106,71,0.12)' }}>
                <div className="flex gap-2">
                  {testimonials.map((_, i) => (
                    <button key={i} onClick={() => go(i)}
                      className="transition-all duration-300"
                      style={{ width: i === active ? '24px' : '6px', height: '6px', background: i === active ? '#166a47' : 'rgba(22,106,71,0.25)' }} />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => go((active - 1 + testimonials.length) % testimonials.length)}
                    className="w-9 h-9 flex items-center justify-center transition-all"
                    style={{ border: '1px solid rgba(22,106,71,0.25)', color: '#6f9384' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor='#166a47'; e.currentTarget.style.color='#166a47'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(22,106,71,0.25)'; e.currentTarget.style.color='#6f9384'; }}>
                    <ChevronLeftIcon size={15} />
                  </button>
                  <button onClick={() => go((active + 1) % testimonials.length)}
                    className="w-9 h-9 flex items-center justify-center transition-colors"
                    style={{ background: '#166a47', color: '#ffffff' }}
                    onMouseEnter={e => e.currentTarget.style.background='#24885f'}
                    onMouseLeave={e => e.currentTarget.style.background='#166a47'}>
                    <ChevronRightIcon size={15} />
                  </button>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-0.5"
                style={{ background: 'linear-gradient(90deg, transparent, #166a47, #2fa07d, #166a47, transparent)' }} />
            </div>
          </motion.div>

          {/* Side cards */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            {testimonials.filter((_, i) => i !== active).slice(0, 3).map((item, i) => (
              <motion.button key={item.name}
                onClick={() => go(testimonials.findIndex(t => t.name === item.name))}
                className="text-left p-5 transition-all duration-300 group"
                style={{ background: '#ffffff', border: '1px solid rgba(22,106,71,0.12)', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
                initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.1 }}
                onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(22,106,71,0.35)'; e.currentTarget.style.boxShadow='0 8px 30px rgba(22,106,71,0.1)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(22,106,71,0.12)'; e.currentTarget.style.boxShadow='0 2px 12px rgba(0,0,0,0.04)'; }}>
                <div className="flex gap-1 mb-2">
                  {Array.from({ length: 5 }).map((_, j) => <StarIcon key={j} size={10} className="text-gold" filled />)}
                </div>
                <p className="text-xs leading-relaxed mb-3 line-clamp-2" style={{ color: '#2e5043' }}>"{item.text}"</p>
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 flex items-center justify-center flex-shrink-0 text-white font-bold text-xs"
                    style={{ background: item.color }}>
                    {item.initial}
                  </div>
                  <div>
                    <div className="text-xs font-semibold transition-colors" style={{ color: '#0c241a' }}>{item.name}</div>
                    <div className="text-[9px] tracking-widest uppercase" style={{ color: '#6f9384' }}>{item.event}</div>
                  </div>
                </div>
              </motion.button>
            ))}

            {/* Rating badge */}
            <motion.div className="p-5 text-center"
              style={{ background: 'linear-gradient(135deg, #0c241a, #14362a)', border: '1px solid rgba(22,106,71,0.25)' }}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.4 }}>
              <div className="text-3xl font-extrabold text-gold-gradient mb-1">4.9★</div>
              <div className="text-xs font-bold tracking-widest uppercase mb-2" style={{ color: 'rgba(190,230,212,0.9)' }}>Google Rating</div>
              <div className="flex justify-center gap-0.5 mb-2">
                {Array.from({ length: 5 }).map((_, i) => <StarIcon key={i} size={12} className="text-gold" filled />)}
              </div>
              <div className="text-[10px]" style={{ color: 'rgba(22,106,71,0.6)' }}>Based on 100+ reviews</div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
