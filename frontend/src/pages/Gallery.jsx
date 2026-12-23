import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

import weddingImg from '../assets/wedding.webp';
import birthdayImg from '../assets/birthday.webp';
import cateringImg from '../assets/catering.jpg';
import djImg from '../assets/dj.jpg';
import decorationImg from '../assets/decoration.jpg';
import babyshowerImg from '../assets/babyshower.webp';
import engagementImg from '../assets/engadgement.jpg';
import photographyImg from '../assets/photography.jpg';
import mehendiImg from '../assets/mehendi.jpg';
import giftHamperImg from '../assets/gift-hamper.jpg';
import giftReturnImg from '../assets/gift-returngifts.jpg';
import chendaImg from '../assets/chenda.jpg';

const PHOTOS = [
  { id: 1, src: weddingImg, cat: 'Weddings', title: 'Traditional Wedding Stage · [Placeholder]' },
  { id: 2, src: birthdayImg, cat: 'Birthdays', title: 'Milestone Birthday Styling · [Placeholder]' },
  { id: 3, src: giftHamperImg, cat: 'Gifts', title: 'Curated Celebration Hamper · [Placeholder]' },
  { id: 4, src: decorationImg, cat: 'Decor', title: 'Floral Backdrop Study · [Placeholder]' },
  { id: 5, src: engagementImg, cat: 'Weddings', title: 'Engagement Evening · [Placeholder]' },
  { id: 6, src: babyshowerImg, cat: 'Celebrations', title: 'Valaikappu Gathering · [Placeholder]' },
  { id: 7, src: mehendiImg, cat: 'Weddings', title: 'Mehendi Courtyard · [Placeholder]' },
  { id: 8, src: giftReturnImg, cat: 'Gifts', title: 'Wedding Return Gift Boxes · [Placeholder]' },
  { id: 9, src: cateringImg, cat: 'Celebrations', title: 'Banquet Hospitality · [Placeholder]' },
  { id: 10, src: photographyImg, cat: 'Weddings', title: 'Candid Portrait Session · [Placeholder]' },
  { id: 11, src: chendaImg, cat: 'Celebrations', title: 'Traditional Percussion · [Placeholder]' },
  { id: 12, src: djImg, cat: 'Celebrations', title: 'Evening Sound & Light · [Placeholder]' },
];

const CATS = ['All', 'Weddings', 'Birthdays', 'Decor', 'Gifts', 'Celebrations'];

export default function Gallery() {
  const { lang } = useLanguage();
  const [activeCat, setActiveCat] = useState('All');
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    document.title = lang === 'ta' ? 'படத் தொகுப்பு — கென்ஸ் ஈவென்ட்ஸ்' : 'Gallery — Kens Events';
  }, [lang]);

  const filtered = activeCat === 'All' ? PHOTOS : PHOTOS.filter((p) => p.cat === activeCat);

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightbox(null);
      if (e.key === 'ArrowRight') setLightbox((i) => (i + 1) % filtered.length);
      if (e.key === 'ArrowLeft') setLightbox((i) => (i - 1 + filtered.length) % filtered.length);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [lightbox, filtered.length]);

  return (
    <div className="bg-canvas text-ink">
      <section className="border-b bg-canvas py-14 sm:py-20" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens">
          <p className="eyebrow-text mb-2.5">{lang === 'ta' ? 'புகைப்படத் தொகுப்பு' : 'Visual Archive'}</p>
          <h1 className="font-serif text-4xl font-normal text-ink sm:text-5xl">Gallery</h1>
          <p className="mt-3 max-w-xl text-sm text-ink-secondary">
            Curated frames from weddings, birthdays, floral styling, and gift packaging. Replace placeholder captions with venue credits before launch.
          </p>
        </div>
      </section>

      <section className="border-b bg-canvas py-4" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens flex gap-6 overflow-x-auto scrollbar-hide">
          {CATS.map((cat) => {
            const active = activeCat === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCat(cat);
                  setLightbox(null);
                }}
                className={`relative min-h-[44px] flex-shrink-0 whitespace-nowrap text-[13px] font-medium transition-colors ${
                  active ? 'text-brand' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {cat}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[1.5px]" style={{ backgroundColor: 'var(--color-brand)' }} />
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section className="section-kens bg-canvas">
        <div className="container-kens columns-2 gap-4 space-y-4 md:columns-3 lg:columns-4 lg:gap-5 lg:space-y-5">
          {filtered.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setLightbox(idx)}
              className="group block w-full break-inside-avoid text-left focus-visible:outline-offset-4"
            >
              <div
                className="overflow-hidden rounded-[2px] bg-canvas-alt"
                style={{ aspectRatio: idx % 3 === 0 ? '4/5' : idx % 3 === 1 ? '4/3' : '1/1' }}
              >
                <img
                  src={photo.src}
                  alt={photo.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 ease-editorial group-hover:scale-[1.03]"
                />
              </div>
              <p className="mt-2 text-xs text-ink-muted">{photo.title}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox !== null && filtered[lightbox] && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/92 p-4" role="dialog" aria-modal="true">
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close lightbox"
              className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-white hover:bg-white/10"
            >
              <X className="h-5 w-5" strokeWidth={1.4} />
            </button>

            <button
              type="button"
              onClick={() => setLightbox((i) => (i - 1 + filtered.length) % filtered.length)}
              aria-label="Previous image"
              className="absolute left-3 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-white hover:bg-white/10 sm:left-6"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={1.4} />
            </button>

            <motion.figure
              key={filtered[lightbox].id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="max-h-[84dvh] max-w-4xl text-center"
            >
              <img
                src={filtered[lightbox].src}
                alt={filtered[lightbox].title}
                className="mx-auto max-h-[76dvh] w-auto rounded-[2px] object-contain"
              />
              <figcaption className="mt-4 text-xs text-[#E4E1DA]">
                {filtered[lightbox].cat} — {filtered[lightbox].title}
              </figcaption>
            </motion.figure>

            <button
              type="button"
              onClick={() => setLightbox((i) => (i + 1) % filtered.length)}
              aria-label="Next image"
              className="absolute right-3 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-white hover:bg-white/10 sm:right-6"
            >
              <ChevronRight className="h-5 w-5" strokeWidth={1.4} />
            </button>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
