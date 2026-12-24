import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Calendar, Gift } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import api from '../api/axios';
import { mediaUrl } from '../utils/mediaUrl';

import weddingPhoto from '../assets/wedding.webp';
import birthdayPhoto from '../assets/birthday.webp';
import engagementPhoto from '../assets/engadgement.jpg';
import babyshowerPhoto from '../assets/babyshower.webp';
import decorationPhoto from '../assets/decoration.jpg';
import photographyPhoto from '../assets/photography.jpg';
import mehendiPhoto from '../assets/mehendi.jpg';
import cateringPhoto from '../assets/catering.jpg';
import bridalPhoto from '../assets/bridal-makeup.jpg';
import chendaPhoto from '../assets/chenda.jpg';

import giftHamperPhoto from '../assets/gift-hamper.jpg';
import giftReturnPhoto from '../assets/gift-returngifts.jpg';
import giftFramePhoto from '../assets/gift-photoframe.jpg';
import giftChocolatePhoto from '../assets/gift-chocolate.jpg';

const COPY = {
  en: {
    pageTitle: 'Kens Events — Celebrations & Curated Gift Boutique, Tamil Nadu',
    heroEventsEyebrow: 'Celebrations · Tamil Nadu',
    heroEventsTitle: 'Thoughtful celebrations. Timeless gifts.',
    heroEventsSub:
      'South Indian weddings, intimate birthdays, and quiet hospitality crafted across Salem, Erode, Namakkal & Coimbatore.',
    heroGiftsEyebrow: 'Gift Boutique',
    heroGiftsTitle: 'Curated hampers & keepsakes',
    heroGiftsSub: 'Personalised return gifts, birthday boxes, and brass-wrapped favours.',
    checkAvailability: 'Check date availability',
    giftsEyebrow: 'The Gift Boutique',
    giftsTitle: 'Thoughtful pieces, ready to wrap',
    giftsLink: 'Explore boutique',
    eventsEyebrow: 'Signature Events',
    eventsTitle: 'Crafted for life’s milestones',
    eventsLink: 'All events & services',
    howEyebrow: 'How It Works',
    howTitle: 'From first note to final lamp',
    packagesEyebrow: 'Celebration Packages',
    packagesTitle: 'Transparent starting tiers',
    packagesNote: 'Indicative placeholders — final quotes are tailored to your venue, date, and guest count.',
    packagesLink: 'Compare all packages',
    galleryEyebrow: 'Visual Archive',
    galleryTitle: 'Moments in natural light',
    galleryLink: 'View gallery',
    reviewsEyebrow: 'Client Notes',
    reviewsTitle: 'Words from families we’ve hosted',
    reviewsDisclaimer: 'Placeholder testimonials — replace with verified client reviews before launch.',
    ctaEyebrow: 'Concierge',
    ctaTitle: 'Planning a wedding, birthday, or return-gift order?',
    ctaSub: 'Share your preferred date and ideas. Our team responds calmly with clear options.',
    placeholder: '[Placeholder]',
    fromLabel: 'From',
    recommended: 'Recommended',
    selectPackage: 'Request quote',
  },
  ta: {
    pageTitle: 'கென்ஸ் ஈவென்ட்ஸ் — கொண்டாட்டங்கள் & பரிசுப் பெட்டிகள்',
    heroEventsEyebrow: 'கொண்டாட்டங்கள் · தமிழ்நாடு',
    heroEventsTitle: 'அர்த்தமுள்ள கொண்டாட்டங்கள். காலத்தை வெல்லும் பரிசுகள்.',
    heroEventsSub:
      'தமிழகத் திருமணங்கள், பிறந்தநாள் விழாக்கள் மற்றும் நேர்த்தியான பரிசுத் தொகுப்புகள் — சேலம், ஈரோடு, நாமக்கல் & கோயம்புத்தூர்.',
    heroGiftsEyebrow: 'பரிசுப் பிரிவு',
    heroGiftsTitle: 'தேர்ந்தெடுக்கப்பட்ட பரிசுப் பெட்டிகள்',
    heroGiftsSub: 'தனிப்பயன் தாம்பூலப் பரிசுகள் மற்றும் பிறந்தநாள் பரிசுத் தொகுப்புகள்.',
    checkAvailability: 'தேதி கிடைப்பதை அறிக',
    giftsEyebrow: 'பரிசுப் பிரிவு',
    giftsTitle: 'அன்புடன் தயாரிக்கப்பட்ட பரிசுகள்',
    giftsLink: 'அனைத்துப் பரிசுகள்',
    eventsEyebrow: 'முக்கிய விழாக்கள்',
    eventsTitle: 'வாழ்வின் இனிய தருணங்களுக்காக',
    eventsLink: 'அனைத்து விழா சேவைகள்',
    howEyebrow: 'எவ்வாறு செயல்படுகிறோம்',
    howTitle: 'முதல் உரையாடலில் இருந்து விழா நிறைவு வரை',
    packagesEyebrow: 'விழாத் தொகுப்புகள்',
    packagesTitle: 'தெளிவான ஆரம்ப நிலைகள்',
    packagesNote: 'மாதிரி விலைகள் — இறுதி மதிப்பீடு இடம், தேதி மற்றும் விருந்தினர் எண்ணிக்கைக்கு ஏற்ப அமையும்.',
    packagesLink: 'தொகுப்புகளை ஒப்பிடுக',
    galleryEyebrow: 'புகைப்படத் தொகுப்பு',
    galleryTitle: 'இயற்கை ஒளியில் நிகழ்வுகள்',
    galleryLink: 'முழுத் தொகுப்பைக் காண',
    reviewsEyebrow: 'வாடிக்கையாளர் குறிப்புகள்',
    reviewsTitle: 'குடும்பங்களின் அனுபவங்கள்',
    reviewsDisclaimer: 'மாதிரி கருத்துகள் — வெளியீட்டிற்கு முன் உண்மையான விமர்சனங்களுடன் மாற்றவும்.',
    ctaEyebrow: 'தொடர்புக்கு',
    ctaTitle: 'திருமணம், பிறந்தநாள் அல்லது பரிசு ஆர்டர் திட்டமிடுகிறீர்களா?',
    ctaSub: 'உங்கள் விருப்பத் தேதியைப் பகிருங்கள். தெளிவான விருப்பங்களுடன் தொடர்புகொள்கிறோம்.',
    placeholder: '[Placeholder]',
    fromLabel: 'தொடக்கம்',
    recommended: 'பரிந்துரைக்கப்பட்டது',
    selectPackage: 'மதிப்பீடு பெறுக',
  },
};

