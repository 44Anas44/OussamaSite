import { CalendarIcon, ClockIcon, MapPinIcon, PhoneIcon, StethoscopeIcon, UserRoundIcon, type LucideIcon } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";
import { BookingController } from "../../hooks/useBookingForm";
import { formatLongDate, formatPrice } from "../../utils/format";
import { cn } from "../../utils/styles";
interface SummaryRow {
  icon: LucideIcon;
  label: string;
  value: string | null;
  detail?: string;
}
export function BookingSummary({
  booking,
  compact = false



}: {booking: BookingController;compact?: boolean;}) {
  const {
    t,
    lang
  } = useLanguage();
  const {
    state,
    location,
    service,
    doctor
  } = booking;
  const rows: SummaryRow[] = [{
    icon: MapPinIcon,
    label: t('book.label.location'),
    value: location?.name ?? null,
    detail: location?.address
  }, {
    icon: StethoscopeIcon,
    label: t('book.label.service'),
    value: service?.name ?? null,
    detail: service ? t('services.minutes', {
      count: service.durationMin
    }) : undefined
  }, {
    icon: UserRoundIcon,
    label: t('book.label.doctor'),
    value: doctor?.name ?? (service ? t('book.noPreference') : null),
    detail: doctor?.title
  }, {
    icon: CalendarIcon,
    label: t('book.label.date'),
    value: state.date ? formatLongDate(state.date, lang) : null
  }, {
    icon: ClockIcon,
    label: t('book.label.time'),
    value: state.time
  }];
  return <div className={cn(!compact && 'rounded-3xl border border-line bg-white p-6 shadow-soft')}>
      {!compact && <h2 className="text-base font-semibold text-ink">{t('book.summaryTitle')}</h2>}
      <ul className={cn('space-y-4', !compact && 'mt-5')}>
        {rows.map((r) => <li key={r.label} className="flex gap-3">
            <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-xl', r.value ? 'bg-brand-50 text-brand-700' : 'bg-canvas text-ink-muted')}>
              <r.icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="min-w-0 text-sm">
              <span className="block text-xs text-ink-muted">{r.label}</span>
              {r.value ? <>
                  <span className="block font-medium capitalize-first text-ink">{r.value}</span>
                  {r.detail && <span className="block truncate text-xs text-ink-soft">{r.detail}</span>}
                </> : <span className="block text-ink-muted">{t('book.notSelected')}</span>}
            </span>
          </li>)}
      </ul>
      <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
        <span className="text-sm text-ink-soft">{t('book.label.price')}</span>
        <span className="text-lg font-bold text-ink">
          {service ? service.priceFrom ? t('services.from', {
          price: formatPrice(service.price, lang)
        }) : formatPrice(service.price, lang) : '—'}
        </span>
      </div>
      {!compact && location && <p className="mt-4 flex items-center gap-2 text-xs text-ink-muted">
          <PhoneIcon className="h-3.5 w-3.5" aria-hidden="true" />
          {t('book.help', {
        phone: location.phone
      })}
        </p>}
    </div>;
}