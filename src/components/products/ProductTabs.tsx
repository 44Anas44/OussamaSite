import React, { useRef, useState } from 'react';
import { TriangleAlertIcon } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import type { Product } from '../../types/clinic';
import { formatShortDate } from '../../utils/format';
import { cn, focusRing } from '../../utils/styles';
import { RatingStars } from '../ui/RatingStars';

type TabId = 'description' | 'specs' | 'usage' | 'reviews';
const tabIds: TabId[] = ['description', 'specs', 'usage', 'reviews'];

export function ProductTabs({ product }: {product: Product;}) {
  const { t, lang } = useLanguage();
  const [active, setActive] = useState<TabId>('description');
  const refs = useRef<Record<TabId, HTMLButtonElement | null>>({ description: null, specs: null, usage: null, reviews: null });

  const labels: Record<TabId, string> = {
    description: t('tabs.description'),
    specs: t('tabs.specs'),
    usage: t('tabs.usage'),
    reviews: t('tabs.reviews', { count: product.reviewCount })
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const index = tabIds.indexOf(active);
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = (index + 1) % tabIds.length;
    if (e.key === 'ArrowLeft') next = (index - 1 + tabIds.length) % tabIds.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = tabIds.length - 1;
    if (next !== null) {
      e.preventDefault();
      setActive(tabIds[next]);
      refs.current[tabIds[next]]?.focus();
    }
  };

  return (
    <section className="mt-16">
      <div
        role="tablist"
        aria-label={t('tabs.label')}
        onKeyDown={onKeyDown}
        className="-mx-4 flex gap-1 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0">
        
        {tabIds.map((id) =>
        <button
          key={id}
          ref={(el) => {
            refs.current[id] = el;
          }}
          type="button"
          role="tab"
          id={`tab-${id}`}
          aria-selected={active === id}
          aria-controls={`panel-${id}`}
          tabIndex={active === id ? 0 : -1}
          onClick={() => setActive(id)}
          className={cn(
            '-mb-px whitespace-nowrap rounded-t-lg border-b-2 px-4 py-3 text-sm font-semibold transition-colors duration-150',
            focusRing,
            active === id ? 'border-brand-600 text-ink' : 'border-transparent text-ink-muted hover:text-ink'
          )}>
          
            {labels[id]}
          </button>
        )}
      </div>

      <div role="tabpanel" id={`panel-${active}`} aria-labelledby={`tab-${active}`} tabIndex={0} className={cn('rounded-lg py-8', focusRing)}>
        {active === 'description' && <p className="max-w-3xl leading-relaxed text-ink-soft">{product.description}</p>}

        {active === 'specs' &&
        <dl className="max-w-2xl divide-y divide-line border-y border-line">
            {product.specs.map((s) =>
          <div key={s.label} className="grid grid-cols-[1fr_1.4fr] gap-4 py-3 text-sm">
                <dt className="text-ink-muted">{s.label}</dt>
                <dd className="font-medium text-ink">{s.value}</dd>
              </div>
          )}
          </dl>
        }

        {active === 'usage' &&
        <div className="grid max-w-4xl gap-8 md:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold text-ink">{t('product.howToUse')}</h3>
              <p className="mt-2 leading-relaxed text-ink-soft">{product.usage}</p>
            </div>
            <div className="rounded-2xl bg-warning-50 p-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-warning-700">
                <TriangleAlertIcon className="h-4 w-4" aria-hidden="true" />
                {t('product.warnings')}
              </h3>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-ink">
                {product.warnings.map((w) =>
              <li key={w}>{w}</li>
              )}
              </ul>
            </div>
          </div>
        }

        {active === 'reviews' &&
        <div className="grid gap-8 md:grid-cols-[220px_1fr]">
            <div>
              <p className="text-5xl font-bold tracking-tight text-ink">{product.rating.toFixed(1)}</p>
              <div className="mt-2">
                <RatingStars rating={product.rating} size="md" />
              </div>
              <p className="mt-2 text-sm text-ink-muted">{t('product.reviews', { count: product.reviewCount })}</p>
            </div>
            <ul className="divide-y divide-line">
              {product.reviews.map((r) =>
            <li key={r.author} className="py-5 first:pt-0">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm font-semibold text-ink">{r.author}</p>
                    <time dateTime={r.date} className="text-xs text-ink-muted">
                      {formatShortDate(r.date, lang)}
                    </time>
                  </div>
                  <div className="mt-1">
                    <RatingStars rating={r.rating} />
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{r.text}</p>
                </li>
            )}
            </ul>
          </div>
        }
      </div>
    </section>);

}