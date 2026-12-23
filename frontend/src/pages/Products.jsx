import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X, ArrowRight, Calendar, Check, Phone, MessageCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

import weddingImg from '../assets/wedding.webp';
import birthdayImg from '../assets/birthday.webp';
import cateringImg from '../assets/catering.jpg';
import djImg from '../assets/dj.jpg';
import decorationImg from '../assets/decoration.jpg';
import photographyImg from '../assets/photography.jpg';
import babyshowerImg from '../assets/babyshower.webp';
import engagementImg from '../assets/engadgement.jpg';
import mehendiImg from '../assets/mehendi.jpg';
import bridalMakeupImg from '../assets/bridal-makeup.jpg';
import eventAnchoringImg from '../assets/event-anchoring.jpg';
import chendaImg from '../assets/chenda.jpg';
import customGiftsImg from '../assets/custom-gifts.jpg';

const RECEPTION_IMG = 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=900&q=80';
const HOUSEWARMING_IMG = 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=900&q=80';
const CORPORATE_IMG = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900&q=80';
const HALDI_IMG = 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=900&q=80';
const ANNIVERSARY_IMG = 'https://images.unsplash.com/photo-1529543544282-ea669407fca3?w=900&q=80';
const NAMING_IMG = 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=900&q=80';
const RELIGIOUS_IMG = 'https://images.unsplash.com/photo-1604881991720-f91add269bed?w=900&q=80';
const PRODUCTLAUNCH_IMG = 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=900&q=80';

