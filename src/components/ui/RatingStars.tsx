import { StarIcon } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { cn } from '../../utils/styles';

export function RatingStars({ rating, size = 'sm' }: {rating: number;size?: 'sm' | 'md';}) {
  const { t } = useLanguage();
  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={t('rating.label', { rating })}>
      {[1, 2, 3, 4, 5].map((i) =>
      <StarIcon
        key={i}
        aria-hidden="true"
        className={cn(iconSize, i <= Math.round(rating) ? 'fill-warning-600 text-warning-600' : 'fill-line text-line')} />

      )}
    </span>);

}