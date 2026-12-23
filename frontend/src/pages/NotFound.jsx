import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function NotFound() {
  useEffect(() => {
    document.title = 'Page Not Found — Kens Events';
  }, []);

  return (
    <div className="section-kens bg-canvas">
      <div className="container-kens-narrow py-12 text-center">
        <p className="font-serif text-[7rem] font-normal leading-none text-champagne-text sm:text-[9rem] tabular-nums">
          404
        </p>
        <h1 className="mt-2 font-serif text-3xl font-medium text-ink sm:text-4xl">
          This page could not be found
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-secondary">
          The link may have changed or been removed. Return home to continue exploring celebrations and gifts.
        </p>
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to="/" className="btn-primary w-full sm:w-auto">
            Return home
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </Link>
          <Link to="/shop" className="btn-secondary w-full sm:w-auto">
            Shop gifts
          </Link>
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-ink-muted">
          <Link to="/events" className="hover:text-ink underline">Events</Link>
          <Link to="/book-event" className="hover:text-ink underline">Plan an event</Link>
          <Link to="/availability" className="hover:text-ink underline">Availability</Link>
          <Link to="/contact" className="hover:text-ink underline">Contact</Link>
        </div>
      </div>
    </div>
  );
}
