import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

import weddingImg from '../assets/wedding.webp';
import birthdayImg from '../assets/birthday.webp';
import giftHamperImg from '../assets/gift-hamper.jpg';
import decorationImg from '../assets/decoration.jpg';

const VALUES = [
  { num: '01', title: 'Restraint & Craft', desc: 'Every garland, stage proportion, and ribbon wrap is composed calmly without clutter.' },
  { num: '02', title: 'Clarity & Honesty', desc: 'Transparent estimates and thoughtful guidance from first enquiry through event day.' },
  { num: '03', title: 'Regional Warmth', desc: 'Rooted in Tamil Nadu traditions while welcoming modern minimal tastes across generations.' },
];

export default function About() {
  const { lang } = useLanguage();

  useEffect(() => {
    document.title = lang === 'ta' ? 'எங்களைப்பற்றி — கென்ஸ் ஈவென்ட்ஸ்' : 'About — Kens Events';
  }, [lang]);

  return (
    <div className="bg-canvas text-ink">
      <section className="border-b bg-canvas py-16 sm:py-24" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens max-w-4xl text-center">
          <p className="eyebrow-text mb-3">{lang === 'ta' ? 'எங்களைப்பற்றி' : 'About Kens Events'}</p>
          <h1 className="font-serif text-4xl font-normal leading-[1.1] text-ink sm:text-5xl lg:text-[3.5rem]">
            Celebrations rooted in warmth, composed with calm
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
            Kens Events brings together South Indian wedding &amp; birthday planning with a curated gift boutique — serving families across Salem, Edappadi, Namakkal, Erode, and Coimbatore.
          </p>
        </div>
      </section>

      <section className="section-kens bg-canvas">
        <div className="container-kens grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <p className="eyebrow-text">Our Philosophy</p>
            <h2 className="font-serif text-3xl font-medium leading-tight text-ink sm:text-4xl">
              Two offerings under one thoughtful roof
            </h2>
            <p className="text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
              [Placeholder brand story — share your founding year, team lead names, and studio origin story here before launch.]
            </p>
            <p className="text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
              Whether coordinating a morning muhurtham, an intimate birthday dinner, or a table of hand-wrapped return gifts, our goal remains quiet: clear planning, dignified aesthetics, and genuine care for your guests.
            </p>
            <div className="pt-2">
              <Link to="/book-event" className="btn-primary">
                Plan an event
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:col-span-6">
            <div className="aspect-[4/5] overflow-hidden rounded-[2px] bg-canvas-alt">
              <img src={weddingImg} alt="Tamil wedding celebration" className="h-full w-full object-cover" loading="lazy" />
            </div>
            <div className="mt-8 aspect-[4/5] overflow-hidden rounded-[2px] bg-canvas-alt">
              <img src={giftHamperImg} alt="Curated gift hampers" className="h-full w-full object-cover" loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      <section className="section-kens border-y bg-canvas-alt" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens">
          <div className="mb-12 max-w-xl">
            <p className="eyebrow-text mb-2">Principles</p>
            <h2 className="font-serif text-3xl font-medium text-ink sm:text-4xl">What guides every detail</h2>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {VALUES.map((v) => (
              <div key={v.num} className="border-t pt-6" style={{ borderColor: 'var(--color-gold-line)' }}>
                <span className="font-serif text-3xl font-normal text-champagne-text tabular-nums">{v.num}</span>
                <h3 className="mt-4 font-serif text-2xl font-medium text-ink">{v.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-kens bg-canvas">
        <div className="container-kens grid grid-cols-2 gap-4 sm:gap-6">
          <div className="aspect-[16/10] overflow-hidden rounded-[2px] bg-canvas-alt">
            <img src={birthdayImg} alt="Birthday celebration" className="h-full w-full object-cover" loading="lazy" />
          </div>
          <div className="aspect-[16/10] overflow-hidden rounded-[2px] bg-canvas-alt">
            <img src={decorationImg} alt="Floral stage styling" className="h-full w-full object-cover" loading="lazy" />
          </div>
        </div>
      </section>
    </div>
  );
}
