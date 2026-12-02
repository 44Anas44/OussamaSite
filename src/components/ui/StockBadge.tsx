import { useLanguage } from '../../contexts/LanguageContext';
import type { StockLevel } from '../../types/clinic';
import { cn } from '../../utils/styles';

const styles: Record<StockLevel, {badge: string;dot: string;}> = {
  in: { badge: 'bg-success-50 text-success-700', dot: 'bg-success-600' },
  low: { badge: 'bg-warning-50 text-warning-700', dot: 'bg-warning-600' },
  out: { badge: 'bg-danger-50 text-danger-700', dot: 'bg-danger-600' }
};

const labels = { in: 'stock.in', low: 'stock.low', out: 'stock.out' } as const;

export function StockBadge({ level, className }: {level: StockLevel;className?: string;}) {
  const { t } = useLanguage();
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold',
        styles[level].badge,
        className
      )}>
      
      <span className={cn('h-1.5 w-1.5 rounded-full', styles[level].dot)} aria-hidden="true" />
      {t(labels[level])}
    </span>);

}