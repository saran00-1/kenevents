import { MessageCircle } from 'lucide-react';

const WA_LINK =
  'https://wa.me/917092668847?text=Hi%2C%20I%20would%20like%20to%20plan%20an%20event%20or%20enquire%20about%20gifts%20with%20Kens%20Events.';

export default function WhatsAppButton() {
  return (
    <a
      href={WA_LINK}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with Kens Events on WhatsApp"
      className="fixed right-4 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full border shadow-elevated transition-transform duration-200 hover:scale-[1.04] active:scale-[0.97] lg:bottom-6 lg:right-6"
      style={{
        bottom: 'calc(76px + env(safe-area-inset-bottom, 0px))',
        backgroundColor: 'var(--color-brand)',
        color: 'var(--color-brand-ink)',
        borderColor: 'var(--color-border)',
      }}
    >
      <MessageCircle className="h-5 w-5" strokeWidth={1.5} />
    </a>
  );
}
