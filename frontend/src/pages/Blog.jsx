import { useState, useEffect } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

import weddingImg from '../assets/wedding.webp';
import birthdayImg from '../assets/birthday.webp';
import decorationImg from '../assets/decoration.jpg';
import cateringImg from '../assets/catering.jpg';
import giftReturnImg from '../assets/gift-returngifts.jpg';
import photographyImg from '../assets/photography.jpg';

const POSTS = [
  {
    id: 1,
    img: weddingImg,
    cat: 'Weddings',
    title: 'Planning a South Indian wedding with calm timelines',
    excerpt: 'A practical sequence covering venues, floral styling, photography, and return gifts well before the muhurtham.',
    body: 'Begin six months out by locking your preferred date and venue. Four months prior, establish your floral palette and guest-hospitality rhythm. Finalise return-gift quantities and personalised tags at least four weeks before the ceremony so packing stays unhurried.',
    date: '[Placeholder Date]',
    readTime: '4 min read',
  },
  {
    id: 2,
    img: birthdayImg,
    cat: 'Birthdays',
    title: 'Thoughtful milestone birthday styling at any scale',
    excerpt: 'Warm lighting, restrained palettes, and personal keepsake tables that photograph effortlessly.',
    body: 'Choose one calm base colour, pair it with fresh greenery or subtle brass accents, and focus investment on lighting and a single composed focal wall. Small personalised favours leave a lasting impression without clutter.',
    date: '[Placeholder Date]',
    readTime: '3 min read',
  },
  {
    id: 3,
    img: giftReturnImg,
    cat: 'Gifting',
    title: 'Selecting wedding return gifts guests keep',
    excerpt: 'How to pair useful keepsakes with understated wrapping for Tamil weddings and receptions.',
    body: 'Practical, tactile pieces — framed prints, artisan chocolates, or understated hampers — feel more considered than disposable novelties. Matching ribbon tones with your invitation card ties the whole celebration together.',
    date: '[Placeholder Date]',
    readTime: '3 min read',
  },
  {
    id: 4,
    img: decorationImg,
    cat: 'Decor',
    title: 'Fresh jasmine & modern minimal backdrops',
    excerpt: 'Balancing heritage botanicals with clean architectural framing.',
    body: 'Traditional Tamil florals such as jasmine and marigold look timeless when set against ivory linen or muted timber arches instead of heavy glossy panels.',
    date: '[Placeholder Date]',
    readTime: '3 min read',
  },
  {
    id: 5,
    img: cateringImg,
    cat: 'Hospitality',
    title: 'Structuring menus for multi-generational gatherings',
    excerpt: 'Blending classic banana-leaf comfort with lighter contemporary counters.',
    body: 'Balance familiar morning tiffin or traditional sadhya staples with well-paced beverage and dessert service so elder and younger guests alike feel welcomed.',
    date: '[Placeholder Date]',
    readTime: '4 min read',
  },
  {
    id: 6,
    img: photographyImg,
    cat: 'Photography',
    title: 'Candid storytelling vs. classic family portraits',
    excerpt: 'Why quiet scheduling guarantees both natural emotion and complete group archives.',
    body: 'Reserve a dedicated calm 20-minute window for formal family portraits right after the core ritual, leaving the remainder of the celebration open for unposed natural-light frames.',
    date: '[Placeholder Date]',
    readTime: '3 min read',
  },
];

const CATS = ['All', 'Weddings', 'Birthdays', 'Gifting', 'Decor', 'Hospitality', 'Photography'];

export default function Blog() {
  const { lang } = useLanguage();
  const [activeCat, setActiveCat] = useState('All');
  const [reading, setReading] = useState(null);

  useEffect(() => {
    document.title = lang === 'ta' ? 'குறிப்புகள் — கென்ஸ் ஈவென்ட்ஸ்' : 'Journal — Kens Events';
  }, [lang]);

  const filtered = activeCat === 'All' ? POSTS : POSTS.filter((p) => p.cat === activeCat);

  return (
    <div className="bg-canvas text-ink">
      <section className="border-b bg-canvas py-14 sm:py-20" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens">
          <p className="eyebrow-text mb-2.5">{lang === 'ta' ? 'குறிப்புகள்' : 'Editorial Journal'}</p>
          <h1 className="font-serif text-4xl font-normal text-ink sm:text-5xl">Notes &amp; guides</h1>
          <p className="mt-3 max-w-xl text-sm text-ink-secondary">
            Practical perspectives on Tamil weddings, milestone birthdays, floral styling, and curated gifting.
          </p>
        </div>
      </section>

      <section className="border-b bg-canvas py-4" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens flex gap-6 overflow-x-auto scrollbar-hide">
          {CATS.map((c) => {
            const active = activeCat === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setActiveCat(c)}
                className={`relative min-h-[44px] flex-shrink-0 whitespace-nowrap text-[13px] font-medium transition-colors ${
                  active ? 'text-brand' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {c}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[1.5px]" style={{ backgroundColor: 'var(--color-brand)' }} />
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section className="section-kens bg-canvas">
        <div className="container-kens grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((post) => (
            <article key={post.id} className="group flex flex-col">
              <button type="button" onClick={() => setReading(post)} className="text-left flex flex-col flex-1">
                <div className="aspect-[16/10] w-full overflow-hidden rounded-[2px] bg-canvas-alt">
                  <img
                    src={post.img}
                    alt={post.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 ease-editorial group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-4 flex items-center gap-3 text-xs text-ink-muted">
                  <span className="eyebrow-text">{post.cat}</span>
                  <span>·</span>
                  <span>{post.readTime}</span>
                </div>
                <h2 className="mt-2 font-serif text-2xl font-medium leading-snug text-ink transition-colors group-hover:text-brand">
                  {post.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{post.excerpt}</p>
                <span className="mt-auto pt-4 inline-flex items-center gap-1.5 text-xs font-medium text-ink group-hover:text-brand">
                  Read note <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.4} />
                </span>
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Comfortable Reading Modal */}
      {reading && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button
            type="button"
            aria-label="Close article"
            onClick={() => setReading(null)}
            className="absolute inset-0 h-full w-full cursor-default"
            style={{ backgroundColor: 'var(--scrim-overlay)' }}
          />
          <article
            className="relative z-10 max-h-[88dvh] w-full max-w-[680px] overflow-y-auto rounded-[8px] border bg-surface p-6 shadow-elevated sm:p-10"
            style={{ borderColor: 'var(--color-border)' }}
          >
            <div className="mb-6 flex items-center justify-between">
              <span className="eyebrow-text">{reading.cat} · {reading.readTime}</span>
              <button type="button" onClick={() => setReading(null)} className="icon-btn" aria-label="Close">
                <X className="h-5 w-5" strokeWidth={1.35} />
              </button>
            </div>
            <h2 className="font-serif text-3xl font-medium leading-tight text-ink sm:text-4xl">
              {reading.title}
            </h2>
            <p className="mt-2 text-xs text-ink-muted">{reading.date}</p>
            <div className="my-6 aspect-[16/10] overflow-hidden rounded-[2px] bg-canvas-alt">
              <img src={reading.img} alt={reading.title} className="h-full w-full object-cover" />
            </div>
            <p className="text-[15px] leading-relaxed text-ink-secondary">{reading.excerpt}</p>
            <p className="mt-4 text-[15px] leading-relaxed text-ink-secondary">{reading.body}</p>
            <div className="mt-8 border-t pt-6" style={{ borderColor: 'var(--color-border)' }}>
              <Link to="/book-event" onClick={() => setReading(null)} className="btn-primary">
                Plan an event
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </Link>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
