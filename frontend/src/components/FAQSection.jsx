import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PlusIcon } from './LuxuryIcons';
import { useNavigate } from 'react-router-dom';

const faqs = [
  { q: 'How do I book an event?',              a: 'Call +91 70926 68847, WhatsApp us, or use our online booking form. We respond within 30 minutes and schedule a free consultation at your convenience.' },
  { q: 'Do you handle events outside Edappadi?', a: 'Yes — we serve Edappadi, Salem, Namakkal, Erode, Coimbatore and all surrounding Tamil Nadu regions. Travel charges may apply for distant locations.' },
  { q: 'Are all services handled in-house?',    a: '100% yes. Decoration, catering, photography, sound, makeup, and entertainment — all done by our own trained team. No outsourcing, no quality compromise.' },
  { q: 'What events do you manage?',            a: 'All types — weddings, birthdays, corporate events, baby showers, engagements, receptions, DJ parties, cultural events, religious functions, and much more.' },
  { q: 'How far in advance should I book?',     a: '2–4 weeks for smaller events, 2–3 months for weddings. Last-minute bookings are welcome when slots are available — just WhatsApp us.' },
  { q: 'What is your payment policy?',          a: 'A small advance secures your booking. Balance is paid on or before event day. Cash, UPI, and bank transfers accepted. No hidden charges — ever.' },
  { q: 'Can I order customised gifts?',         a: 'Yes! Visit our Gift Shop for photo frames, mugs, cushions, teddies, and hampers. Use the Custom Gift page for fully personalised orders.' },
  { q: 'Can I customise my package?',           a: 'Absolutely. Every package is built around your theme, budget, guest count, and vision. We never use a one-size-fits-all approach.' },
];

export default function FAQSection() {
  const [open, setOpen] = useState(0);
  const navigate = useNavigate();

  return (
    <section className="py-24 relative overflow-hidden" style={{ background: '#f8fbf9' }}>
      <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(22,106,71,0.3), transparent)' }} />

      <div className="max-w-3xl mx-auto px-4 md:px-6">
        <motion.div className="text-center mb-14"
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.55 }}>
          <div className="section-label justify-center">
            <span className="w-6 h-px" style={{ background: '#166a47' }} /> FAQ <span className="w-6 h-px" style={{ background: '#166a47' }} />
          </div>
          <h2 className="section-title-luxury">Frequently Asked <span className="text-gold-gradient">Questions</span></h2>
          <div className="gold-line-center" />
          <p className="text-sm" style={{ color: '#40695a' }}>Everything you need to know before booking.</p>
        </motion.div>

        <div className="space-y-2">
          {faqs.map((faq, i) => (
            <motion.div key={i}
              className="overflow-hidden"
              style={{ border: '1px solid rgba(22,106,71,0.15)' }}
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.05 }}>
              <button
                onClick={() => setOpen(open === i ? -1 : i)}
                className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left transition-all duration-300"
                style={{
                  background: open === i ? 'rgba(22,106,71,0.05)' : '#ffffff',
                  borderBottom: open === i ? '1px solid rgba(22,106,71,0.1)' : 'none',
                }}>
                <span className="font-medium text-sm leading-relaxed transition-colors"
                  style={{ color: open === i ? '#166a47' : '#0c241a' }}>
                  {faq.q}
                </span>
                <motion.div
                  className="flex-shrink-0 w-7 h-7 flex items-center justify-center transition-colors"
                  style={{ background: open === i ? '#166a47' : 'transparent', border: `1px solid ${open === i ? '#166a47' : 'rgba(22,106,71,0.25)'}`, color: open === i ? '#ffffff' : '#166a47' }}
                  animate={{ rotate: open === i ? 45 : 0 }}
                  transition={{ duration: 0.25 }}>
                  <PlusIcon size={12} />
                </motion.div>
              </button>

              <AnimatePresence>
                {open === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    style={{ overflow: 'hidden' }}>
                    <div className="px-6 pb-5 pt-1" style={{ background: 'rgba(22,106,71,0.02)' }}>
                      <p className="text-sm leading-relaxed pl-4" style={{ color: '#2e5043', borderLeft: '2px solid rgba(22,106,71,0.4)' }}>
                        {faq.a}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        <motion.div className="mt-14 text-center p-8"
          style={{ background: 'rgba(22,106,71,0.04)', border: '1.5px solid rgba(22,106,71,0.15)' }}
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.2 }}>
          <p className="text-sm mb-5" style={{ color: '#40695a' }}>Still have a question we didn't answer?</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <motion.button onClick={() => navigate('/contact')}
              className="btn-luxury px-8 py-3.5 text-xs"
              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
              Contact Us →
            </motion.button>
            <motion.a href="https://wa.me/917092668847" target="_blank" rel="noreferrer"
              className="btn-outline-luxury px-8 py-3.5 text-xs inline-flex items-center justify-center gap-2"
              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
              💬 WhatsApp Us
            </motion.a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
