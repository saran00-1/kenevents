import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Instantly reset scroll on every page navigation so each page
// loads fresh at the top (no visible smooth-scroll animation)
export default function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}
