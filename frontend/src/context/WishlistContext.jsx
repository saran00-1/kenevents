import { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const WishlistContext = createContext();

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('wishlist') || '[]');
    } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const toggle = (product) => {
    setWishlist(prev => {
      const exists = prev.find(p => p.id === product.id);
      if (exists) {
        toast('Removed from wishlist', { icon: '💔' });
        return prev.filter(p => p.id !== product.id);
      } else {
        toast.success('Added to wishlist! ♥');
        return [...prev, product];
      }
    });
  };

  const isWishlisted = (id) => wishlist.some(p => p.id === id);
  const count = wishlist.length;

  return (
    <WishlistContext.Provider value={{ wishlist, toggle, isWishlisted, count }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
