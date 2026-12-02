import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { cn, focusRing } from '../../utils/styles';

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

const pageBtn =
'grid h-10 min-w-[2.5rem] place-items-center rounded-full px-3 text-sm font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-40';

export function Pagination({ page, totalPages, onChange }: PaginationProps) {
  const { t } = useLanguage();
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav aria-label={t('pagination.label')} className="mt-10 flex items-center justify-center gap-1.5">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        aria-label={t('pagination.prev')}
        className={cn(pageBtn, focusRing, 'text-ink hover:bg-canvas')}>
        
        <ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
      </button>
      {pages.map((p) =>
      <button
        key={p}
        type="button"
        onClick={() => onChange(p)}
        aria-current={p === page ? 'page' : undefined}
        aria-label={t('pagination.page', { page: p })}
        className={cn(pageBtn, focusRing, p === page ? 'bg-ink text-white' : 'text-ink-soft hover:bg-canvas')}>
        
          {p}
        </button>
      )}
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        aria-label={t('pagination.next')}
        className={cn(pageBtn, focusRing, 'text-ink hover:bg-canvas')}>
        
        <ChevronRightIcon className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>);

}