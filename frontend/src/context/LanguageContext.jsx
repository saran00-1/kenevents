import { createContext, useContext, useEffect, useState, useCallback } from 'react';

const LanguageContext = createContext();

const DICTIONARY = {
  en: {
    brandName: 'Kens Events',
    brandTag: 'Celebrations & Curated Gifts',
    nav: {
      home: 'Home',
      gifts: 'Gifts',
      events: 'Events',
      packages: 'Packages',
      gallery: 'Gallery',
      about: 'About',
      contact: 'Contact',
      cart: 'Bag',
      wishlist: 'Wishlist',
      account: 'Account',
      signIn: 'Sign in',
      admin: 'Admin',
      logout: 'Sign out',
      search: 'Search',
      menu: 'Menu',
      availability: 'Check availability',
      estimator: 'Price estimator',
      customGifts: 'Custom gifts',
      trackOrder: 'Track order',
      blog: 'Journal',
    },
    actions: {
      planEvent: 'Plan an event',
      shopGifts: 'Shop gifts',
      viewBag: 'View full bag',
      checkout: 'Proceed to checkout',
      close: 'Close',
      continueBrowsing: 'Explore gifts',
      remove: 'Remove',
      retry: 'Try again',
    },
    cart: {
      title: 'Your Bag',
      emptyTitle: 'Your bag is currently empty',
      emptyDesc: 'Explore curated gift hampers and keepsakes to begin.',
      subtotal: 'Subtotal',
      taxNote: 'Delivery and applicable GST are calculated at checkout.',
      itemsLabel: 'items',
      itemLabel: 'item',
    },
    search: {
      placeholder: 'Search events, gift collections, or tools…',
      pages: 'Pages',
      tools: 'Planning Tools',
      services: 'Events & Services',
      empty: 'No matches found. Try searching for weddings, birthdays, or gifts.',
    },
    offline: 'You appear to be offline. Showing available content.',
    footer: {
      blurb: 'Thoughtful South Indian weddings, intimate birthdays, and curated gift hampers crafted across Tamil Nadu.',
      explore: 'Explore',
      planning: 'Plan & Shop',
      support: 'Information',
      contactTitle: 'Concierge',
      newsletterTitle: 'Quiet updates',
      newsletterDesc: 'Seasonal collections and celebration notes — no clutter.',
      newsletterPlaceholder: 'Email address',
      newsletterCta: 'Subscribe',
      newsletterDone: 'Thank you. We will keep you informed.',
      paymentsNote: 'Accepted cues: UPI · Cards · COD · GST Invoice [Placeholder]',
      rights: 'Kens Events. All rights reserved.',
    },
    theme: {
      toLight: 'Switch to light mode',
      toDark: 'Switch to dark mode',
    },
  },
  ta: {
    brandName: 'கென்ஸ் ஈவென்ட்ஸ்',
    brandTag: 'கொண்டாட்டங்கள் & பரிசுகள்',
    nav: {
      home: 'முகப்பு',
      gifts: 'பரிசுகள்',
      events: 'விழாக்கள்',
      packages: 'தொகுப்புகள்',
      gallery: 'படங்கள்',
      about: 'எங்களைப்பற்றி',
      contact: 'தொடர்புக்கு',
      cart: 'பை',
      wishlist: 'விருப்பம்',
      account: 'கணக்கு',
      signIn: 'உள்நுழைக',
      admin: 'நிர்வாகம்',
      logout: 'வெளியேறு',
      search: 'தேடுக',
      menu: 'பட்டியல்',
      availability: 'தேதி கிடைப்பதை அறிக',
      estimator: 'மதிப்பீட்டுக் கணிப்பான்',
      customGifts: 'தனிப்பயன் பரிசுகள்',
      trackOrder: 'ஆர்டர் நிலை',
      blog: 'குறிப்புகள்',
    },
    actions: {
      planEvent: 'விழாவைத் திட்டமிடுங்கள்',
      shopGifts: 'பரிசுகளைப் பாருங்கள்',
      viewBag: 'முழுப் பையைப் பார்க்க',
      checkout: 'செலுத்த தொடரவும்',
      close: 'மூடுக',
      continueBrowsing: 'பரிசுகளைப் பார்க்க',
      remove: 'நீக்கு',
      retry: 'மீண்டும் முயலவும்',
    },
    cart: {
      title: 'உங்கள் பை',
      emptyTitle: 'உங்கள் பை காலியாக உள்ளது',
      emptyDesc: 'தேர்ந்தெடுக்கப்பட்ட பரிசுப் பெட்டிகளைப் பார்வையிடுங்கள்.',
      subtotal: 'மொத்தம்',
      taxNote: 'டெலிவரி மற்றும் ஜிஎஸ்டி விவரங்கள் அடுத்த கட்டத்தில் காட்டப்படும்.',
      itemsLabel: 'பொருட்கள்',
      itemLabel: 'பொருள்',
    },
    search: {
      placeholder: 'திருமணம், பிறந்தநாள் அல்லது பரிசுகளைத் தேடுங்கள்…',
      pages: 'பக்கங்கள்',
      tools: 'திட்டமிடல் கருவிகள்',
      services: 'விழா சேவைகள்',
      empty: 'பொருந்தும் முடிவுகள் இல்லை. திருமணம், பிறந்தநாள் அல்லது பரிசு எனத் தேடுங்கள்.',
    },
    offline: 'இணைய இணைப்பு இல்லை. கிடைக்கும் விவரங்கள் காட்டப்படுகின்றன.',
    footer: {
      blurb: 'தமிழ்நாடு முழுவதும் அர்த்தமுள்ள திருமணங்கள், பிறந்தநாள் விழாக்கள் மற்றும் தேர்ந்தெடுக்கப்பட்ட பரிசுப் பெட்டிகள்.',
      explore: 'பார்க்க',
      planning: 'திட்டமிடல் & பரிசுகள்',
      support: 'தகவல்கள்',
      contactTitle: 'தொடர்புக்கு',
      newsletterTitle: 'புதிய அறிவிப்புகள்',
      newsletterDesc: 'பருவகால பரிசுத் தொகுப்புகள் மற்றும் விழா குறிப்புகள்.',
      newsletterPlaceholder: 'மின்னஞ்சல் முகவரி',
      newsletterCta: 'இணைக',
      newsletterDone: 'நன்றி. புதிய தகவல்களைப் பகிர்கிறோம்.',
      paymentsNote: 'கட்டண முறைகள்: UPI · கார்டுகள் · COD · GST ரசீது [Placeholder]',
      rights: 'Kens Events. அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.',
    },
    theme: {
      toLight: 'ஒளிப் பயன்முறைக்கு மாறு',
      toDark: 'இருள் பயன்முறைக்கு மாறு',
    },
  },
};

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem('kens_lang');
      return saved === 'ta' ? 'ta' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang);
    try {
      localStorage.setItem('kens_lang', lang);
    } catch { /* silent */ }
  }, [lang]);

  const toggleLang = useCallback(() => {
    setLang(prev => (prev === 'en' ? 'ta' : 'en'));
  }, []);

  const t = useCallback((path, fallback = '') => {
    const keys = path.split('.');
    let node = DICTIONARY[lang] || DICTIONARY.en;
    for (const key of keys) {
      if (node && typeof node === 'object' && key in node) {
        node = node[key];
      } else {
        let fb = DICTIONARY.en;
        for (const fkey of keys) {
          fb = fb && typeof fb === 'object' ? fb[fkey] : undefined;
        }
        return typeof fb === 'string' ? fb : fallback || path;
      }
    }
    return typeof node === 'string' ? node : fallback || path;
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, isTamil: lang === 'ta', t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
