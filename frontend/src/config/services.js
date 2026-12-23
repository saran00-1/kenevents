import {
  weddingImg,
  birthdayImg,
  cateringImg,
  djImg,
  decorationImg,
  photographyImg,
  babyshowerImg,
  engagementImg,
  mehendiImg,
  bridalMakeupImg,
  eventAnchoringImg,
  chendaImg,
  customGiftsImg,
} from './images';

/** Core services for home section, products page, navbar mega menu, and search */
export const homeServices = [
  { img: weddingImg, emoji: '💍', title: 'Wedding Planning & Decoration', desc: 'Complete wedding management — stage, floral, lighting, photography, catering, and full on-day coordination.', tags: ['Stage Decor', 'Floral', 'Lighting', 'Coordination'], price: 'From ₹50,000', bookType: 'Wedding', cat: 'Wedding' },
  { img: birthdayImg, emoji: '🎂', title: 'Birthday Party Setup', desc: 'Full birthday party setup with balloon decor, cake table, photo booth, DJ, and personalised theming.', tags: ['Balloon Decor', 'Photo Booth', 'DJ', 'Theme'], price: 'From ₹8,000', bookType: 'Birthday Party', cat: 'Birthday' },
  { img: cateringImg, emoji: '🍽️', title: 'Premium Catering', desc: 'Multi-cuisine banquet catering with live counters, professional staff, and hygienic in-house preparation.', tags: ['Veg', 'Non-Veg', 'Live Counter', 'Multi-Cuisine'], price: 'From ₹120/plate', bookType: 'Catering', cat: 'Catering' },
  { img: djImg, emoji: '🎧', title: 'DJ & Sound System', desc: 'Concert-grade audio, LED walls, laser shows, and professional DJ services for any event size.', tags: ['DJ', 'PA System', 'LED Lights', 'Laser'], price: 'From ₹6,000', bookType: 'DJ Party', cat: 'DJ & Sound' },
  { img: decorationImg, emoji: '🎨', title: 'Stage & Floral Decoration', desc: 'Bespoke stage designs, premium fresh flowers, LED backdrops, and thematic setups for every occasion.', tags: ['Stage', 'Flowers', 'LED Backdrop', 'Theme'], price: 'From ₹5,000', bookType: 'Decoration', cat: 'Decoration' },
  { img: photographyImg, emoji: '📸', title: 'Photography & Videography', desc: 'Candid, traditional, drone, and cinematic photography & videography by our in-house expert team.', tags: ['Candid', 'Drone', 'Cinematic', 'Pre-Wedding'], price: 'From ₹8,000', bookType: 'Photography', cat: 'Photography' },
  { img: babyshowerImg, emoji: '👶', title: 'Baby Shower Planning', desc: 'Beautiful, themed baby shower setups with decoration, catering, games, and photography all-in-one.', tags: ['Decoration', 'Catering', 'Games', 'Theme'], price: 'From ₹6,000', bookType: 'Baby Shower', cat: 'Baby Shower' },
  { img: engagementImg, emoji: '💍', title: 'Engagement Ceremony', desc: 'Elegant engagement setups including stage, flowers, lighting, mehendi, makeup, and photography.', tags: ['Stage', 'Flowers', 'Makeup', 'Photography'], price: 'From ₹15,000', bookType: 'Engagement', cat: 'Engagement' },
  { img: customGiftsImg, emoji: '🎁', title: 'Customized Gifts', desc: 'Personalized photo frames, mugs, cushions, teddy bears, and gift hampers for every occasion.', tags: ['Photo Frames', 'Cushions', 'Hampers', 'Custom'], price: 'From ₹299', bookType: 'Gifts', cat: 'Gifts' },
];

/** Extended list for Products / Services page */
export const allServices = [
  ...homeServices.slice(0, 8).map(s => ({
    ...s,
    title: s.title.replace(' & Decoration', '').replace(' Planning', '').replace(' Setup', ' Setup').replace(' Ceremony', ' Ceremony'),
  })),
  { img: mehendiImg, emoji: '🙌', title: 'Mehendi Ceremony', cat: 'Mehendi', price: 'From ₹8,000', tags: ['Artist', 'Decoration', 'Music', 'Catering'], bookType: 'Mehendi' },
  { img: bridalMakeupImg, color: 'from-pink-700 to-rose-800', emoji: '💄', title: 'Makeup & Bridal Styling', cat: 'Makeup', price: 'From ₹3,500', tags: ['Bridal', 'Party', 'HD Makeup', 'Hair'], bookType: 'Makeup' },
  { img: eventAnchoringImg, color: 'from-amber-700 to-orange-800', emoji: '🎤', title: 'Event Anchoring', cat: 'Entertainment', price: 'From ₹2,500', tags: ['Tamil', 'English', 'Bilingual', 'MC'], bookType: 'Anchoring' },
  { img: chendaImg, color: 'from-red-700 to-orange-800', emoji: '🥁', title: 'Chenda Melam', cat: 'Traditional', price: 'From ₹3,000', tags: ['Traditional', 'Wedding', 'Cultural'], bookType: 'Chenda Melam' },
  homeServices[8],
];

export const serviceCategories = ['All', 'Wedding', 'Birthday', 'Catering', 'DJ & Sound', 'Decoration', 'Photography', 'Baby Shower', 'Engagement', 'Makeup', 'Entertainment', 'Traditional', 'Gifts'];

/** Top 8 for navbar mega menu */
export const megaMenuServices = homeServices.slice(0, 8);

/** Static search entries for pages and tools */
export const searchPages = [
  { id: 'home', title: 'Home', subtitle: 'Kens Events', href: '/', emoji: '🏠', group: 'Pages' },
  { id: 'services', title: 'Services', subtitle: 'All event services', href: '/services', emoji: '🎪', group: 'Pages' },
  { id: 'shop', title: 'Gift Shop', subtitle: 'Custom gifts & gadgets', href: '/shop', emoji: '🎁', group: 'Pages' },
  { id: 'gallery', title: 'Gallery', subtitle: 'Our recent work', href: '/gallery', emoji: '📸', group: 'Pages' },
  { id: 'about', title: 'About Us', subtitle: 'Our story & team', href: '/about', emoji: '✦', group: 'Pages' },
  { id: 'contact', title: 'Contact', subtitle: 'Get in touch', href: '/contact', emoji: '📞', group: 'Pages' },
  { id: 'blog', title: 'Blog', subtitle: 'Event planning tips', href: '/blog', emoji: '📝', group: 'Pages' },
  { id: 'book-event', title: 'Book Event', subtitle: 'Start a booking', href: '/book-event', emoji: '📅', group: 'Pages' },
];

export const searchTools = [
  { id: 'estimate', title: 'Price Estimator', subtitle: 'Get a free quote', href: '/estimate', emoji: '💰', group: 'Tools' },
  { id: 'availability', title: 'Check Availability', subtitle: 'View booking calendar', href: '/availability', emoji: '📅', group: 'Tools' },
  { id: 'track', title: 'Track Order', subtitle: 'Track your order status', href: '/track', emoji: '📦', group: 'Tools' },
  { id: 'custom-gifts', title: 'Custom Gifts', subtitle: 'Personalised gift orders', href: '/custom-gifts', emoji: '✨', group: 'Tools' },
];

export function getServiceHref(service) {
  if (service.bookType === 'Gifts') return '/shop';
  return `/book-event?type=${encodeURIComponent(service.bookType)}`;
}
