import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';

export default function Invoice() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Invoice — Kens Events';
  }, []);

  const data = location.state || {
    type: 'booking',
    invoice_no: 'INV-PLACEHOLDER-001',
    date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }),
    customer: {
      name: '[Placeholder Client Name]',
      phone: '+91 XXXXX XXXXX',
      email: 'client@example.com',
      address: 'Edappadi, Salem, Tamil Nadu',
    },
    event_type: 'Wedding [Sample]',
    event_date: '[Placeholder Date]',
    venue: '[Placeholder Venue], Tamil Nadu',
    items: [
      { desc: 'Wedding Stage & Floral Decoration', qty: 1, rate: 25000, amount: 25000 },
      { desc: 'Photography & Videography', qty: 1, rate: 12000, amount: 12000 },
      { desc: 'Catering (Sample: 250 plates)', qty: 250, rate: 120, amount: 30000 },
      { desc: 'Curated Return Gift Boxes (Sample)', qty: 100, rate: 150, amount: 15000 },
    ],
    advance_paid: 20000,
    status: 'Sample Invoice',
  };

  const subtotal = data.items.reduce((s, i) => s + Number(i.amount || 0), 0);
  const balance = subtotal - Number(data.advance_paid || 0);

  return (
    <div className="min-h-dvh bg-canvas py-10 px-4">
      <div className="no-print mx-auto mb-6 flex max-w-3xl items-center justify-between gap-4">
        <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
          <ArrowLeft className="h-4 w-4" strokeWidth={1.4} />
          Back
        </button>
        <button type="button" onClick={() => window.print()} className="btn-primary">
          <Printer className="h-4 w-4" strokeWidth={1.4} />
          Print / Save PDF
        </button>
      </div>

      {/* Print-first white editorial sheet */}
      <article className="mx-auto max-w-3xl rounded-[4px] border border-[#DDD9D0] bg-white text-[#1A1D1B] shadow-elevated print:border-0 print:shadow-none">
        <header className="flex flex-col justify-between gap-6 border-b border-[#DDD9D0] p-8 sm:flex-row sm:items-start">
          <div>
            <div className="flex items-center gap-2.5">
              <svg viewBox="0 0 32 32" fill="none" className="h-8 w-8 text-[#1A1D1B]" aria-hidden="true">
                <rect x="1" y="1" width="30" height="30" rx="1" stroke="currentColor" strokeWidth="1.2" />
                <path d="M11 9.5V22.5M20.5 9.5L12 16L21 22.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="square" />
                <circle cx="24.5" cy="7.5" r="1.4" fill="#B89B62" />
              </svg>
              <div>
                <p className="font-serif text-xl font-medium tracking-[0.16em] uppercase text-[#1A1D1B]">Kens Events</p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#616862]">Celebrations &amp; Gift Boutique</p>
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-[#4B524D]">
              Edappadi, Tamil Nadu – 637101<br />
              +91 70926 68847 · kavinku1122@gmail.com<br />
              GSTIN: [Placeholder]
            </p>
          </div>

          <div className="sm:text-right">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8A6D3B]">Invoice</p>
            <p className="mt-1 font-serif text-2xl font-medium text-[#1A1D1B] tabular-nums">{data.invoice_no}</p>
            <p className="mt-1 text-xs text-[#616862]">{data.date}</p>
            <span className="mt-3 inline-block rounded-[2px] border border-[#166A47]/30 bg-[#EEF4F0] px-2.5 py-0.5 text-[11px] font-medium text-[#166A47]">
              {data.status}
            </span>
          </div>
        </header>

        <section className="grid grid-cols-1 gap-6 border-b border-[#DDD9D0] p-8 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#616862]">Bill To</p>
            <p className="mt-2 text-sm font-medium text-[#1A1D1B]">{data.customer.name}</p>
            <p className="mt-1 text-xs leading-relaxed text-[#4B524D]">
              {data.customer.phone}<br />
              {data.customer.email}<br />
              {data.customer.address}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#616862]">Occasion Details</p>
            <dl className="mt-2 space-y-1.5 text-xs text-[#4B524D]">
              <div className="flex justify-between gap-4">
                <dt className="text-[#616862]">Type</dt>
                <dd className="font-medium text-[#1A1D1B]">{data.event_type}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#616862]">Date</dt>
                <dd className="font-medium text-[#1A1D1B]">{data.event_date}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#616862]">Venue</dt>
                <dd className="text-right font-medium text-[#1A1D1B]">{data.venue}</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="p-8">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#1A1D1B] text-[10px] font-medium uppercase tracking-[0.12em] text-[#616862]">
                <th className="pb-3 pr-2">#</th>
                <th className="pb-3 pr-4">Description</th>
                <th className="pb-3 text-right">Qty</th>
                <th className="pb-3 pl-4 text-right">Rate</th>
                <th className="pb-3 pl-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDD9D0]">
              {data.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-3.5 pr-2 text-[#616862] tabular-nums">{idx + 1}</td>
                  <td className="py-3.5 pr-4 font-medium text-[#1A1D1B]">{item.desc}</td>
                  <td className="py-3.5 text-right text-[#4B524D] tabular-nums">{item.qty}</td>
                  <td className="py-3.5 pl-4 text-right text-[#4B524D] tabular-nums">
                    ₹{Number(item.rate).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 pl-4 text-right font-medium text-[#1A1D1B] tabular-nums">
                    ₹{Number(item.amount).toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="ml-auto mt-8 max-w-xs space-y-2 border-t border-[#DDD9D0] pt-4 text-sm">
            <div className="flex justify-between text-[#4B524D]">
              <span>Subtotal</span>
              <span className="tabular-nums text-[#1A1D1B]">₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-[#166A47]">
              <span>Advance paid</span>
              <span className="tabular-nums">-₹{Number(data.advance_paid || 0).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex items-baseline justify-between border-t border-[#1A1D1B] pt-3">
              <span className="font-medium text-[#1A1D1B]">Balance due</span>
              <span className="font-serif text-2xl font-medium text-[#1A1D1B] tabular-nums">
                ₹{balance.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </section>

        <footer className="border-t border-[#DDD9D0] bg-[#FAF8F4] px-8 py-5 text-xs leading-relaxed text-[#616862]">
          <p>System-generated invoice — valid without a physical signature. For queries contact kavinku1122@gmail.com.</p>
          <p className="mt-1 font-medium text-[#1A1D1B]">Thank you for celebrating with Kens Events.</p>
        </footer>
      </article>
    </div>
  );
}
