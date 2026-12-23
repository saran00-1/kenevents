import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PhoneCallIcon, SearchIcon, CalendarIcon, PartyIcon, LuxuryIconBox } from './LuxuryIcons';

const steps = [
  { Icon: PhoneCallIcon, num: '01', title: 'Contact Us',         detail: 'Available 9 AM–9 PM', desc: 'Call, WhatsApp, or fill our booking form. We respond within 30 minutes — guaranteed.' },
  { Icon: SearchIcon,    num: '02', title: 'Free Consultation',  detail: 'In-person or by phone', desc: 'We understand your vision, budget, and requirements in a free, no-obligation consultation.' },
  { Icon: CalendarIcon,  num: '03', title: 'Confirm & Book',     detail: '25% advance secures date', desc: 'Choose your date, finalise your package, and pay a small advance to lock your slot.' },
  { Icon: PartyIcon,     num: '04', title: 'Celebrate in Style', detail: '100% stress-free', desc: 'Relax — our expert team handles every single detail. You just enjoy every moment.' },
];

export default function HowItWorks() {
  return (
    <section className="py-24 relative overflow-hidden" style={{ background: '#f8fbf9' }}>
      <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(22,106,71,0.3), transparent)' }} />
      <div className="absolute bottom-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(22,106,71,0.3), transparent)' }} />
      {/* Subtle grid */}
      <div className="absolute inset-0 opacity-[0.025]"
        style={{ backgroundImage: 'linear-gradient(#166a47 1px,transparent 1px),linear-gradient(90deg,#166a47 1px,transparent 1px)', backgroundSize: '60px 60px' }} />

      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <motion.div className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.55 }}>
          <div className="section-label justify-center">
            <span className="w-6 h-px" style={{ background: '#166a47' }} /> Simple Process <span className="w-6 h-px" style={{ background: '#166a47' }} />
          </div>
          <h2 className="section-title-luxury">How It <span className="text-gold-gradient">Works</span></h2>
          <div className="gold-line-center" />
          <p className="max-w-xl mx-auto text-sm" style={{ color: '#2e5043' }}>Four simple steps from your first call to the perfect celebration.</p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {/* Connector */}
          <div className="hidden lg:block absolute top-14 left-[12.5%] right-[12.5%] h-px z-0"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(22,106,71,0.2), transparent)' }}>
            <motion.div className="absolute inset-0"
              style={{ background: 'linear-gradient(90deg, transparent, #166a47, transparent)' }}
              initial={{ scaleX: 0, originX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.4, delay: 0.5, ease: 'easeInOut' }} />
          </div>

          {steps.map(({ Icon, num, title, desc, detail }, i) => (
            <motion.div key={num}
              className="relative z-10 group"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: i * 0.13 }}>

              <div className="p-7 h-full relative overflow-hidden transition-all duration-400"
                style={{ background: '#ffffff', border: '1px solid rgba(22,106,71,0.15)', boxShadow: '0 4px 20px rgba(0,0,0,0.04)' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(22,106,71,0.4)'; e.currentTarget.style.boxShadow='0 20px 50px rgba(22,106,71,0.12)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(22,106,71,0.15)'; e.currentTarget.style.boxShadow='0 4px 20px rgba(0,0,0,0.04)'; }}>

                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(22,106,71,0.06), transparent 70%)' }} />

                <div className="relative flex justify-center mb-6">
                  <div className="relative w-14 h-14 flex items-center justify-center"
                    style={{ border: '1.5px solid rgba(22,106,71,0.3)' }}>
                    <span className="text-2xl">{['📞','🔍','📅','🎉'][i]}</span>
                  </div>
                  <span className="absolute -top-2 -right-2 w-6 h-6 flex items-center justify-center text-[10px] font-extrabold text-white"
                    style={{ background: '#166a47' }}>{num}</span>
                </div>

                <h3 className="font-bold text-sm tracking-wide mb-2.5 text-center transition-colors" style={{ color: '#0c241a' }}
                  onMouseEnter={e => e.target.style.color='#166a47'}
                  onMouseLeave={e => e.target.style.color='#0c241a'}>
                  {title}
                </h3>
                <p className="text-xs leading-relaxed text-center mb-4" style={{ color: '#40695a' }}>{desc}</p>

                <div className="text-center">
                  <span className="inline-block text-[9px] font-bold tracking-widest uppercase px-3 py-1"
                    style={{ border: '1px solid rgba(22,106,71,0.25)', color: '#166a47', background: 'rgba(22,106,71,0.05)' }}>
                    {detail}
                  </span>
                </div>
                <div className="absolute bottom-0 left-0 h-0.5 w-0 group-hover:w-full transition-all duration-500"
                  style={{ background: 'linear-gradient(90deg, #166a47, #2fa07d)' }} />
              </div>

              {i < steps.length - 1 && (
                <div className="lg:hidden flex justify-center mt-4 mb-2">
                  <div className="w-px h-8" style={{ background: 'linear-gradient(to bottom, rgba(22,106,71,0.4), transparent)' }} />
                </div>
              )}
            </motion.div>
          ))}
        </div>

        <motion.div className="text-center mt-14"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.3 }}>
          <a href="https://wa.me/917092668847?text=Hi%2C%20I%20want%20to%20book%20a%20free%20consultation"
            target="_blank" rel="noreferrer"
            className="btn-luxury px-10 py-4 text-xs inline-flex items-center gap-2">
            ✦ Book a Free Consultation
          </a>
          <p className="text-xs mt-3 tracking-widest" style={{ color: '#6f9384' }}>No obligation · Response within 30 minutes</p>
        </motion.div>
      </div>
    </section>
  );
}