const SERVICES = [
  {
    img: weddingImg,
    title: 'Wedding Planning',
    cat: 'Wedding',
    price: '₹50,000',
    desc: 'Complete South Indian wedding design and coordination — mandap, floral garlands, lighting, hospitality, and serene on-day execution.',
    tags: ['Stage Decor', 'Floral', 'Lighting', 'Coordination'],
    bookType: 'Wedding',
  },
  {
    img: birthdayImg,
    title: 'Birthday Party Setup',
    cat: 'Birthday',
    price: '₹8,000',
    desc: 'Thoughtful milestone birthday environments with bespoke styling, dessert tables, photo corners, and warm ambient lighting.',
    tags: ['Theme Styling', 'Photo Corner', 'Cake Table', 'Sound'],
    bookType: 'Birthday Party',
  },
  {
    img: engagementImg,
    title: 'Engagement Ceremony',
    cat: 'Engagement',
    price: '₹15,000',
    desc: 'Intimate engagement backdrops pairing fresh florals, brass accents, photography, and bridal styling.',
    tags: ['Stage', 'Flowers', 'Makeup', 'Photography'],
    bookType: 'Engagement',
  },
  {
    img: babyshowerImg,
    title: 'Baby Shower & Valaikappu',
    cat: 'Baby Shower',
    price: '₹6,000',
    desc: 'Graceful traditional valaikappu and contemporary baby shower setups with curated floral arches and family seating.',
    tags: ['Decoration', 'Catering', 'Games', 'Theme'],
    bookType: 'Baby Shower',
  },
  {
    img: receptionImgSafe(),
    title: 'Reception',
    cat: 'Reception',
    price: '₹30,000',
    desc: 'Refined evening reception staging with architectural backdrops, dinner lighting, sound engineering, and guest welcome desks.',
    tags: ['Grand Stage', 'Catering', 'Lighting', 'Floral'],
    bookType: 'Reception',
  },
  {
    img: decorationImg,
    title: 'Stage & Floral Decoration',
    cat: 'Decoration',
    price: '₹5,000',
    desc: 'Fresh jasmine, marigold, and minimalist botanical arrangements tailored to temple halls, lawns, and indoor ballrooms.',
    tags: ['Stage', 'Fresh Flowers', 'Backdrop', 'Theme'],
    bookType: 'Decoration',
  },
  {
    img: cateringImg,
    title: 'Premium Catering',
    cat: 'Catering',
    price: '₹120 / plate',
    desc: 'Traditional banana-leaf sadhya and contemporary multi-cuisine menus with disciplined service and live counters.',
    tags: ['Vegetarian', 'Non-Veg', 'Live Counter', 'Service'],
    bookType: 'Catering',
  },
  {
    img: photographyImg,
    title: 'Photography & Videography',
    cat: 'Photography',
    price: '₹8,000',
    desc: 'Natural-light candid storytelling, traditional portraits, aerial cinema, and thoughtfully graded heirloom albums.',
    tags: ['Candid', 'Drone', 'Cinematic', 'Pre-Wedding'],
    bookType: 'Photography',
  },
  {
    img: djImg,
    title: 'DJ & Sound System',
    cat: 'DJ & Sound',
    price: '₹6,000',
    desc: 'Clean acoustic reinforcement, tasteful stage lighting, and experienced DJ curation calibrated for family celebrations.',
    tags: ['DJ', 'PA System', 'Lighting', 'Acoustic'],
    bookType: 'DJ Party',
  },
  {
    img: mehendiImg,
    title: 'Mehendi Ceremony',
    cat: 'Mehendi',
    price: '₹8,000',
    desc: 'Sunlit courtyard styling, comfortable floor seating, experienced bridal mehendi artists, and gentle playlists.',
    tags: ['Artist', 'Courtyard Decor', 'Music', 'Hospitality'],
    bookType: 'Mehendi',
  },
  {
    img: HALDI_IMG,
    title: 'Haldi Ceremony',
    cat: 'Haldi',
    price: '₹7,000',
    desc: 'Fresh marigold canopies, brass urulis, bright daytime framing, and candid coverage.',
    tags: ['Floral Decor', 'Brass Props', 'Photography', 'Music'],
    bookType: 'Haldi Ceremony',
  },
  {
    img: HOUSEWARMING_IMG,
    title: 'House Warming Ceremony',
    cat: 'House Warming',
    price: '₹10,000',
    desc: 'Calm grahapravesam styling with mango-leaf toranams, floral entrances, pooja coordination, and breakfast hospitality.',
    tags: ['Decoration', 'Pooja', 'Catering', 'Photography'],
    bookType: 'House Warming',
  },
  {
    img: ANNIVERSARY_IMG,
    title: 'Anniversary Celebration',
    cat: 'Anniversary',
    price: '₹12,000',
    desc: 'Intimate dinner styling, candlelight florals, acoustic sets, and milestone keepsakes.',
    tags: ['Dinner Setup', 'Florals', 'Music', 'Keepsakes'],
    bookType: 'Anniversary',
  },
  {
    img: NAMING_IMG,
    title: 'Naming Ceremony',
    cat: 'Naming',
    price: '₹5,000',
    desc: 'Soft pastel cradle styling, intimate family seating, traditional rituals support, and photography.',
    tags: ['Cradle Decor', 'Pooja', 'Photography', 'Catering'],
    bookType: 'Naming Ceremony',
  },
  {
    img: CORPORATE_IMG,
    title: 'Corporate Events',
    cat: 'Corporate',
    price: '₹25,000',
    desc: 'Clean conferences, annual gatherings, and offsites with crisp AV production, signage, and executive dining.',
    tags: ['Conference', 'Stage', 'AV Setup', 'Catering'],
    bookType: 'Corporate Events',
  },
  {
    img: PRODUCTLAUNCH_IMG,
    title: 'Product Launch Event',
    cat: 'Product Launch',
    price: '₹20,000',
    desc: 'Minimalist brand launches featuring architectural stage sets, lighting, press zones, and bespoke gift kits.',
    tags: ['Stage', 'AV Tech', 'Branding', 'Media'],
    bookType: 'Product Launch',
  },
  {
    img: RELIGIOUS_IMG,
    title: 'Religious Functions',
    cat: 'Religious',
    price: '₹8,000',
    desc: 'Dignified pandal erection, temple-inspired floral styling, clear PA sound, and community dining.',
    tags: ['Pandal', 'Decoration', 'Catering', 'Sound System'],
    bookType: 'Religious Functions',
  },
  {
    img: bridalMakeupImg,
    title: 'Makeup & Bridal Styling',
    cat: 'Makeup',
    price: '₹3,500',
    desc: 'Skin-first bridal and family makeup focused on natural finish, saree draping, and timeless hairstyling.',
    tags: ['Bridal', 'Party', 'HD Makeup', 'Draping'],
    bookType: 'Makeup',
  },
  {
    img: eventAnchoringImg,
    title: 'Event Anchoring',
    cat: 'Entertainment',
    price: '₹2,500',
    desc: 'Poised bilingual hosts (Tamil & English) keeping ceremonies flowing smoothly with warmth and restraint.',
    tags: ['Tamil', 'English', 'Bilingual', 'MC'],
    bookType: 'Anchoring',
  },
  {
    img: chendaImg,
    title: 'Chenda Melam',
    cat: 'Traditional',
    price: '₹3,000',
    desc: 'Authentic traditional percussion ensembles timed for muhurtham welcomes and celebratory processions.',
    tags: ['Traditional', 'Wedding', 'Cultural'],
    bookType: 'Chenda Melam',
  },
  {
    img: customGiftsImg,
    title: 'Curated & Return Gifts',
    cat: 'Gifts',
    price: '₹299',
    desc: 'Explore personalised frames, hampers, artisan chocolates, and bulk wedding or birthday return gifts in our boutique.',
    tags: ['Return Gifts', 'Hampers', 'Custom'],
    bookType: 'Gifts',
  },
];