const reveal = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
};

export default function Home() {
  const { lang, t } = useLanguage();
  const c = COPY[lang] || COPY.en;
  const [promoBanner, setPromoBanner] = useState(null);
  const [bannerImgFailed, setBannerImgFailed] = useState(false);

  useEffect(() => {
    document.title = c.pageTitle;
  }, [c.pageTitle]);

  useEffect(() => {
    api.get('/homepage')
      .then(({ data }) => {
        if (data?.data?.promo_banner?.enabled && data.data.promo_banner.title) {
          setBannerImgFailed(false);
          setPromoBanner(data.data.promo_banner);
        }
      })
      .catch(() => {});
  }, []);

  const giftCollections = [
    {
      title: lang === 'ta' ? 'திருமணத் தாம்பூலப் பரிசுகள்' : 'Wedding Return Gifts',
      sub: lang === 'ta' ? 'தனிப்பயன் தொகுப்புகள்' : 'Custom bulk & silk wraps',
      img: giftReturnPhoto,
      href: '/shop',
    },
    {
      title: lang === 'ta' ? 'பிறந்தநாள் பரிசுப் பெட்டிகள்' : 'Birthday Hampers',
      sub: lang === 'ta' ? 'அழகாக வடிவமைக்கப்பட்டவை' : 'Curated keepsake boxes',
      img: giftHamperPhoto,
      href: '/shop',
    },
    {
      title: lang === 'ta' ? 'புகைப்படச் சட்டங்கள்' : 'Personalised Frames',
      sub: lang === 'ta' ? 'பெயர் & புகைப்பட அச்சு' : 'Name & photo editions',
      img: giftFramePhoto,
      href: '/custom-gifts',
    },
    {
      title: lang === 'ta' ? 'சாக்லேட் தொகுப்புகள்' : 'Chocolate Boxes',
      sub: lang === 'ta' ? 'பண்டிகை & விழா பரிசுகள்' : 'Festive & event favours',
      img: giftChocolatePhoto,
      href: '/shop',
    },
  ];

  const signatureEvents = [
    {
      title: lang === 'ta' ? 'தமிழகத் திருமணங்கள்' : 'Tamil Weddings',
      meta: lang === 'ta' ? 'மேடை, மலர் & ஒருங்கிணைப்பு' : 'Stage, floral & full-day coordination',
      price: '₹50,000',
      img: weddingPhoto,
      href: '/book-event?type=Wedding',
      featured: true,
    },
    {
      title: lang === 'ta' ? 'பிறந்தநாள் கொண்டாட்டங்கள்' : 'Birthday Celebrations',
      meta: lang === 'ta' ? 'வடிவமைப்பு & விருந்து ஏற்பாடுகள்' : 'Bespoke theming, decor & photo spaces',
      price: '₹8,000',
      img: birthdayPhoto,
      href: '/book-event?type=Birthday%20Party',
      featured: true,
    },
    {
      title: lang === 'ta' ? 'நிச்சயதார்த்தம்' : 'Engagement Ceremony',
      meta: lang === 'ta' ? 'மலர் மேடை & ஒளி அமைப்பு' : 'Floral backdrops, lighting & styling',
      price: '₹15,000',
      img: engagementPhoto,
      href: '/book-event?type=Engagement',
    },
    {
      title: lang === 'ta' ? 'வளைகாப்பு விழா' : 'Baby Shower & Valaikappu',
      meta: lang === 'ta' ? 'பாரம்பரிய & நவீன அமைப்பு' : 'Warm traditional & intimate decor',
      price: '₹6,000',
      img: babyshowerPhoto,
      href: '/book-event?type=Baby%20Shower',
    },
    {
      title: lang === 'ta' ? 'மேடை & மலர் அலங்காரம்' : 'Stage & Floral Decor',
      meta: lang === 'ta' ? 'புதிய மலர்கள் & கலை அலங்காரம்' : 'Fresh jasmine, marigold & minimal arches',
      price: '₹5,000',
      img: decorationPhoto,
      href: '/book-event?type=Decoration',
    },
    {
      title: lang === 'ta' ? 'புகைப்படம் & காணொளி' : 'Photography & Cinema',
      meta: lang === 'ta' ? 'இயல்பான தருணங்கள்' : 'Candid, traditional & aerial coverage',
      price: '₹8,000',
      img: photographyPhoto,
      href: '/book-event?type=Photography',
    },
  ];

  const steps = [
    {
      num: '01',
      title: lang === 'ta' ? 'விழா அல்லது பரிசைத் தேர்வுசெய்யுங்கள்' : 'Select your celebration or gift',
      desc:
        lang === 'ta'
          ? 'விழா வகை, தேதி அல்லது பரிசுத் தொகுப்பை அமைதியாகப் பார்வையிடுங்கள்.'
          : 'Browse event tiers, check open dates, or explore curated gift hampers.',
    },
    {
      num: '02',
      title: lang === 'ta' ? 'விவரங்கள் & பரிசுகளை இணைக்கவும்' : 'Tailor details & return gifts',
      desc:
        lang === 'ta'
          ? 'விருந்தினர் எண்ணிக்கை, அலங்காரம் மற்றும் விருப்பமான பரிசுப் பெட்டிகளைச் சேர்க்கலாம்.'
          : 'Personalise décor, menu cues, and optional return gifts in one calm flow.',
    },
    {
      num: '03',
      title: lang === 'ta' ? 'உறுதிப்படுத்தி நிலையை அறியுங்கள்' : 'Confirm & track with ease',
      desc:
        lang === 'ta'
          ? 'உங்கள் கணக்கிலிருந்து முன்பதிவு மற்றும் பரிசு ஆர்டர்களை எப்போது வேண்டுமானாலும் கண்காணிக்கலாம்.'
          : 'Follow bookings, invoices, and gift deliveries cleanly from your account.',
    },
  ];

  const packages = [
    {
      tier: 'Essential',
      price: '₹[Placeholder]',
      desc: lang === 'ta' ? 'நெருங்கிய குடும்ப விழாக்களுக்கு' : 'Intimate family gatherings & birthdays',
      items: [
        lang === 'ta' ? 'அடிப்படை மேடை & மலர் அலங்காரம்' : 'Core stage & fresh floral styling',
        lang === 'ta' ? 'ஒளி அமைப்பு & வரவேற்புப் பலகை' : 'Ambient lighting & welcome board',
        lang === 'ta' ? 'ஒருங்கிணைப்பு ஆதரவு' : 'Event-day coordination support',
      ],
      recommended: false,
    },
    {
      tier: 'Signature',
      price: '₹[Placeholder]',
      desc: lang === 'ta' ? 'திருமணங்கள் & முக்கிய கொண்டாட்டங்களுக்கு' : 'Weddings, engagements & milestone events',
      items: [
        lang === 'ta' ? 'தனிப்பயன் மேடை & மண்டப அலங்காரம்' : 'Bespoke stage, mandap & aisle design',
        lang === 'ta' ? 'புகைப்படம் & காணொளி ஒருங்கிணைப்பு' : 'Candid photography & cinema coordination',
        lang === 'ta' ? 'பரிசுப் பெட்டி வடிவமைப்பு ஆலோசனை' : 'Curated return-gift hamper styling',
      ],
      recommended: true,
    },
    {
      tier: 'Grand',
      price: '₹[Placeholder]',
      desc: lang === 'ta' ? 'முழு அளவிலான பல-நாள் விழாக்களுக்கு' : 'Full-scale multi-day celebrations',
      items: [
        lang === 'ta' ? 'முழு இட வடிவமைப்பு & விருந்து ஏற்பாடு' : 'End-to-end venue & hospitality management',
        lang === 'ta' ? 'பாரம்பரிய இசை & கலைஞர் ஒருங்கிணைப்பு' : 'Traditional ensembles & anchoring',
        lang === 'ta' ? 'முழுமையான தனிப்பயன் பரிசுத் தொகுப்பு' : 'Bespoke branded return-gift programme',
      ],
      recommended: false,
    },
  ];

  const archiveFrames = [
    { img: mehendiPhoto, label: 'Mehendi Courtyard · [Placeholder City]', aspect: 'aspect-[4/5]' },
    { img: cateringPhoto, label: 'Banquet Hospitality · [Placeholder Venue]', aspect: 'aspect-[4/5]' },
    { img: bridalPhoto, label: 'Bridal Styling · [Placeholder Edition]', aspect: 'aspect-[4/5]' },
    { img: chendaPhoto, label: 'Traditional Percussion · [Placeholder Event]', aspect: 'aspect-[4/5]' },
  ];

  const reviews = [
    {
      quote:
        '“Calm planning from our very first call to the morning muhurtham. Every garland and return-gift box felt considered.”',
      author: '[Placeholder Client Name]',
      meta: 'Wedding · Salem',
    },
    {
      quote:
        '“We ordered personalised birthday hampers alongside décor setup. Nothing felt rushed, and our guests noticed the finish.”',
      author: '[Placeholder Client Name]',
      meta: 'Birthday · Erode',
    },
    {
      quote:
        '“Clear estimates, prompt responses, and quiet elegance that stood out from every other vendor we met.”',
      author: '[Placeholder Client Name]',
      meta: 'Engagement · Namakkal',
    },
  ];

  return (
    <div className="bg-canvas text-ink">
      {/* Live Admin-Controlled Promotional Banner */}
      {promoBanner && promoBanner.image && !bannerImgFailed ? (
        <section
          aria-label="Promotional banner"
          className="relative overflow-hidden border-b bg-[#101412]"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <img
            src={mediaUrl(promoBanner.image)}
            alt={promoBanner.title || 'Kens Events promotion'}
            onError={() => setBannerImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(16,20,18,0.88) 0%, rgba(16,20,18,0.68) 55%, rgba(16,20,18,0.45) 100%)',
            }}
          />
          <div className="container-kens relative z-10 flex flex-col items-start justify-between gap-5 py-12 sm:py-16 md:flex-row md:items-center lg:py-20">
            <div className="max-w-xl text-white">
              {promoBanner.eyebrow && (
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#D1B883]">
                  {promoBanner.eyebrow}
                </p>
              )}
              <h2 className="mt-2 font-serif text-3xl font-medium leading-tight text-white sm:text-4xl">
                {promoBanner.title}
              </h2>
              {promoBanner.subtitle && (
                <p className="mt-2.5 text-sm leading-relaxed text-white/85 sm:text-base">
                  {promoBanner.subtitle}
                </p>
              )}
            </div>
            {promoBanner.ctaHref && (
              /^https?:\/\//i.test(promoBanner.ctaHref) ? (
                <a
                  href={promoBanner.ctaHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] flex-shrink-0 items-center gap-2 rounded-[2px] border border-white/80 bg-white/10 px-6 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-[#101412]"
                >
                  {promoBanner.ctaLabel || 'Explore'}
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                </a>
              ) : (
                <Link
                  to={promoBanner.ctaHref}
                  className="inline-flex min-h-[44px] flex-shrink-0 items-center gap-2 rounded-[2px] border border-white/80 bg-white/10 px-6 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-[#101412]"
                >
                  {promoBanner.ctaLabel || 'Explore'}
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                </Link>
              )
            )}
          </div>
        </section>
      ) : promoBanner ? (
        <div className="border-b bg-canvas-alt px-4 py-3 text-center" style={{ borderColor: 'var(--color-border)' }}>
          <div className="container-kens flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs sm:text-sm">
            {promoBanner.eyebrow && (
              <span className="eyebrow-text">{promoBanner.eyebrow}</span>
            )}
            <span className="font-medium text-ink">{promoBanner.title}</span>
            {promoBanner.subtitle && (
              <span className="text-ink-secondary">{promoBanner.subtitle}</span>
            )}
            {promoBanner.ctaHref && (
              <Link to={promoBanner.ctaHref} className="font-medium text-brand underline">
                {promoBanner.ctaLabel || 'Explore'}
              </Link>
            )}
          </div>
        </div>
      ) : null}

      {/* ── 1. Split Cinematic Hero (Events + Gift Boutique Equal Spotlight) ── */}
      <section aria-label="Featured offerings" className="border-b" style={{ borderColor: 'var(--color-border)' }}>
        <div className="grid grid-cols-1 lg:min-h-[82dvh] lg:max-h-[880px] lg:grid-cols-2">
          {/* Left Wing: Event Planning (Single Primary CTA) */}
          <div className="group relative flex min-h-[62dvh] items-end overflow-hidden bg-[#101412] lg:min-h-full lg:border-r lg:border-white/15">
            <img
              src={weddingPhoto}
              alt="Tamil wedding celebration styled by Kens Events"
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-editorial group-hover:scale-[1.03]"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(to top, rgba(16,20,18,0.82) 0%, rgba(16,20,18,0.34) 52%, rgba(16,20,18,0.16) 100%)',
              }}
              aria-hidden="true"
            />
            <div className="relative z-10 w-full px-5 pb-10 pt-24 sm:px-10 lg:px-14 lg:pb-16">
              <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.16em] text-[#D1B883]">
                {c.heroEventsEyebrow}
              </p>
              <h1 className="max-w-xl font-serif text-[2.45rem] font-normal leading-[1.08] tracking-[-0.015em] text-[#F4F1EA] sm:text-5xl lg:text-[3.75rem]">
                {c.heroEventsTitle}
              </h1>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#E4E1DA] sm:text-[15px]">
                {c.heroEventsSub}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-5">
                <Link
                  to="/book-event"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[2px] bg-[#FAF8F4] px-7 py-3 text-sm font-medium tracking-[0.03em] text-[#1A1D1B] transition-colors duration-200 hover:bg-[#E9E4DA]"
                >
                  {t('actions.planEvent')}
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </Link>
                <Link
                  to="/availability"
                  className="inline-flex min-h-[44px] items-center gap-1.5 border-b border-white/50 pb-0.5 text-sm font-medium text-[#F4F1EA] transition-colors hover:border-[#D1B883] hover:text-[#D1B883]"
                >
                  <Calendar className="h-3.5 w-3.5" strokeWidth={1.4} />
                  {c.checkAvailability}
                </Link>
              </div>
            </div>
          </div>

          {/* Right Wing: Gift Boutique (Equal Visual Presence) */}
          <div className="group relative flex min-h-[38dvh] items-end overflow-hidden border-t border-white/10 bg-[#101412] lg:min-h-full lg:border-t-0">
            <img
              src={giftHamperPhoto}
              alt="Curated luxury gift hampers at Kens Events boutique"
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-editorial group-hover:scale-[1.03]"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(to top, rgba(16,20,18,0.80) 0%, rgba(16,20,18,0.28) 56%, rgba(16,20,18,0.12) 100%)',
              }}
              aria-hidden="true"
            />
            <div className="relative z-10 w-full px-5 pb-9 pt-16 sm:px-10 lg:px-14 lg:pb-16">
              <p className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#D1B883]">
                {c.heroGiftsEyebrow}
              </p>
              <h2 className="max-w-md font-serif text-3xl font-normal leading-[1.12] text-[#F4F1EA] sm:text-4xl lg:text-[3rem]">
                {c.heroGiftsTitle}
              </h2>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#E4E1DA]">
                {c.heroGiftsSub}
              </p>
              <div className="mt-6">
                <Link
                  to="/shop"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[2px] border border-white/70 bg-black/15 px-7 py-3 text-sm font-medium tracking-[0.03em] text-[#F4F1EA] backdrop-blur-sm transition-colors duration-200 hover:bg-[#FAF8F4] hover:text-[#1A1D1B]"
                >
                  <Gift className="h-4 w-4" strokeWidth={1.4} />
                  {t('actions.shopGifts')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. Curated Gift Boutique Showcase (First editorial row to attract shoppers) ── */}
      <section className="section-kens bg-canvas">
        <div className="container-kens">
          <div className="mb-10 flex flex-col gap-4 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow-text mb-2.5">{c.giftsEyebrow}</p>
              <h2 className="font-serif text-3xl font-medium leading-tight text-ink sm:text-4xl lg:text-[2.6rem]">
                {c.giftsTitle}
              </h2>
            </div>
            <Link to="/shop" className="btn-editorial self-start sm:self-auto">
              <span>{c.giftsLink}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.4} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {giftCollections.map((item, i) => (
              <motion.div key={item.title} {...reveal} transition={{ ...reveal.transition, delay: i * 0.05 }}>
                <Link to={item.href} className="group block">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-canvas-alt">
                    <img
                      src={item.img}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 ease-editorial group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="pt-4">
                    <h3 className="font-serif text-xl font-medium leading-snug text-ink transition-colors group-hover:text-brand">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-ink-muted sm:text-[13px]">{item.sub}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3. Signature Events Showcase (Weddings & Birthdays lead) ── */}
      <section className="section-kens border-y bg-canvas-alt" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens">
          <div className="mb-10 flex flex-col gap-4 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow-text mb-2.5">{c.eventsEyebrow}</p>
              <h2 className="font-serif text-3xl font-medium leading-tight text-ink sm:text-4xl lg:text-[2.6rem]">
                {c.eventsTitle}
              </h2>
            </div>
            <Link to="/events" className="btn-editorial self-start sm:self-auto">
              <span>{c.eventsLink}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.4} />
            </Link>
          </div>

          {/* Two lead celebrations: Tamil Weddings & Birthdays */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
            {signatureEvents.slice(0, 2).map((ev, i) => (
              <motion.div key={ev.title} {...reveal} transition={{ ...reveal.transition, delay: i * 0.06 }}>
                <Link to={ev.href} className="group block">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-surface">
                    <img
                      src={ev.img}
                      alt={ev.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-600 ease-editorial group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex items-start justify-between gap-4 border-b py-5" style={{ borderColor: 'var(--color-border)' }}>
                    <div>
                      <h3 className="font-serif text-2xl font-medium text-ink transition-colors group-hover:text-brand sm:text-[1.75rem]">
                        {ev.title}
                      </h3>
                      <p className="mt-1 text-sm text-ink-secondary">{ev.meta}</p>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <p className="text-xs text-ink-muted">{c.fromLabel}</p>
                      <p className="font-serif text-lg font-medium text-ink tabular-nums">{ev.price}</p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Four supporting celebrations */}
          <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {signatureEvents.slice(2).map((ev, i) => (
              <motion.div key={ev.title} {...reveal} transition={{ ...reveal.transition, delay: i * 0.05 }}>
                <Link to={ev.href} className="group block">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-surface">
                    <img
                      src={ev.img}
                      alt={ev.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 ease-editorial group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="pt-4">
                    <h3 className="font-serif text-xl font-medium leading-snug text-ink transition-colors group-hover:text-brand">
                      {ev.title}
                    </h3>
                    <p className="mt-1 text-xs text-ink-muted tabular-nums">
                      {c.fromLabel} {ev.price}
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 4. How It Works (3 Quiet Editorial Steps) ── */}
      <section className="section-kens bg-canvas">
        <div className="container-kens">
          <div className="mb-12 max-w-xl">
            <p className="eyebrow-text mb-2.5">{c.howEyebrow}</p>
            <h2 className="font-serif text-3xl font-medium leading-tight text-ink sm:text-4xl">
              {c.howTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
            {steps.map((step, i) => (
              <motion.div
                key={step.num}
                {...reveal}
                transition={{ ...reveal.transition, delay: i * 0.06 }}
                className="border-t pt-6"
                style={{ borderColor: 'var(--color-gold-line)' }}
              >
                <span className="font-serif text-3xl font-normal text-champagne-text tabular-nums">
                  {step.num}
                </span>
                <h3 className="mt-4 font-serif text-2xl font-medium text-ink">{step.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. Packages Preview (Placeholder Starting Tiers) ── */}
      <section className="section-kens border-y bg-canvas-alt" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens">
          <div className="mb-10 flex flex-col gap-4 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <p className="eyebrow-text mb-2.5">{c.packagesEyebrow}</p>
              <h2 className="font-serif text-3xl font-medium leading-tight text-ink sm:text-4xl">
                {c.packagesTitle}
              </h2>
              <p className="mt-2 text-xs text-ink-muted">{c.packagesNote}</p>
            </div>
            <Link to="/events#packages" className="btn-editorial self-start sm:self-auto">
              <span>{c.packagesLink}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.4} />
            </Link>
          </div>

          <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 scrollbar-hide md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:pb-0">
            {packages.map((pkg) => (
              <div
                key={pkg.tier}
                className={`min-w-[82vw] snap-center flex flex-col rounded-[6px] border bg-surface p-7 sm:min-w-[340px] md:min-w-0 ${
                  pkg.recommended ? 'border-t-2' : ''
                }`}
                style={{
                  borderColor: 'var(--color-border)',
                  borderTopColor: pkg.recommended ? 'var(--color-gold-line)' : undefined,
                }}
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <h3 className="font-serif text-2xl font-medium text-ink">{pkg.tier}</h3>
                  {pkg.recommended && (
                    <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-champagne-text">
                      {c.recommended}
                    </span>
                  )}
                </div>
                <p className="text-xs text-ink-muted">{pkg.desc}</p>
                <p className="mt-6 border-b pb-5 font-serif text-2xl font-medium text-ink tabular-nums" style={{ borderColor: 'var(--color-border)' }}>
                  {pkg.price}
                </p>
                <ul className="mt-5 flex-1 space-y-3 text-sm text-ink-secondary">
                  {pkg.items.map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1 w-1 flex-shrink-0 rounded-full" style={{ backgroundColor: 'var(--color-gold-line)' }} />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to="/book-event"
                  className={`mt-8 w-full ${pkg.recommended ? 'btn-primary' : 'btn-secondary'}`}
                >
                  {c.selectPackage}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 6. Visual Archive Strip ── */}
      <section className="section-kens bg-canvas">
        <div className="container-kens">
          <div className="mb-10 flex flex-col gap-4 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow-text mb-2.5">{c.galleryEyebrow}</p>
              <h2 className="font-serif text-3xl font-medium leading-tight text-ink sm:text-4xl">
                {c.galleryTitle}
              </h2>
            </div>
            <Link to="/gallery" className="btn-editorial self-start sm:self-auto">
              <span>{c.galleryLink}</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.4} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {archiveFrames.map((frame) => (
              <Link key={frame.label} to="/gallery" className="group block">
                <div className={`relative w-full overflow-hidden rounded-[2px] bg-canvas-alt ${frame.aspect}`}>
                  <img
                    src={frame.img}
                    alt={frame.label}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 ease-editorial group-hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-3 text-xs text-ink-muted">{frame.label}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── 7. Client Notes (Clearly Labelled Placeholders) ── */}
      <section className="section-kens border-y bg-canvas-alt" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens">
          <div className="mb-12 max-w-xl">
            <p className="eyebrow-text mb-2.5">{c.reviewsEyebrow}</p>
            <h2 className="font-serif text-3xl font-medium leading-tight text-ink sm:text-4xl">
              {c.reviewsTitle}
            </h2>
            <p className="mt-2 text-xs text-ink-muted">{c.reviewsDisclaimer}</p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {reviews.map((rev, i) => (
              <motion.blockquote
                key={i}
                {...reveal}
                transition={{ ...reveal.transition, delay: i * 0.05 }}
                className="flex flex-col justify-between border-t pt-6"
                style={{ borderColor: 'var(--color-border-strong)' }}
              >
                <p className="font-serif text-xl font-normal leading-relaxed text-ink">
                  {rev.quote}
                </p>
                <footer className="mt-6">
                  <p className="text-sm font-medium text-ink">{rev.author}</p>
                  <p className="text-xs text-ink-muted">{rev.meta}</p>
                </footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* ── 8. Calm Closing Concierge Band ── */}
      <section className="section-kens bg-canvas">
        <div className="container-kens-narrow text-center">
          <p className="eyebrow-text mb-3">{c.ctaEyebrow}</p>
          <h2 className="font-serif text-3xl font-medium leading-tight text-ink sm:text-4xl lg:text-[2.75rem]">
            {c.ctaTitle}
          </h2>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
            {c.ctaSub}
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <Link to="/book-event" className="btn-primary w-full sm:w-auto">
              {t('actions.planEvent')}
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
            <Link to="/availability" className="btn-secondary w-full sm:w-auto">
              {c.checkAvailability}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
