import { useEffect } from 'react';
import { Mail } from 'lucide-react';

const ITEMS = [
  { title: '30+ Days Before Event', desc: 'Refund terms [Placeholder: e.g., 75% of advance] processed to the original payment method.' },
  { title: '15–29 Days Before Event', desc: 'Partial refund terms [Placeholder: e.g., 50% of advance] confirmed in your agreement.' },
  { title: 'Within 14 Days of Event', desc: 'Refunds generally unavailable once materials and teams are committed [Placeholder].' },
  { title: 'Rescheduling', desc: 'Subject to date availability and vendor coordination.' },
  { title: 'Gift Orders', desc: 'Damaged or incorrect items reported promptly after delivery are eligible for replacement.' },
  { title: 'Processing Time', desc: 'Approved refunds are initiated within [Placeholder: 7 business days].' },
];

export default function RefundPolicy() {
  useEffect(() => {
    document.title = 'Refund Policy — Kens Events';
  }, []);

  return (
    <div className="bg-canvas py-14 pb-24 sm:py-20">
      <div className="container-kens-narrow">
        <p className="eyebrow-text mb-2">Legal</p>
        <h1 className="font-serif text-4xl font-normal text-ink sm:text-5xl">Refund Policy</h1>
        <p className="mt-2 text-xs text-ink-muted">Last updated: [Placeholder — confirm exact policy figures before launch]</p>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {ITEMS.map((item) => (
            <div key={item.title} className="rounded-[6px] border bg-surface p-6" style={{ borderColor: 'var(--color-border)' }}>
              <h2 className="font-serif text-xl font-medium text-ink">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-[6px] border bg-canvas-alt p-8 text-center" style={{ borderColor: 'var(--color-border)' }}>
          <h2 className="font-serif text-2xl font-medium text-ink">Need help with a refund?</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
            Share your booking or order reference code and our team will assist you promptly.
          </p>
          <a href="mailto:kavinku1122@gmail.com" className="btn-primary mt-6">
            <Mail className="h-4 w-4" strokeWidth={1.4} />
            Email support
          </a>
        </div>
      </div>
    </div>
  );
}
