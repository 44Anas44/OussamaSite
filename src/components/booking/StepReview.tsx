import { InfoIcon } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import type { BookingController } from '../../hooks/useBookingForm';
import { formatLongDate, formatPrice } from '../../utils/format';
import { cn, focusRing } from '../../utils/styles';

interface Row {
  label: string;
  value: string;
}

export function StepReview({ booking }: {booking: BookingController;}) {
  const { t, lang } = useLanguage();
  const { state, location, service, doctor, goTo } = booking;
  const p = state.patient;

  const appointment: Row[] = [
  { label: t('book.label.location'), value: location ? `${location.name} — ${location.address}` : '—' },
  { label: t('book.label.service'), value: service?.name ?? '—' },
  { label: t('book.label.doctor'), value: doctor ? `${doctor.name}, ${doctor.title}` : t('book.noPreference') },
  {
    label: t('book.label.datetime'),
    value: state.date && state.time ? `${formatLongDate(state.date, lang)} · ${state.time}` : '—'
  },
  {
    label: t('book.label.price'),
    value: service ?
    service.priceFrom ?
    t('services.from', { price: formatPrice(service.price, lang) }) :
    formatPrice(service.price, lang) :
    '—'
  }];


  const patient: Row[] = [
  { label: t('book.label.name'), value: p.fullName },
  { label: t('book.label.phone'), value: p.phone },
  { label: t('book.label.email'), value: p.email },
  { label: t('book.label.dob'), value: p.dob ? formatLongDate(p.dob, lang) : '—' },
  { label: t('book.label.firstVisit'), value: p.firstVisit ? t('common.yes') : t('common.no') },
  { label: t('book.label.reason'), value: p.reason.trim() || '—' }];


  const section = (title: string, rows: Row[], editStep: number) =>
  <section className="rounded-2xl border border-line">
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        <button
        type="button"
        onClick={() => goTo(editStep)}
        className={cn('rounded text-sm font-semibold text-brand-700 hover:underline', focusRing)}>
        
          {t('book.edit')}
        </button>
      </div>
      <dl className="divide-y divide-line">
        {rows.map((r) =>
      <div key={r.label} className="grid gap-1 px-5 py-3 text-sm sm:grid-cols-[160px_1fr] sm:gap-4">
            <dt className="text-ink-muted">{r.label}</dt>
            <dd className="break-words font-medium capitalize-first text-ink">{r.value}</dd>
          </div>
      )}
      </dl>
    </section>;


  return (
    <div className="space-y-5">
      {section(t('book.review.appointment'), appointment, 1)}
      {section(t('book.review.patient'), patient, 3)}
      <p className="flex items-start gap-2 text-sm text-ink-soft">
        <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
        {t('book.payAtClinic')}
      </p>
    </div>);

}