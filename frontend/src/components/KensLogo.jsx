export default function KensLogo({ className = '', showText = true }) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`} aria-label="Kens Events">
      {/* Monoline placeholder monogram — replace with final logo SVG post-hosting */}
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className="h-8 w-8 flex-shrink-0 text-ink"
        aria-hidden="true"
      >
        <rect x="1" y="1" width="30" height="30" rx="1" stroke="currentColor" strokeWidth="1.2" />
        <path
          d="M11 9.5V22.5M20.5 9.5L12 16L21 22.5"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <circle cx="24.5" cy="7.5" r="1.4" fill="var(--color-gold-line)" />
      </svg>
      {showText && (
        <span className="flex flex-col leading-none">
          <span className="font-serif text-[17px] font-medium tracking-[0.2em] text-ink uppercase">
            Kens
          </span>
          <span className="mt-1 font-sans text-[8.5px] font-medium tracking-[0.3em] text-ink-muted uppercase">
            Events
          </span>
        </span>
      )}
    </span>
  );
}
