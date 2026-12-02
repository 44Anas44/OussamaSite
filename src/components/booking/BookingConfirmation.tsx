import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlusIcon, CircleCheckIcon, DownloadIcon, InfoIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useSiteContent } from '../../contexts/SiteContentContext';
import { useLanguage } from '../../contexts/LanguageContext';
import type { BookingController } from '../../hooks/useBookingForm';
import { googleCalendarUrl, icsDataUrl } from '../../utils/booking';
import { formatLongDate } from '../../utils/format';
import { btn, cn, container } from '../../utils/styles';

export function BookingConfirmation({ booking }: {booking: BookingController;}) {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { state, location, service, doctor, reference, reschedule, startOver } = booking;
  const [confirmCancel, setConfirmCancel] = useState(false);

  if (!reference || !location || !service || !state.date || !state.time) return null;

  const event = {
    title: `${service.name} — ${content.clinic.name}`,
    details: `Ref ${reference}${doctor ? ` · ${doctor.name}` : ''}`,
    location: `${location.name}, ${location.address}, ${location.city}`,
    dateIso: state.date,
    time: state.time,
    durationMin: service.durationMin
  };

  const rows = [
  { label: t('book.label.service'), value: service.name },
  { label: t('book.label.datetime'), value: `${formatLongDate(state.date, lang)} · ${state.time}` },
  { label: t('book.label.location'), value: `${location.name}, ${location.address}` },
  { label: t('book.label.doctor'), value: doctor ? doctor.name : t('book.noPreference') },
  { label: t('book.label.name'), value: state.patient.fullName }];


  const handleCancel = () => {
    toast.success(t('book.cancelled'));
    startOver();
  };

  return (
    <div className="bg-canvas">
      <div className={cn(container, 'py-12 md:py-16')}>
        <div className="mx-auto max-w-2xl rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-10">
          <div className="text-center" role="status">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-success-50 text-success-700">
              <CircleCheckIcon className="h-8 w-8" aria-hidden="true" />
            </span>
            <h1 className="mt-5 text-3xl font-bold tracking-tight text-ink">{t('book.confirmedTitle')}</h1>
            <p className="mt-2 text-ink-soft">{t('book.confirmedText', { email: state.patient.email })}</p>
          </div>

          <div className="mt-8 rounded-2xl bg-canvas p-5 text-center">
            <p className="text-xs font-medium text-ink-muted">{t('book.reference')}</p>
            <p className="mt-1 font-mono text-2xl font-semibold tracking-wider text-ink">{reference}</p>
          </div>

          <dl className="mt-6 divide-y divide-line border-y border-line">
            {rows.map((r) =>
            <div key={r.label} className="grid gap-1 py-3 text-sm sm:grid-cols-[140px_1fr] sm:gap-4">
                <dt className="text-ink-muted">{r.label}</dt>
                <dd className="font-medium capitalize-first text-ink">{r.value}</dd>
              </div>
            )}
          </dl>

          <p className="mt-5 flex items-start gap-2 text-sm text-ink-soft">
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
            {t('book.arrive')}
          </p>

          <div className="mt-8">
            <h2 className="text-sm font-semibold text-ink">{t('book.addToCalendar')}</h2>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <a href={googleCalendarUrl(event)} target="_blank" rel="noreferrer" className={cn(btn('primary', 'md'), 'flex-1')}>
                <CalendarPlusIcon className="h-4 w-4" aria-hidden="true" />
                {t('book.googleCalendar')}
              </a>
              <a href={icsDataUrl(event)} download={`lumen-${reference}.ics`} className={cn(btn('secondary', 'md'), 'flex-1')}>
                <DownloadIcon className="h-4 w-4" aria-hidden="true" />
                {t('book.downloadIcs')}
              </a>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
            {confirmCancel ?
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center" role="alertdialog" aria-label={t('book.cancelConfirm')}>
                <span className="text-sm font-medium text-ink">{t('book.cancelConfirm')}</span>
                <div className="flex gap-2">
                  <button type="button" onClick={handleCancel} className={btn('danger', 'sm')}>
                    {t('book.cancelYes')}
                  </button>
                  <button type="button" onClick={() => setConfirmCancel(false)} className={btn('ghost', 'sm')}>
                    {t('book.cancelNo')}
                  </button>
                </div>
              </div> :

            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
                <button type="button" onClick={reschedule} className="rounded text-brand-700 hover:underline">
                  {t('book.reschedule')}
                </button>
                <button type="button" onClick={() => setConfirmCancel(true)} className="rounded text-danger-700 hover:underline">
                  {t('book.cancel')}
                </button>
              </div>
            }
            <Link to="/" className="text-sm font-semibold text-ink-soft hover:text-ink">
              {t('notFound.home')} →
            </Link>
          </div>
        </div>
      </div>
    </div>);

}