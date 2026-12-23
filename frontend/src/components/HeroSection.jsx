import { useState, useRef, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { SearchIcon, LocationIcon, CalendarIcon, PhoneIcon, SparkleIcon } from './LuxuryIcons';
import heroImg from '../assets/hero.png';

const eventTypes = [
  'Wedding','Birthday Party','Baby Shower','Engagement','Reception',
  'DJ Party','Corporate Event','Music Concert','Mehendi','Haldi Ceremony',
  'Anniversary','College Fest','Cultural Event','House Warming',
  'Naming Ceremony','Religious Function','Product Launch',
];
const cities = ['Edappadi','Salem','Namakkal','Erode','Coimbatore'];

const tags = ['Weddings','Birthdays','DJ Nights','Catering','Photography','Decoration','Mehendi'];

export default function HeroSection() {
  const [eventType, setEventType] = useState('');
  const [city, setCity]           = useState('');
  const [date, setDate]           = useState('');
  const navigate = useNavigate();
  const ref = useRef(null);

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start','end start'] });
  const bgY    = useTransform(scrollYProgress, [0, 1], ['0%', '25%']);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <section ref={ref} className="relative min-h-screen flex flex-col justify-center overflow-hidden">

      {/* ── Parallax background ── */}
      <motion.div className="absolute inset-0 z-0" style={{ y: bgY }}>
        <img src={heroImg} alt="" className="w-full h-full object-cover object-center scale-110" />
        {/* Strong light overlay — guarantees dark text is readable on any photo */}
        <div className="absolute inset-0"
          style={{ background: 'linear-gradient(to bottom, rgba(250,247,240,0.92) 0%, rgba(250,247,240,0.82) 40%, rgba(250,247,240,0.95) 100%)' }} />
        <div className="absolute inset-0 opacity-[0.10]"
          style={{ background: 'radial-gradient(ellipse 80% 50% at 50% 0%, #166a47, transparent)' }} />
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: 'linear-gradient(#166a47 1px,transparent 1px),linear-gradient(90deg,#166a47 1px,transparent 1px)', backgroundSize: '90px 90px' }} />
      </motion.div>

      {/* ── Floating orbs ── */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <motion.div className="absolute w-[500px] h-[500px] rounded-full top-[-150px] right-[-100px] opacity-[0.08]"
          style={{ background: 'radial-gradient(circle, #166a47, transparent)' }}
          animate={{ scale: [1, 1.15, 1], rotate: [0, 15, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div className="absolute w-[300px] h-[300px] rounded-full bottom-20 left-[-50px] opacity-[0.06]"
          style={{ background: 'radial-gradient(circle, #24885f, transparent)' }}
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 2 }} />
      </div>

      {/* ── Content ── */}
      <motion.div style={{ opacity }}
        className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 pt-24 pb-20 text-center w-full">

        {/* Eyebrow pill */}
        <motion.div
          className="inline-flex items-center gap-3 mb-8 px-5 py-2.5 border"
          style={{ background: 'rgba(22,106,71,0.07)', borderColor: 'rgba(22,106,71,0.25)' }}
          initial={false} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}>
          <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#166a47' }} />
          <span className="text-[11px] font-bold tracking-[0.35em] uppercase" style={{ color: '#166a47' }}>
            Premium Event Management — Edappadi, Tamil Nadu
          </span>
          <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#166a47' }} />
        </motion.div>

        {/* Headline */}
        <motion.h1
          className="text-5xl sm:text-7xl md:text-8xl lg:text-[6rem] font-extrabold leading-[0.92] tracking-tight mb-6"
          style={{ color: '#0c241a' }}
          initial={false} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}>
          <span style={{ color: '#0c241a' }}>Edappadi</span>
          <br />
          <span className="text-gold-gradient italic font-light">Event</span>
          <span style={{ color: '#0c241a' }}> Management</span>
        </motion.h1>

        <motion.div className="w-20 h-0.5 mx-auto mb-6"
          style={{ background: 'linear-gradient(90deg, #166a47, #2fa07d)' }}
          initial={false} animate={{ scaleX: 1 }}
          transition={{ duration: 0.7, delay: 0.55, ease: 'easeOut' }} />

        <motion.p
          className="text-base md:text-xl max-w-2xl mx-auto leading-relaxed mb-8"
          style={{ color: '#1c4a37' }}
          initial={false} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}>
          Tamil Nadu's most trusted luxury event management company — extraordinary experiences, crafted with precision and passion.
        </motion.p>

        {/* Service tags */}
        <motion.div className="flex flex-wrap justify-center gap-2 mb-10"
          initial={false} animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.65 }}>
          {tags.map((t, i) => (
            <motion.span key={t}
              className="text-[11px] font-bold px-4 py-1.5 tracking-widest uppercase cursor-default backdrop-blur-sm transition-all duration-300"
              style={{ color: '#166a47', border: '1px solid rgba(22,106,71,0.3)', background: 'rgba(255,255,255,0.6)' }}
              initial={false} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.7 + i * 0.05 }}
              whileHover={{ background: 'rgba(22,106,71,0.1)', borderColor: '#166a47' }}>
              {t}
            </motion.span>
          ))}
        </motion.div>

        {/* CTA Buttons */}
        <motion.div className="flex flex-col sm:flex-row gap-4 justify-center mb-14"
          initial={false} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.75 }}>
          <motion.a
            href="https://wa.me/917092668847?text=Hi%2C%20I%20want%20to%20book%20an%20event"
            target="_blank" rel="noreferrer"
            className="btn-luxury text-sm px-10 py-4 inline-flex items-center justify-center gap-2 group"
            whileHover={{ scale: 1.04, boxShadow: '0 0 40px rgba(31,138,95,0.4)' }}
            whileTap={{ scale: 0.97 }}>
            <SparkleIcon size={15} className="text-current group-hover:rotate-12 transition-transform duration-300" />
            Book Your Event Now
          </motion.a>
          <motion.button
            onClick={() => navigate('/services')}
            className="btn-outline-luxury text-sm px-10 py-4 group"
            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
            Explore Our Services
          </motion.button>
        </motion.div>

        {/* Search box */}
        <motion.div
          className="max-w-4xl mx-auto mb-12"
          initial={false} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.9 }}>
          <div className="p-1" style={{ background: 'rgba(255,255,255,0.92)', border: '1.5px solid rgba(22,106,71,0.25)', boxShadow: '0 20px 60px rgba(22,106,71,0.15)' }}>
            <div className="flex flex-col sm:flex-row">
              {[
                { icon: <SearchIcon size={14} />, value: eventType, onChange: e => setEventType(e.target.value), type: 'select', options: eventTypes, placeholder: 'Select Event Type' },
                { icon: <LocationIcon size={14} />, value: city, onChange: e => setCity(e.target.value), type: 'select', options: cities, placeholder: 'Select City' },
              ].map((field, idx) => (
                <div key={idx} className="flex-1 relative border-b sm:border-b-0 sm:border-r" style={{ borderColor: 'rgba(22,106,71,0.15)' }}>
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#166a47' }}>
                    {field.icon}
                  </div>
                  <select value={field.value} onChange={field.onChange}
                    className="w-full pl-10 pr-4 py-4 text-sm focus:outline-none appearance-none cursor-pointer"
                    style={{
                      background: '#ffffff',
                      color: field.value ? '#0c241a' : '#6f9384',
                    }}>
                    <option value="" style={{ background: '#ffffff', color: '#0c241a' }}>{field.placeholder}</option>
                    {field.options.map(t => <option key={t} value={t} style={{ background: '#ffffff', color: '#0c241a' }}>{t}</option>)}
                  </select>
                </div>
              ))}
              <div className="flex-1 relative border-b sm:border-b-0 sm:border-r" style={{ borderColor: 'rgba(22,106,71,0.15)' }}>
                <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#166a47' }}>
                  <CalendarIcon size={14} />
                </div>
                <input type="date" value={date} onChange={e => setDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-4 text-sm focus:outline-none cursor-pointer [color-scheme:light]"
                  style={{ background: '#ffffff', color: date ? '#0c241a' : '#6f9384' }} />
              </div>
              <motion.button
                onClick={() => {
                  const params = new URLSearchParams();
                  if (eventType) params.set('type', eventType);
                  if (city)      params.set('city', city);
                  if (date)      params.set('date', date);
                  navigate(`/book-event${params.toString() ? '?' + params.toString() : ''}`);
                }}
                className="btn-luxury px-8 py-4 text-xs whitespace-nowrap"
                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                Search
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Trust stats */}
        <motion.div
          className="grid grid-cols-2 sm:grid-cols-4 max-w-2xl mx-auto"
          initial={false} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 1.0 }}>
          {[
            { val: '500+', label: 'Events Done' },
            { val: '2025', label: 'Established' },
            { val: '4.9★', label: 'Google Rating' },
            { val: '100%', label: 'Satisfaction' },
          ].map(({ val, label }, i) => (
            <motion.div key={label}
              className="text-center px-4 py-4 -ml-px -mt-px transition-all duration-300 group cursor-default"
              style={{ border: '1px solid rgba(22,106,71,0.2)', background: 'rgba(255,255,255,0.65)' }}
              whileHover={{ background: 'rgba(22,106,71,0.08)', y: -2 }}>
              <div className="text-2xl font-extrabold text-gold-gradient mb-1">{val}</div>
              <div className="text-[10px] tracking-widest uppercase" style={{ color: '#40695a' }}>{label}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* Live bar */}
        <motion.div
          className="mt-10 inline-flex items-center gap-3 px-5 py-3"
          style={{ background: 'rgba(255,255,255,0.8)', border: '1px solid rgba(22,106,71,0.2)', backdropFilter: 'blur(12px)' }}
          initial={false} animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1.15 }}>
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400" />
          </span>
          <span className="text-xs" style={{ color: '#2e5043' }}>Available now —</span>
          <a href="tel:+917092668847"
            className="text-xs font-bold tracking-wider transition-colors flex items-center gap-1.5"
            style={{ color: '#166a47' }}>
            <PhoneIcon size={12} className="text-current inline" />
            +91 70926 68847
          </a>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        initial={false} animate={{ opacity: 1 }}
        transition={{ delay: 1.3, duration: 0.6 }}>
        <span className="text-[10px] font-bold tracking-[0.3em] uppercase" style={{ color: 'rgba(22,106,71,0.6)' }}>Scroll</span>
        <motion.div className="w-px h-10"
          style={{ background: 'linear-gradient(to bottom, #166a47, transparent)' }}
          animate={{ scaleY: [1, 0.4, 1], originY: 0 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }} />
      </motion.div>
    </section>
  );
}