function receptionImgSafe() {
  return RECEPTION_IMG;
}

const CATEGORIES = [
  'All',
  'Wedding',
  'Birthday',
  'Engagement',
  'Baby Shower',
  'Reception',
  'Decoration',
  'Catering',
  'Photography',
  'DJ & Sound',
  'Mehendi',
  'Haldi',
  'House Warming',
  'Anniversary',
  'Naming',
  'Corporate',
  'Makeup',
  'Entertainment',
  'Traditional',
  'Gifts',
];

const PACKAGE_ROWS = [
  { label: 'Starting Price', essential: '₹[Placeholder]', signature: '₹[Placeholder]', grand: '₹[Placeholder]' },
  { label: 'Stage & Mandap Design', essential: 'Core styling', signature: 'Bespoke floral & lighting', grand: 'Architectural multi-zone' },
  { label: 'Fresh Floral Work', essential: 'Standard accents', signature: 'Full stage & entrance', grand: 'Venue-wide installations' },
  { label: 'Photography & Cinema', essential: 'Optional add-on', signature: 'Candid + traditional', grand: 'Full team + aerial drone' },
  { label: 'Catering Coordination', essential: 'Available', signature: 'Menu & service planning', grand: 'Full hospitality desk' },
  { label: 'Return Gift Styling', essential: 'Optional add-on', signature: 'Curated hamper design', grand: 'Bespoke bulk programme' },
  { label: 'On-Day Coordinator', essential: '1 coordinator', signature: 'Dedicated lead & crew', grand: 'Full multi-day team' },
];

