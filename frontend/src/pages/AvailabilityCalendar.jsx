import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight, MessageCircle, Calendar as CalendarIcon } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

// Placeholder booked dates — swap with live admin/API feed before launch
const BOOKED_DATES = [
  '2025-08-10', '2025-08-11', '2025-08-15', '2025-08-16', '2025-08-17',
  '2025-08-22', '2025-08-23', '2025-08-30', '2025-09-05', '2025-09-06',
  '2025-09-12', '2025-09-13', '2025-09-20', '2025-09-21', '2025-09-27',
];

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function pad(n) {
  return String(n).padStart(2, '0');
}

export default function AvailabilityCalendar() {
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const today = new Date();

  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    document.title = lang === 'ta' ? 'தேதி கிடைப்பதை அறிக — கென்ஸ் ஈவென்ட்ஸ்' : 'Check Availability — Kens Events';
  }, [lang]);

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: firstDay + daysInMonth }, (_, i) =>
    i < firstDay ? null : i - firstDay + 1
  );
  while (cells.length % 7 !== 0) cells.push(null);

  const dateStr = (day) => `${year}-${pad(month + 1)}-${pad(day)}`;
  const todayStr = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;

  const isBooked = (day) => day && BOOKED_DATES.includes(dateStr(day));
  const isPast = (day) => {
    if (!day) return false;
    const d = new Date(year, month, day);
    d.setHours(0, 0, 0, 0);
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return d < t;
  };
  const isSelected = (day) => day && selected === dateStr(day);
  const isToday = (day) => day && dateStr(day) === todayStr;

  const selectedLabel = selected
    ? new Date(`${selected}T00:00:00`).toLocaleDateString('en-IN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null;

  return (
    <div className="bg-canvas text-ink">
      <section className="border-b bg-canvas py-14 sm:py-20" style={{ borderColor: 'var(--color-border)' }}>
        <div className="container-kens">
          <p className="eyebrow-text mb-2.5">{lang === 'ta' ? 'தேதி கிடைப்பதை அறிக' : 'Availability'}</p>
          <h1 className="font-serif text-4xl font-normal leading-tight text-ink sm:text-5xl">
            {lang === 'ta' ? 'விழா தேதியைத் தேர்வுசெய்யுங்கள்' : 'Check open celebration dates'}
          </h1>
          <p className="mt-3 max-w-xl text-sm text-ink-secondary">
            Select a date below to begin an enquiry. Indicative schedule — final date availability is confirmed directly with our coordinator.
          </p>
        </div>
      </section>

      <section className="section-kens bg-canvas pb-28 lg:pb-24">
        <div className="container-kens grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Calendar Grid */}
          <div className="lg:col-span-8">
            <div className="rounded-[6px] border bg-surface" style={{ borderColor: 'var(--color-border)' }}>
              {/* Month Header */}
              <div className="flex items-center justify-between border-b px-5 py-4 sm:px-6" style={{ borderColor: 'var(--color-border)' }}>
                <button
                  type="button"
                  onClick={prevMonth}
                  aria-label="Previous month"
                  className="icon-btn border"
                  style={{ borderColor: 'var(--color-border)' }}
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
                </button>
                <div className="text-center">
                  <h2 className="font-serif text-2xl font-medium text-ink">{MONTHS[month]}</h2>
                  <p className="text-xs text-ink-muted tabular-nums">{year}</p>
                </div>
                <button
                  type="button"
                  onClick={nextMonth}
                  aria-label="Next month"
                  className="icon-btn border"
                  style={{ borderColor: 'var(--color-border)' }}
                >
                  <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>

              {/* Weekday Labels */}
              <div className="grid grid-cols-7 border-b" style={{ borderColor: 'var(--color-border)' }}>
                {DAYS.map((d) => (
                  <div key={d} className="py-3 text-center text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted">
                    {d}
                  </div>
                ))}
              </div>

              {/* Day Cells (min 44×44px) */}
              <div className="grid grid-cols-7 gap-1 p-2 sm:gap-1.5 sm:p-4">
                {cells.map((day, idx) => {
                  if (!day) return <div key={idx} className="h-12 sm:h-14" aria-hidden="true" />;
                  const booked = isBooked(day);
                  const past = isPast(day);
                  const sel = isSelected(day);
                  const tod = isToday(day);
                  const disabled = past || booked;

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={disabled}
                      onClick={() => setSelected(dateStr(day))}
                      aria-label={`${day} ${MONTHS[month]} ${year}${booked ? ' booked' : past ? ' unavailable' : ' open'}`}
                      aria-pressed={sel}
                      className={`relative flex h-12 min-h-[44px] flex-col items-center justify-center rounded-[4px] border text-sm font-medium tabular-nums transition-colors sm:h-14 ${
                        sel
                          ? 'border-brand bg-brand text-brand-ink'
                          : booked
                          ? 'cursor-not-allowed border-transparent bg-status-error-bg text-status-error line-through opacity-75'
                          : past
                          ? 'cursor-not-allowed border-transparent text-ink-muted opacity-40'
                          : tod
                          ? 'border-champagne-line bg-canvas text-ink hover:bg-brand-soft'
                          : 'border-transparent bg-canvas text-ink hover:border-brand hover:bg-brand-soft'
                      }`}
                    >
                      <span>{day}</span>
                      {tod && !sel && (
                        <span className="mt-0.5 h-1 w-1 rounded-full" style={{ backgroundColor: 'var(--color-gold-line)' }} />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap gap-x-6 gap-y-2 border-t px-5 py-4 text-xs text-ink-muted sm:px-6" style={{ borderColor: 'var(--color-border)' }}>
                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-[2px] border border-line-strong bg-canvas" /> Open for enquiry
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-[2px] bg-brand" /> Selected
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-[2px] bg-status-error-bg border border-status-error/30" /> Booked [Placeholder]
                </span>
              </div>
            </div>
          </div>

          {/* Right Detail Panel */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-[6px] border bg-surface p-6 sm:p-7" style={{ borderColor: 'var(--color-border)' }}>
              {selected ? (
                <>
                  <p className="eyebrow-text mb-2">Selected Date</p>
                  <h3 className="font-serif text-2xl font-medium leading-snug text-ink">
                    {selectedLabel}
                  </h3>
                  <p className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-status-success">
                    <span className="h-2 w-2 rounded-full bg-status-success" />
                    Currently open for enquiry
                  </p>
                  <div className="mt-6 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => navigate(`/book-event?date=${selected}`)}
                      className="btn-primary w-full"
                    >
                      Hold this date
                      <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                    <button type="button" onClick={() => setSelected(null)} className="btn-secondary w-full">
                      Clear selection
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center py-6">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-line bg-canvas-alt text-ink-muted">
                    <CalendarIcon className="h-5 w-5" strokeWidth={1.25} />
                  </div>
                  <h3 className="font-serif text-xl font-medium text-ink">Choose a date</h3>
                  <p className="mt-2 text-sm text-ink-secondary">
                    Tap any open day in the calendar to continue directly into your enquiry.
                  </p>
                </div>
              )}

              <div className="mt-7 border-t pt-5" style={{ borderColor: 'var(--color-border)' }}>
                <p className="text-xs leading-relaxed text-ink-muted">
                  Planning a muhurtham or urgent celebration? Confirm directly with our team.
                </p>
                <a
                  href="https://wa.me/917092668847?text=Hi%20Kens%20Events%2C%20I%20would%20like%20to%20check%20date%20availability."
                  target="_blank"
                  rel="noreferrer"
                  className="btn-editorial mt-3 text-xs"
                >
                  <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.4} />
                  Ask on WhatsApp
                </a>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
