import { CheckIcon } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import type { TranslationKey } from '../../data/translations';
import { cn, focusRing } from '../../utils/styles';

export const bookingStepKeys: TranslationKey[] = [
'book.step.location',
'book.step.service',
'book.step.datetime',
'book.step.details',
'book.step.review'];


interface BookingStepperProps {
  current: number;
  onStepClick: (step: number) => void;
}

export function BookingStepper({ current, onStepClick }: BookingStepperProps) {
  const { t } = useLanguage();
  const total = bookingStepKeys.length;

  return (
    <nav aria-label={t('book.progress')}>
      <ol className="hidden items-center md:flex">
        {bookingStepKeys.map((key, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li key={key} className="flex flex-1 items-center last:flex-none">
              <button
                type="button"
                onClick={() => onStepClick(i)}
                disabled={!done}
                aria-current={active ? 'step' : undefined}
                className={cn('flex items-center gap-2.5 rounded-full pr-1 disabled:cursor-default', focusRing)}>
                
                <span
                  className={cn(
                    'grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 text-sm font-semibold transition-colors duration-200',
                    done && 'border-brand-600 bg-brand-600 text-white',
                    active && 'border-brand-600 bg-white text-brand-700',
                    !done && !active && 'border-line bg-white text-ink-muted'
                  )}>
                  
                  {done ? <CheckIcon className="h-4 w-4" strokeWidth={3} aria-hidden="true" /> : i + 1}
                </span>
                <span
                  className={cn(
                    'whitespace-nowrap text-sm font-medium',
                    active ? 'text-ink' : done ? 'text-ink-soft hover:text-ink' : 'text-ink-muted'
                  )}>
                  
                  {t(key)}
                </span>
              </button>
              {i < total - 1 &&
              <span
                aria-hidden="true"
                className={cn('mx-3 h-0.5 flex-1 rounded-full transition-colors duration-200', done ? 'bg-brand-500' : 'bg-line')} />

              }
            </li>);

        })}
      </ol>

      <div className="md:hidden">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-ink">{t(bookingStepKeys[current])}</span>
          <span className="text-ink-muted">{t('book.stepOf', { current: current + 1, total })}</span>
        </div>
        <div
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-line"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={current + 1}
          aria-label={t('book.progress')}>
          
          <div
            className="h-full rounded-full bg-brand-600 transition-[width] duration-300 ease-out"
            style={{ width: `${(current + 1) / total * 100}%` }} />
          
        </div>
      </div>
    </nav>);

}