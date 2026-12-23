import { useEffect } from 'react';

const SECTIONS = [
  { title: '1. Acceptance of Terms', content: 'By browsing Kens Events or submitting an enquiry or gift order, you agree to these terms.' },
  { title: '2. Enquiries & Confirmation', content: 'Dates are held once availability is confirmed in writing and any agreed advance is received.' },
  { title: '3. Payments', content: 'Payment schedules, GST billing, and advance percentages are confirmed individually in your written quote [Placeholder].' },
  { title: '4. Cancellations & Rescheduling', content: 'Refer to the Refund Policy for applicable notice windows and reschedule terms [Placeholder].' },
  { title: '5. Pricing Estimates', content: 'Online calculators and starting ranges are indicative only; final quotations depend on venue, scale, and material selections.' },
  { title: '6. Custom Gifts', content: 'Personalised gift production timelines are shared before confirmation. Please verify spelling and photos carefully prior to approval.' },
  { title: '7. Intellectual Property', content: 'All brand copy, design assets, and curated imagery belong to Kens Events.' },
  { title: '8. Contact', content: 'Kens Events · Edappadi, Tamil Nadu – 637101 · kavinku1122@gmail.com · +91 70926 68847.' },
];

export default function Terms() {
  useEffect(() => {
    document.title = 'Terms & Conditions — Kens Events';
  }, []);

  return (
    <div className="bg-canvas py-14 pb-24 sm:py-20">
      <div className="container-kens-narrow">
        <p className="eyebrow-text mb-2">Legal</p>
        <h1 className="font-serif text-4xl font-normal text-ink sm:text-5xl">Terms &amp; Conditions</h1>
        <p className="mt-2 text-xs text-ink-muted">Last updated: [Placeholder — review with legal counsel before launch]</p>
        <div className="mt-10 divide-y border-y" style={{ borderColor: 'var(--color-border)' }}>
          {SECTIONS.map((s) => (
            <section key={s.title} className="py-7">
              <h2 className="font-serif text-2xl font-medium text-ink">{s.title}</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">{s.content}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
