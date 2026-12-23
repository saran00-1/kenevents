import { useEffect } from 'react';

const SECTIONS = [
  { title: 'Information We Collect', content: 'We collect details you share when submitting an event enquiry, creating an account, or placing a gift order — including name, email, phone number, event preferences, and delivery address.' },
  { title: 'How We Use It', content: 'Your information is used strictly to respond to enquiries, prepare custom gifts, coordinate events, issue invoices, and send order status updates.' },
  { title: 'Sharing & Payments', content: 'We do not sell personal data. Online payments are processed via Razorpay according to their security standards.' },
  { title: 'Data Security', content: 'Access is limited to authorised Kens Events team members using protected connections.' },
  { title: 'Cookies & Local Storage', content: 'We store light/dark mode, language preference (English / Tamil), and in-progress booking drafts locally in your browser.' },
  { title: 'Your Rights & Contact', content: 'To view, update, or remove your details, write to kavinku1122@gmail.com or call +91 70926 68847.' },
];

export default function PrivacyPolicy() {
  useEffect(() => {
    document.title = 'Privacy Policy — Kens Events';
  }, []);

  return (
    <div className="bg-canvas py-14 pb-24 sm:py-20">
      <div className="container-kens-narrow">
        <p className="eyebrow-text mb-2">Legal</p>
        <h1 className="font-serif text-4xl font-normal text-ink sm:text-5xl">Privacy Policy</h1>
        <p className="mt-2 text-xs text-ink-muted">Last updated: [Placeholder — confirm legal date before launch]</p>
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
