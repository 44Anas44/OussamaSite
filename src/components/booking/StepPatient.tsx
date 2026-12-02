import { CircleAlertIcon } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import type { BookingController } from '../../hooks/useBookingForm';
import { toISODate } from '../../utils/format';
import { cn, inputBase, inputErrorClass } from '../../utils/styles';
import { FormField } from '../ui/FormField';

export function StepPatient({ booking }: {booking: BookingController;}) {
  const { t } = useLanguage();
  const { state, errors, updatePatient } = booking;
  const p = state.patient;
  const err = (key: keyof typeof errors) => errors[key] ? t(errors[key]!) : undefined;
  const hasErrors = Object.keys(errors).length > 0;
  const today = toISODate(new Date());

  return (
    <div>
      {hasErrors &&
      <div role="alert" className="mb-6 flex items-start gap-3 rounded-2xl bg-danger-50 p-4 text-sm text-danger-700">
          <CircleAlertIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {t('book.errorSummary')}
        </div>
      }

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <FormField id="fullName" label={t('book.f.fullName')} error={err('fullName')}>
            {(a11y) =>
            <input
              {...a11y}
              type="text"
              autoComplete="name"
              value={p.fullName}
              onChange={(e) => updatePatient({ fullName: e.target.value })}
              className={cn(inputBase, err('fullName') && inputErrorClass)} />

            }
          </FormField>
        </div>
        <FormField id="phone" label={t('book.f.phone')} hint={t('book.f.phoneHint')} error={err('phone')}>
          {(a11y) =>
          <input
            {...a11y}
            type="tel"
            autoComplete="tel"
            placeholder="+33 6 12 34 56 78"
            value={p.phone}
            onChange={(e) => updatePatient({ phone: e.target.value })}
            className={cn(inputBase, err('phone') && inputErrorClass)} />

          }
        </FormField>
        <FormField id="email" label={t('book.f.email')} hint={t('book.f.emailHint')} error={err('email')}>
          {(a11y) =>
          <input
            {...a11y}
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={p.email}
            onChange={(e) => updatePatient({ email: e.target.value })}
            className={cn(inputBase, err('email') && inputErrorClass)} />

          }
        </FormField>
        <FormField id="dob" label={t('book.f.dob')} error={err('dob')}>
          {(a11y) =>
          <input
            {...a11y}
            type="date"
            autoComplete="bday"
            max={today}
            min="1900-01-01"
            value={p.dob}
            onChange={(e) => updatePatient({ dob: e.target.value })}
            className={cn(inputBase, err('dob') && inputErrorClass)} />

          }
        </FormField>
        <div className="sm:col-span-2">
          <FormField id="reason" label={t('book.f.reason')} optionalLabel={t('book.f.optional')} error={err('reason')}>
            {(a11y) =>
            <>
                <textarea
                {...a11y}
                rows={4}
                maxLength={600}
                placeholder={t('book.f.reasonPlaceholder')}
                value={p.reason}
                onChange={(e) => updatePatient({ reason: e.target.value })}
                className={cn(inputBase, 'resize-y', err('reason') && inputErrorClass)} />
              
                <p className={cn('mt-1 text-right text-xs tabular-nums', p.reason.length > 500 ? 'text-danger-700' : 'text-ink-muted')}>
                  {p.reason.length}/500
                </p>
              </>
            }
          </FormField>
        </div>
      </div>

      <div className="mt-6 space-y-4 border-t border-line pt-6">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={p.firstVisit}
            onChange={(e) => updatePatient({ firstVisit: e.target.checked })}
            className="mt-0.5 h-4 w-4 shrink-0 accent-brand-600"
            aria-describedby="firstVisit-hint" />
          
          <span className="text-sm">
            <span className="font-medium text-ink">{t('book.f.firstVisit')}</span>
            <span id="firstVisit-hint" className="mt-0.5 block text-ink-muted">
              {t('book.f.firstVisitHint')}
            </span>
          </span>
        </label>
        <div>
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={p.consent}
              onChange={(e) => updatePatient({ consent: e.target.checked })}
              aria-invalid={Boolean(errors.consent)}
              aria-describedby={errors.consent ? 'consent-error' : undefined}
              className="mt-0.5 h-4 w-4 shrink-0 accent-brand-600" />
            
            <span className="text-sm text-ink">{t('book.f.consent')}</span>
          </label>
          {errors.consent &&
          <p id="consent-error" className="ml-7 mt-1.5 flex items-center gap-1.5 text-xs font-medium text-danger-700">
              <CircleAlertIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {t(errors.consent)}
            </p>
          }
        </div>
      </div>
    </div>);

}