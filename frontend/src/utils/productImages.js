// Default gift-product images, keyed by category (case-insensitive).
// Used when a product has no uploaded photo so the shop never shows
// a blank/placeholder card.
import photoFrameImg   from '../assets/gift-photoframe.jpg';
import cushionImg       from '../assets/gift-cushion.jpg';
import mugImg           from '../assets/gift-mug.jpg';
import teddyImg         from '../assets/gift-teddy.jpg';
import hamperImg        from '../assets/gift-hamper.jpg';
import ledImg           from '../assets/gift-led.jpg';
import chocolateImg     from '../assets/gift-chocolate.jpg';
import returnGiftsImg   from '../assets/gift-returngifts.jpg';

export {
  photoFrameImg, cushionImg, mugImg, teddyImg,
  hamperImg, ledImg, chocolateImg, returnGiftsImg,
};

const CATEGORY_MAP = {
  'photo frames':    photoFrameImg,
  'cushions':        cushionImg,
  'mugs':            mugImg,
  'teddies':         teddyImg,
  'hampers':         hamperImg,
  'led gifts':       ledImg,
  'food gifts':      chocolateImg,
  'wedding gifts':   returnGiftsImg,
  'return gifts':    returnGiftsImg,
  'custom gifts':    hamperImg,
};

// Fallback per keyword in the product name too
const NAME_KEYWORDS = {
  frame:   photoFrameImg,
  cushion: cushionImg,
  pillow:  cushionImg,
  mug:     mugImg,
  cup:     mugImg,
  teddy:   teddyImg,
  bear:    teddyImg,
  hamper:  hamperImg,
  basket:  hamperImg,
  led:     ledImg,
  light:   ledImg,
  chocolate: chocolateImg,
  choco:   chocolateImg,
  gift:    returnGiftsImg,
  keychain: returnGiftsImg,
};

/** Returns a suitable local image for a product (or null). */
export function productImage(product) {
  if (!product) return null;
  const cat = String(product.category || '').toLowerCase().trim();
  if (CATEGORY_MAP[cat]) return CATEGORY_MAP[cat];

  const name = String(product.name || product.title || '').toLowerCase();
  for (const kw of Object.keys(NAME_KEYWORDS)) {
    if (name.includes(kw)) return NAME_KEYWORDS[kw];
  }
  return photoFrameImg; // generic gift fallback
}
