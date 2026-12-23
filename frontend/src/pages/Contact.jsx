import { useState, useEffect } from 'react';
import { Phone, Mail, MapPin, Clock, Check, ArrowRight, MessageCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Contact() {
  const { lang } = useLanguage();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    subject: 'Event Planning',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    document.title = lang === 'ta' ? 'தொடர்புக்கு — கென்ஸ் ஈவென்ட்ஸ்' : 'Contact — Kens Events';
  }, [lang]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const msg = encodeURIComponent(
      `Kens Events Enquiry\n\nName: ${form.name}\nPhone: ${form.phone}\nEmail: ${form.email}\nTopic: ${form.subject}\n\n${form.message}`
    );
    window.open(`https://wa.me/917092668847?text=${msg}`, '_blank', 'noopener,noreferrer');
    setSubmitted(true);
  };

  return (
    <div className="bg-canvas text-ink">
      <section className="border-b bg-canvas py-14 sm:py-20" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens">
          <p className="eyebrow-text mb-2.5">{lang === 'ta' ? 'தொடர்புக்கு' : 'Concierge'}</p>
          <h1 className="font-serif text-4xl font-normal text-ink sm:text-5xl">
            {lang === 'ta' ? 'உங்களுடன் உரையாடக் காத்திருக்கிறோம்' : 'Begin a conversation'}
          </h1>
          <p className="mt-3 max-w-xl text-sm text-ink-secondary">
            Enquire about upcoming weddings, birthdays, custom gift orders, or return-gift quantities.
          </p>
        </div>
      </section>

      <section className="section-kens bg-canvas">
        <div className="container-kens grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Directory */}
          <div className="space-y-8 lg:col-span-5">
            <div className="divide-y border-y" style={{ borderColor: 'var(--color-border)' }}>
              {[
                { Icon: Phone, label: 'Phone / WhatsApp', value: '+91 70926 68847', href: 'tel:+917092668847' },
                { Icon: Mail, label: 'Email', value: 'kavinku1122@gmail.com', href: 'mailto:kavinku1122@gmail.com' },
                { Icon: MapPin, label: 'Studio', value: 'Edappadi, Tamil Nadu – 637101', href: 'https://maps.google.com/?q=Edappadi' },
                { Icon: Clock, label: 'Hours', value: 'Monday – Sunday · 9:00 AM – 9:00 PM [Placeholder]', href: null },
              ].map(({ Icon, label, value, href }) => (
                <div key={label} className="flex items-start gap-4 py-5">
                  <Icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-ink-muted" strokeWidth={1.35} />
                  <div>
                    <p className="text-xs text-ink-muted">{label}</p>
                    {href ? (
                      <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="mt-0.5 block text-sm font-medium text-ink hover:text-brand break-all">
                        {value}
                      </a>
                    ) : (
                      <p className="mt-0.5 text-sm font-medium text-ink">{value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div>
              <p className="eyebrow-text mb-2">Service Regions</p>
              <p className="text-sm text-ink-secondary">
                Edappadi · Salem · Namakkal · Erode · Coimbatore &amp; surrounding districts.
              </p>
              <a
                href="https://wa.me/917092668847"
                target="_blank"
                rel="noreferrer"
                className="btn-secondary mt-5"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.4} />
                Open WhatsApp
              </a>
            </div>
          </div>

          {/* Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-[6px] border bg-surface p-6 sm:p-9" style={{ borderColor: 'var(--color-border)' }}>
              {submitted ? (
                <div className="py-12 text-center">
                  <div
                    className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full"
                    style={{ backgroundColor: 'var(--color-brand-soft)', color: 'var(--color-brand)' }}
                  >
                    <Check className="h-6 w-6" strokeWidth={1.6} />
                  </div>
                  <h2 className="font-serif text-3xl font-medium text-ink">Enquiry prepared</h2>
                  <p className="mx-auto mt-2 max-w-sm text-sm text-ink-secondary">
                    WhatsApp has opened with your message. Our coordinator will respond shortly.
                  </p>
                  <button type="button" onClick={() => setSubmitted(false)} className="btn-secondary mt-7">
                    Send another note
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <h2 className="font-serif text-2xl font-medium text-ink">Send a message</h2>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="ct-name" className="mb-1.5 block text-xs font-medium text-ink">Full name *</label>
                      <input id="ct-name" required value={form.name} onChange={(e) => set('name', e.target.value)} className="kens-input" />
                    </div>
                    <div>
                      <label htmlFor="ct-phone" className="mb-1.5 block text-xs font-medium text-ink">Phone *</label>
                      <input id="ct-phone" type="tel" required value={form.phone} onChange={(e) => set('phone', e.target.value)} className="kens-input tabular-nums" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="ct-email" className="mb-1.5 block text-xs font-medium text-ink">Email</label>
                      <input id="ct-email" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} className="kens-input" />
                    </div>
                    <div>
                      <label htmlFor="ct-subject" className="mb-1.5 block text-xs font-medium text-ink">Subject</label>
                      <select id="ct-subject" value={form.subject} onChange={(e) => set('subject', e.target.value)} className="kens-input cursor-pointer">
                        <option value="Event Planning">Event Planning</option>
                        <option value="Gift Boutique">Gift Boutique</option>
                        <option value="Bulk Return Gifts">Bulk Return Gifts</option>
                        <option value="General Enquiry">General Enquiry</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="ct-msg" className="mb-1.5 block text-xs font-medium text-ink">Message *</label>
                    <textarea id="ct-msg" rows={4} required value={form.message} onChange={(e) => set('message', e.target.value)} placeholder="Share dates, city, or gift ideas…" className="kens-input resize-none" />
                  </div>
                  <button type="submit" className="btn-primary w-full sm:w-auto">
                    Send via WhatsApp
                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
