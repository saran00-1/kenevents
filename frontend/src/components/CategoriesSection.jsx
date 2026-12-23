import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from './LuxuryIcons';

import weddingImg     from '../assets/wedding.jpg';
import birthdayImg    from '../assets/birthday.jpg';
import cateringImg    from '../assets/catering.jpg';
import djImg          from '../assets/dj.jpg';
import decorationImg  from '../assets/decoration.jpg';
import babyshowerImg  from '../assets/babyshower.jpg';
import engagementImg  from '../assets/engadgement.jpg';
import collegefestImg from '../assets/collegefest.jpg';
import photographyImg from '../assets/photography.jpg';
import mehendiImg     from '../assets/mehendi.jpg';

const RECEPTION_IMG     = 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=600&q=80';
const HOUSEWARMING_IMG  = 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80';
const CORPORATE_IMG     = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=80';
const MEHENDI_IMG       = mehendiImg;
const HALDI_IMG         = 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=600&q=80';
const ANNIVERSARY_IMG   = 'https://images.unsplash.com/photo-1529543544282-ea669407fca3?w=600&q=80';
const NAMING_IMG        = 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=600&q=80';
const RELIGIOUS_IMG     = 'https://images.unsplash.com/photo-1604881991720-f91add269bed?w=600&q=80';
const PRODUCTLAUNCH_IMG = 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=600&q=80';

const categories = [
  { img: weddingImg,       label: 'Wedding',            desc: 'Grand celebrations'      },
  { img: birthdayImg,      label: 'Birthday Party',     desc: 'Every age, every style'  },
  { img: cateringImg,      label: 'Catering',           desc: 'Feast for every occasion'},
  { img: djImg,            label: 'DJ Party',           desc: 'Dance all night long'    },
  { img: decorationImg,    label: 'Decoration',         desc: 'Stunning setups'         },
  { img: babyshowerImg,    label: 'Baby Shower',        desc: 'Sweet beginnings'        },
  { img: engagementImg,    label: 'Engagement',         desc: 'Say yes in style'        },
  { img: collegefestImg,   label: 'College Fest',       desc: 'Youth & energy'          },
  { img: photographyImg,   label: 'Photography',        desc: 'Timeless memories'       },
  { img: RECEPTION_IMG,    label: 'Reception',          desc: 'Elegant gatherings'      },
  { img: HOUSEWARMING_IMG, label: 'House Warming',      desc: 'New home, new joy'       },
  { img: CORPORATE_IMG,    label: 'Corporate Events',   desc: 'Professional excellence' },
  { img: MEHENDI_IMG,      label: 'Mehendi',            desc: 'Beautiful traditions'    },
  { img: HALDI_IMG,        label: 'Haldi Ceremony',     desc: 'Joyful rituals'          },
  { img: ANNIVERSARY_IMG,  label: 'Anniversary',        desc: 'Cherish every year'      },
  { img: NAMING_IMG,       label: 'Naming Ceremony',    desc: 'First celebrations'      },
  { img: RELIGIOUS_IMG,    label: 'Religious Functions',desc: 'Sacred moments'          },
  { img: PRODUCTLAUNCH_IMG,label: 'Product Launch',     desc: 'Make an impression'      },
];

