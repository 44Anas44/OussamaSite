import { MinusIcon, PlusIcon } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { cn, focusRing } from '../../utils/styles';

interface QuantitySelectorProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  size?: 'sm' | 'md';
  label?: string;
}

export function QuantitySelector({ value, onChange, min = 1, max = 99, size = 'md', label }: QuantitySelectorProps) {
  const { t } = useLanguage();
  const h = size === 'sm' ? 'h-9' : 'h-12';
  const w = size === 'sm' ? 'w-9' : 'w-11';
  const stepBtn = cn(
    'grid place-items-center rounded-full text-ink transition-colors duration-150 hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-40',
    h,
    w,
    focusRing
  );

  return (
    <div className={cn('inline-flex items-center rounded-full border border-line bg-white', h)} role="group" aria-label={label ?? t('qty.label')}>
      <button
        type="button"
        className={stepBtn}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={t('qty.decrease')}>
        
        <MinusIcon className="h-4 w-4" aria-hidden="true" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        aria-label={t('qty.label')}
        onChange={(e) => {
          const n = Number(e.target.value);
          if (!Number.isNaN(n)) onChange(Math.min(max, Math.max(min, Math.round(n))));
        }}
        className="w-10 appearance-none bg-transparent text-center text-sm font-semibold tabular-nums text-ink focus:outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
      
      <button
        type="button"
        className={stepBtn}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={t('qty.increase')}>
        
        <PlusIcon className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>);

}