export default function Products() {
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('All');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    document.title = lang === 'ta' ? 'விழாக்கள் & சேவைகள் — கென்ஸ் ஈவென்ட்ஸ்' : 'Events & Services — Kens Events';
  }, [lang]);

  useEffect(() => {
    if (location.hash === '#packages') {
      const el = document.getElementById('packages');
      if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 80);
    }
  }, [location.hash]);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setSelected(null);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [selected]);

  const filtered = useMemo(
    () =>
      SERVICES.filter(
        (s) =>
          (cat === 'All' || s.cat === cat) &&
          (s.title.toLowerCase().includes(search.toLowerCase()) ||
            s.desc.toLowerCase().includes(search.toLowerCase()) ||
            s.cat.toLowerCase().includes(search.toLowerCase()))
      ),
    [cat, search]
  );

  const related = useMemo(() => {
    if (!selected) return [];
    return SERVICES.filter((s) => s.title !== selected.title && s.bookType !== 'Gifts').slice(0, 3);
  }, [selected]);

  const openService = (service) => {
    if (service.bookType === 'Gifts') {
      navigate('/shop');
      return;
    }
    setSelected(service);
  };

  return (
    <div className="bg-canvas text-ink">
      {/* ── Editorial Page Header ── */}
      <section className="border-b bg-canvas py-14 sm:py-20" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens">
          <p className="eyebrow-text mb-3">
            {lang === 'ta' ? 'விழாக்கள் & சேவைகள்' : 'Events & Services'}
          </p>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h1 className="font-serif text-4xl font-normal leading-[1.1] text-ink sm:text-5xl lg:text-[3.25rem]">
                {lang === 'ta'
                  ? 'ஒவ்வொரு கொண்டாட்டத்திற்கும் நேர்த்தியான ஏற்பாடுகள்'
                  : 'Every celebration, thoughtfully composed'}
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
                {lang === 'ta'
                  ? 'திருமணங்கள், பிறந்தநாள் விழாக்கள் மற்றும் பாரம்பரிய நிகழ்வுகள் — தமிழ்நாடு முழுவதும் ஒரே குழுவின் ஒருங்கிணைப்பில்.'
                  : 'Weddings, milestone birthdays, traditional rituals, and corporate gatherings coordinated with calm precision across Tamil Nadu.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/availability" className="btn-secondary">
                <Calendar className="h-4 w-4" strokeWidth={1.4} />
                {lang === 'ta' ? 'தேதி கிடைப்பதை அறிக' : 'Check availability'}
              </Link>
              <a href="#packages" className="btn-editorial self-center">
                {lang === 'ta' ? 'தொகுப்புகளை ஒப்பிடுக' : 'Compare packages'}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── Filter & Search Bar ── */}
      <section className="border-b bg-canvas py-5" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-5 overflow-x-auto scrollbar-hide pb-1">
            {CATEGORIES.map((c) => {
              const active = cat === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCat(c)}
                  className={`relative min-h-[44px] flex-shrink-0 whitespace-nowrap text-[13px] font-medium transition-colors ${
                    active ? 'text-brand' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {c}
                  {active && (
                    <span
                      className="absolute inset-x-0 bottom-0 h-[1.5px]"
                      style={{ backgroundColor: 'var(--color-brand)' }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="relative w-full flex-shrink-0 md:w-64">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              strokeWidth={1.35}
            />
            <label htmlFor="events-search" className="sr-only">
              Search events
            </label>
            <input
              id="events-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lang === 'ta' ? 'சேவைகளைத் தேடுங்கள்…' : 'Search services…'}
              className="kens-input pl-10"
            />
          </div>
        </div>
      </section>

      {/* ── Events Grid (4:5 Editorial Cards) ── */}
      <section className="section-kens bg-canvas">
        <div className="container-kens">
          {filtered.length === 0 ? (
            <div className="mx-auto max-w-md py-20 text-center">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-line bg-canvas-alt text-ink-muted">
                <Search className="h-5 w-5" strokeWidth={1.25} />
              </div>
              <h2 className="font-serif text-2xl font-medium text-ink">
                {lang === 'ta' ? 'பொருந்தும் சேவைகள் இல்லை' : 'No services match your filter'}
              </h2>
              <p className="mt-2 text-sm text-ink-secondary">
                {lang === 'ta' ? 'வேறு சொல்லைத் தேடவும் அல்லது அனைத்து சேவைகளையும் பார்க்கவும்.' : 'Try a different keyword or return to all categories.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCat('All');
                }}
                className="btn-secondary mt-7"
              >
                {lang === 'ta' ? 'அனைத்தையும் காட்டு' : 'Clear filters'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
              {filtered.map((s) => (
                <article key={s.title} className="group flex flex-col">
                  <button
                    type="button"
                    onClick={() => openService(s)}
                    className="flex flex-1 flex-col text-left focus-visible:outline-offset-4"
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-canvas-alt">
                      <img
                        src={s.img}
                        alt={s.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 ease-editorial group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col border-b py-5" style={{ borderColor: 'var(--color-border)' }}>
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="eyebrow-text">{s.cat}</span>
                        <span className="text-xs text-ink-muted tabular-nums">From {s.price}</span>
                      </div>
                      <h2 className="mt-2 font-serif text-2xl font-medium text-ink transition-colors group-hover:text-brand">
                        {s.title}
                      </h2>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-secondary">
                        {s.desc}
                      </p>
                      <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-medium tracking-[0.04em] text-ink transition-colors group-hover:text-brand">
                        {s.bookType === 'Gifts' ? 'Explore boutique' : 'View details'}
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={1.4} />
                      </span>
                    </div>
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Packages Comparison (#packages) ── */}
      <section
        id="packages"
        className="section-kens border-y bg-canvas-alt"
        style={{ borderColor: 'var(--color-border)' }}
      >
        <div className="container-kens">
          <div className="mb-12 max-w-2xl">
            <p className="eyebrow-text mb-2.5">
              {lang === 'ta' ? 'விழாத் தொகுப்புகள்' : 'Packages Comparison'}
            </p>
            <h2 className="font-serif text-3xl font-medium leading-tight text-ink sm:text-4xl lg:text-[2.6rem]">
              {lang === 'ta' ? 'உங்கள் விழாவிற்கு ஏற்ற நிலை' : 'Compare celebration tiers'}
            </h2>
            <p className="mt-2.5 text-xs text-ink-muted">
              Placeholder tier matrix — exact inclusions and final INR quotes are confirmed during consultation.
            </p>
          </div>

          {/* Desktop side-by-side comparison table */}
          <div className="hidden overflow-hidden rounded-[6px] border bg-surface md:block" style={{ borderColor: 'var(--color-border)' }}>
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b" style={{ borderColor: 'var(--color-border)' }}>
                  <th className="w-[28%] px-7 py-6 text-xs font-medium uppercase tracking-[0.12em] text-ink-muted">
                    Inclusion
                  </th>
                  <th className="w-[24%] px-7 py-6">
                    <span className="font-serif text-2xl font-medium text-ink">Essential</span>
                    <span className="mt-1 block text-xs font-normal text-ink-muted">Intimate gatherings</span>
                  </th>
                  <th
                    className="w-[24%] border-t-2 px-7 py-6 bg-canvas"
                    style={{ borderTopColor: 'var(--color-gold-line)' }}
                  >
                    <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.14em] text-champagne-text">
                      Recommended
                    </span>
                    <span className="font-serif text-2xl font-medium text-ink">Signature</span>
                    <span className="mt-1 block text-xs font-normal text-ink-muted">Weddings &amp; milestones</span>
                  </th>
                  <th className="w-[24%] px-7 py-6">
                    <span className="font-serif text-2xl font-medium text-ink">Grand</span>
                    <span className="mt-1 block text-xs font-normal text-ink-muted">Multi-day celebrations</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                {PACKAGE_ROWS.map((row) => (
                  <tr key={row.label} className="text-sm">
                    <td className="px-7 py-4 font-medium text-ink">{row.label}</td>
                    <td className="px-7 py-4 text-ink-secondary tabular-nums">{row.essential}</td>
                    <td className="bg-canvas px-7 py-4 font-medium text-ink tabular-nums">{row.signature}</td>
                    <td className="px-7 py-4 text-ink-secondary tabular-nums">{row.grand}</td>
                  </tr>
                ))}
                <tr>
                  <td className="px-7 py-6" />
                  <td className="px-7 py-6">
                    <Link to="/book-event?package=Essential" className="btn-secondary w-full">
                      Select Essential
                    </Link>
                  </td>
                  <td className="bg-canvas px-7 py-6">
                    <Link to="/book-event?package=Signature" className="btn-primary w-full">
                      Select Signature
                    </Link>
                  </td>
                  <td className="px-7 py-6">
                    <Link to="/book-event?package=Grand" className="btn-secondary w-full">
                      Select Grand
                    </Link>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Mobile swipeable package cards */}
          <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 scrollbar-hide md:hidden">
            {[
              { name: 'Essential', key: 'essential', rec: false },
              { name: 'Signature', key: 'signature', rec: true },
              { name: 'Grand', key: 'grand', rec: false },
            ].map((pkg) => (
              <div
                key={pkg.name}
                className={`min-w-[82vw] snap-center flex flex-col rounded-[6px] border bg-surface p-6 ${
                  pkg.rec ? 'border-t-2' : ''
                }`}
                style={{
                  borderColor: 'var(--color-border)',
                  borderTopColor: pkg.rec ? 'var(--color-gold-line)' : undefined,
                }}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-2xl font-medium text-ink">{pkg.name}</h3>
                  {pkg.rec && (
                    <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-champagne-text">
                      Recommended
                    </span>
                  )}
                </div>
                <dl className="mt-5 flex-1 divide-y" style={{ borderColor: 'var(--color-border)' }}>
                  {PACKAGE_ROWS.map((row) => (
                    <div key={row.label} className="flex items-baseline justify-between gap-3 py-3 text-xs">
                      <dt className="text-ink-muted">{row.label}</dt>
                      <dd className="text-right font-medium text-ink tabular-nums">{row[pkg.key]}</dd>
                    </div>
                  ))}
                </dl>
                <Link
                  to={`/book-event?package=${pkg.name}`}
                  className={`mt-6 w-full ${pkg.rec ? 'btn-primary' : 'btn-secondary'}`}
                >
                  Select {pkg.name}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Bespoke Consultation Callout ── */}
      <section className="section-kens bg-canvas">
        <div className="container-kens-narrow text-center">
          <p className="eyebrow-text mb-3">Custom Enquiries</p>
          <h2 className="font-serif text-3xl font-medium text-ink sm:text-4xl">
            Need a tailored plan or return-gift pairing?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-secondary">
            Speak calmly with our coordinators or share your requirements through the price estimator.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/estimate" className="btn-primary w-full sm:w-auto">
              Open price estimator
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
            <a href="tel:+917092668847" className="btn-secondary w-full sm:w-auto">
              <Phone className="h-4 w-4" strokeWidth={1.4} />
              Call concierge
            </a>
            <a
              href="https://wa.me/917092668847"
              target="_blank"
              rel="noreferrer"
              className="btn-editorial"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={1.4} />
              WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* ── Event Detail Drawer / Mobile Bottom Sheet ── */}
      <AnimatePresence>
        {selected && (
          <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label={selected.title}>
            <motion.button
              type="button"
              aria-label="Close details"
              onClick={() => setSelected(null)}
              className="absolute inset-0 h-full w-full cursor-default"
              style={{ backgroundColor: 'var(--scrim-overlay)' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.aside
              className="absolute inset-x-0 bottom-0 flex max-h-[90dvh] flex-col rounded-t-[20px] border-t bg-surface shadow-elevated lg:inset-x-auto lg:inset-y-0 lg:right-0 lg:max-h-none lg:w-[520px] lg:rounded-none lg:border-l lg:border-t-0"
              style={{ borderColor: 'var(--color-border)' }}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex justify-center pt-3 lg:hidden" aria-hidden="true">
                <span className="h-1 w-10 rounded-full bg-line-strong opacity-60" />
              </div>
              <div className="flex items-center justify-between border-b px-6 py-4" style={{ borderColor: 'var(--color-border)' }}>
                <span className="eyebrow-text">{selected.cat}</span>
                <button type="button" onClick={() => setSelected(null)} className="icon-btn" aria-label="Close details">
                  <X className="h-5 w-5" strokeWidth={1.35} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto">
                <div className="aspect-[16/10] w-full overflow-hidden bg-canvas-alt">
                  <img src={selected.img} alt={selected.title} className="h-full w-full object-cover" />
                </div>

                <div className="p-6">
                  <h2 className="font-serif text-3xl font-medium text-ink">{selected.title}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{selected.desc}</p>

                  <div className="mt-6 border-t pt-5" style={{ borderColor: 'var(--color-border)' }}>
                    <p className="eyebrow-text mb-3">Typically includes</p>
                    <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {selected.tags.map((tag) => (
                        <li key={tag} className="flex items-center gap-2 text-sm text-ink">
                          <Check className="h-4 w-4 flex-shrink-0 text-brand" strokeWidth={1.5} />
                          <span>{tag}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 border-t pt-5" style={{ borderColor: 'var(--color-border)' }}>
                    <Link
                      to="/availability"
                      onClick={() => setSelected(null)}
                      className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-brand hover:underline"
                    >
                      <Calendar className="h-4 w-4" strokeWidth={1.4} />
                      Check open dates for this celebration
                    </Link>
                  </div>

                  {related.length > 0 && (
                    <div className="mt-6 border-t pt-5" style={{ borderColor: 'var(--color-border)' }}>
                      <p className="eyebrow-text mb-3">Related celebrations</p>
                      <div className="grid grid-cols-3 gap-3">
                        {related.map((r) => (
                          <button
                            key={r.title}
                            type="button"
                            onClick={() => setSelected(r)}
                            className="group text-left"
                          >
                            <div className="aspect-square overflow-hidden rounded-[2px] bg-canvas-alt">
                              <img src={r.img} alt={r.title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                            </div>
                            <p className="mt-1.5 line-clamp-1 text-xs font-medium text-ink">{r.title}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Sticky Booking Bar */}
              <div
                className="pb-safe flex items-center justify-between gap-4 border-t bg-canvas px-6 py-4"
                style={{ borderColor: 'var(--color-border)' }}
              >
                <div>
                  <span className="block text-[11px] uppercase tracking-[0.08em] text-ink-muted">Starting from</span>
                  <span className="font-serif text-xl font-medium text-ink tabular-nums">{selected.price}</span>
                </div>
                <Link
                  to={`/book-event?type=${encodeURIComponent(selected.bookType)}`}
                  onClick={() => setSelected(null)}
                  className="btn-primary whitespace-nowrap"
                >
                  Plan this event
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </Link>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