export default function CategoriesSection() {
  const scrollRef = useRef(null);
  const navigate  = useNavigate();
  const scroll = (dir) => scrollRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });

  return (
    <section className="py-20 relative overflow-hidden" style={{ background: '#ffffff' }}>
      <div className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(22,106,71,0.25), transparent)' }} />
      <div className="absolute bottom-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(22,106,71,0.25), transparent)' }} />

      <div className="max-w-7xl mx-auto px-4 md:px-6">

        {/* Heading row */}
        <div className="flex items-end justify-between mb-10">
          <motion.div
            initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] }}>
            <div className="section-label">
              <span className="w-6 h-px" style={{ background: '#166a47' }} /> Event Categories
            </div>
            <h2 className="section-title-luxury">
              Every Occasion,<br />
              <span className="text-gold-gradient">Perfectly Handled</span>
            </h2>
            <div className="gold-line" />
          </motion.div>

          <motion.div className="hidden md:flex items-center gap-2"
            initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.55 }}>
            <button onClick={() => scroll(-1)}
              className="w-10 h-10 flex items-center justify-center transition-all duration-200"
              style={{ border: '1px solid rgba(22,106,71,0.25)', color: '#166a47' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor='#166a47'; e.currentTarget.style.background='rgba(22,106,71,0.06)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(22,106,71,0.25)'; e.currentTarget.style.background='transparent'; }}>
              <ChevronLeftIcon size={16} />
            </button>
            <button onClick={() => scroll(1)}
              className="w-10 h-10 flex items-center justify-center transition-colors text-white"
              style={{ background: '#166a47' }}
              onMouseEnter={e => e.currentTarget.style.background='#24885f'}
              onMouseLeave={e => e.currentTarget.style.background='#166a47'}>
              <ChevronRightIcon size={16} />
            </button>
          </motion.div>
        </div>

        {/* Horizontal scroll */}
        <motion.div className="relative"
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.6 }}>

          <div ref={scrollRef}
            className="flex gap-4 overflow-x-auto scrollbar-hide pb-3"
            style={{ scrollSnapType: 'x mandatory' }}>
            {categories.map((cat, i) => (
              <motion.button
                key={cat.label}
                onClick={() => navigate(`/book-event?type=${encodeURIComponent(cat.label)}`)}
                className="group relative flex-shrink-0 w-48 h-64 overflow-hidden cursor-pointer focus:outline-none"
                style={{ minWidth: '192px', scrollSnapAlign: 'start' }}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: Math.min(i * 0.05, 0.5) }}
                whileHover={{ scale: 1.03, transition: { duration: 0.2 } }}
                whileTap={{ scale: 0.97 }}>

                <img src={cat.img} alt={cat.label}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  loading="lazy" />

                {/* Dark gradient — text needs to be readable on any photo */}
                <div className="absolute inset-0"
                  style={{ background: 'linear-gradient(to top, rgba(26,20,0,0.85) 0%, rgba(26,20,0,0.15) 60%, transparent 100%)' }} />

                {/* Gold border on hover */}
                <div className="absolute inset-0 border-2 border-transparent group-hover:border-gold/70 transition-all duration-300" />
                <div className="absolute top-0 left-0 w-0 h-0 group-hover:w-8 group-hover:h-8 transition-all duration-300"
                  style={{ borderTop: '2px solid #166a47', borderLeft: '2px solid #166a47' }} />
                <div className="absolute bottom-0 right-0 w-0 h-0 group-hover:w-8 group-hover:h-8 transition-all duration-300"
                  style={{ borderBottom: '2px solid #166a47', borderRight: '2px solid #166a47' }} />

                {/* Book badge */}
                <div className="absolute top-3 right-3 text-[9px] font-extrabold tracking-widest uppercase px-2 py-1 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-1 group-hover:translate-y-0 text-white"
                  style={{ background: '#166a47' }}>
                  Book
                </div>

                {/* Label */}
                <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-1 group-hover:translate-y-0 transition-transform duration-300">
                  <p className="text-white font-bold text-sm tracking-wide leading-tight group-hover:text-gold-bright transition-colors duration-300">
                    {cat.label}
                  </p>
                  <p className="text-[10px] mt-0.5 tracking-widest opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ color: 'rgba(47,160,125,0.8)' }}>
                    {cat.desc} →
                  </p>
                </div>
              </motion.button>
            ))}
          </div>

          {/* Fade edges */}
          <div className="absolute top-0 left-0 bottom-3 w-8 pointer-events-none"
            style={{ background: 'linear-gradient(to right, #ffffff, transparent)' }} />
          <div className="absolute top-0 right-0 bottom-3 w-16 pointer-events-none"
            style={{ background: 'linear-gradient(to left, #ffffff, transparent)' }} />
        </motion.div>

        {/* Mobile arrows */}
        <div className="flex items-center justify-between mt-5 md:hidden">
          <p className="text-xs tracking-widest" style={{ color: '#6f9384' }}>← Swipe to explore</p>
          <div className="flex gap-2">
            <button onClick={() => scroll(-1)}
              className="w-9 h-9 flex items-center justify-center transition-all"
              style={{ border: '1px solid rgba(22,106,71,0.25)', color: '#166a47' }}>
              <ChevronLeftIcon size={14} />
            </button>
            <button onClick={() => scroll(1)}
              className="w-9 h-9 flex items-center justify-center text-white"
              style={{ background: '#166a47' }}>
              <ChevronRightIcon size={14} />
            </button>
          </div>
        </div>

        {/* View all */}
        <motion.div className="text-center mt-10"
          initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.2 }}>
          <button onClick={() => navigate('/book-event')}
            className="btn-outline-luxury inline-flex items-center gap-2 py-3 px-8 text-xs">
            View All {categories.length} Event Types
            <ArrowRightIcon size={13} className="text-current" />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
