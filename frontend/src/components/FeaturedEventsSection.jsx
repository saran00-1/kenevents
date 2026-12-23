import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRightIcon } from './LuxuryIcons';
import weddingImg    from '../assets/wedding.jpg';
import birthdayImg   from '../assets/birthday.jpg';
import decorationImg from '../assets/decoration.jpg';
import cateringImg   from '../assets/catering.jpg';

const events = [
  {
    img: weddingImg, type: 'Wedding', badge: '800 Guests',
    title: 'Royal Wedding Ceremony',
    desc: '3-day celebration with grand stage, floral arches, live music, and 5-star catering.',
    date: 'June 2025', location: 'Edappadi',
    tags: ['Stage Decor', 'Catering', 'Photography'],
    accent: 'from-pink-600/20 to-rose-700/5',
  },
  {
    img: birthdayImg, type: 'Birthday', badge: '150 Guests',
    title: 'Surprise 25th Birthday',
    desc: 'Balloon arches, custom cake, photo booth, and live DJ for a night to remember.',
    date: 'May 2025', location: 'Salem',
    tags: ['Balloon Decor', 'DJ', 'Photo Booth'],
    accent: 'from-yellow-500/20 to-orange-600/5',
  },
  {
    img: decorationImg, type: 'Decoration', badge: '10,000 Flowers',
    title: 'Luxury Stage & Floral Setup',
    desc: '10,000 fresh roses, LED backdrop, and custom lighting for a grand reception.',
    date: 'April 2025', location: 'Namakkal',
    tags: ['Floral', 'LED Backdrop', 'Stage'],
    accent: 'from-purple-600/20 to-violet-700/5',
  },
  {
    img: cateringImg, type: 'Catering', badge: '500 Covers',
    title: 'Corporate Annual Dinner',
    desc: 'Multi-cuisine gourmet catering with live counters and trained service staff.',
    date: 'March 2025', location: 'Erode',
    tags: ['Multi-Cuisine', 'Live Counter', 'Veg & Non-Veg'],
    accent: 'from-blue-600/20 to-indigo-700/5',
  },
];

export default function FeaturedEventsSection() {
  const navigate = useNavigate();

  return (
    <section className="py-24 relative overflow-hidden" style={{ background: '#ffffff' }}>
      <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(22,106,71,0.3), transparent)' }} />
      <div className="absolute bottom-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(22,106,71,0.3), transparent)' }} />

      <div className="max-w-7xl mx-auto px-4 md:px-6">

        {/* Heading */}
        <div className="flex items-end justify-between mb-14">
          <motion.div
            initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.55 }}>
            <div className="section-label">
              <span className="w-6 h-px bg-gold" /> Recent Work
            </div>
            <h2 className="section-title-luxury">
              Events We've<br /><span className="text-gold-gradient">Crafted</span>
            </h2>
            <div className="gold-line" />
          </motion.div>
          <motion.button
            onClick={() => navigate('/gallery')}
            className="hidden md:flex btn-outline-luxury py-2.5 px-6 text-xs items-center gap-2 group"
            initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.55 }}
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            View Full Gallery
            <ArrowUpRightIcon size={12} className="text-current group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </motion.button>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {events.map((ev, i) => (
            <motion.div
              key={ev.title}
              className="group relative overflow-hidden cursor-pointer transition-all duration-400"
              style={{ background: '#ffffff', border: '1px solid rgba(22,106,71,0.12)', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}
              onClick={() => navigate(`/book-event?type=${encodeURIComponent(ev.type)}`)}
              initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ y: -6, boxShadow: '0 24px 60px rgba(22,106,71,0.15)', borderColor: 'rgba(22,106,71,0.35)' }}>

              {/* Image */}
              <div className="relative h-52 overflow-hidden">
                <img src={ev.img} alt={ev.title} loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(250,247,240,0.95) 0%, rgba(250,247,240,0.1) 50%, transparent 100%)' }} />

                {/* Top badges */}
                <div className="absolute top-3 left-3">
                  <span className="text-white text-[9px] font-extrabold tracking-widest uppercase px-2.5 py-1"
                    style={{ background: '#166a47' }}>
                    {ev.type}
                  </span>
                </div>
                <div className="absolute top-3 right-3">
                  <span className="text-[9px] font-bold tracking-widest uppercase px-2.5 py-1 backdrop-blur-sm"
                    style={{ background: 'rgba(255,255,255,0.9)', border: '1px solid rgba(22,106,71,0.3)', color: '#166a47' }}>
                    {ev.badge}
                  </span>
                </div>

                {/* Corner accent */}
                <div className="absolute bottom-0 right-0 w-0 h-0 group-hover:w-10 group-hover:h-10 transition-all duration-400 z-10"
                  style={{ borderBottom: '2px solid #166a47', borderRight: '2px solid #166a47' }} />
              </div>

              {/* Content */}
              <div className="p-5 relative">
                <div className="relative z-10">
                  <h3 className="font-bold text-sm mb-2 group-hover:text-gold transition-colors leading-snug" style={{ color: '#0c241a' }}>
                    {ev.title}
                  </h3>
                  <p className="text-xs leading-relaxed mb-3 line-clamp-2" style={{ color: '#40695a' }}>{ev.desc}</p>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {ev.tags.map(t => (
                      <span key={t} className="text-[9px] px-2 py-0.5 tracking-widest uppercase transition-colors"
                        style={{ border: '1px solid rgba(22,106,71,0.2)', color: '#6f9384' }}>
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-[10px]" style={{ color: '#6f9384' }}>
                      <span>📅 {ev.date}</span>
                      <span>📍 {ev.location}</span>
                    </div>
                    <div className="w-7 h-7 border flex items-center justify-center transition-all duration-300 group-hover:bg-gold group-hover:border-gold"
                      style={{ borderColor: 'rgba(22,106,71,0.3)', color: '#166a47' }}>
                      <ArrowUpRightIcon size={12} className="text-current group-hover:text-white" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute bottom-0 left-0 h-0.5 w-0 group-hover:w-full transition-all duration-500"
                style={{ background: 'linear-gradient(90deg, #166a47, #2fa07d)' }} />
            </motion.div>
          ))}
        </div>

        <motion.div className="text-center mt-8 md:hidden"
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
          viewport={{ once: true }} transition={{ duration: 0.4 }}>
          <button onClick={() => navigate('/gallery')} className="btn-outline-luxury py-3 px-8 text-xs">
            View Full Gallery →
          </button>
        </motion.div>
      </div>
    </section>
  );
}
