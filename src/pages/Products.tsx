import { useCallback, useState } from 'react';
import { SearchIcon, SearchXIcon, SlidersHorizontalIcon, XIcon } from 'lucide-react';
import { FilterDrawer } from '../components/products/FilterDrawer';
import { FilterPanel } from '../components/products/FilterPanel';
import { ProductCard } from '../components/products/ProductCard';
import { EmptyState } from '../components/ui/EmptyState';
import { Pagination } from '../components/ui/Pagination';
import { ProductCardSkeleton } from '../components/ui/Skeleton';
import { useLanguage } from '../contexts/LanguageContext';
import { PAGE_SIZE, useProductFilters } from '../hooks/useProductFilters';
import type { SortKey } from '../hooks/useProductFilters';
import { useSimulatedLoading } from '../hooks/useSimulatedLoading';
import { btn, cn, container, focusRing, inputBase } from '../utils/styles';

const sortOptions: {value: SortKey;key: 'sort.popular' | 'sort.priceAsc' | 'sort.priceDesc' | 'sort.newest';}[] = [
{ value: 'popular', key: 'sort.popular' },
{ value: 'priceAsc', key: 'sort.priceAsc' },
{ value: 'priceDesc', key: 'sort.priceDesc' },
{ value: 'newest', key: 'sort.newest' }];


export function Products() {
  const { t } = useLanguage();
  const controller = useProductFilters();
  const { filters, update, results, pageItems, page, setPage, totalPages, activeCount, reset } = controller;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const loading = useSimulatedLoading(page, 450);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const changePage = (p: number) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resultLabel =
  results.length === 1 ? t('products.results.one') : t('products.results.other', { count: results.length });

  return (
    <div className="bg-white">
      <section className="border-b border-line bg-canvas">
        <div className={cn(container, 'py-10 md:py-14')}>
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-[2.75rem] sm:leading-tight">
            {t('products.title')}
          </h1>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">{t('products.subtitle')}</p>
          <div className="relative mt-8 max-w-2xl">
            <label htmlFor="product-search" className="sr-only">
              {t('products.searchLabel')}
            </label>
            <SearchIcon
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-muted"
              aria-hidden="true" />
            
            <input
              id="product-search"
              type="search"
              value={filters.query}
              onChange={(e) => update({ query: e.target.value })}
              placeholder={t('products.searchPlaceholder')}
              className={cn(inputBase, 'h-14 rounded-full pl-12 pr-12 text-base shadow-soft')} />
            
            {filters.query &&
            <button
              type="button"
              onClick={() => update({ query: '' })}
              aria-label={t('products.clearSearch')}
              className={cn(
                'absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-ink-muted hover:bg-canvas hover:text-ink',
                focusRing
              )}>
              
                <XIcon className="h-4 w-4" aria-hidden="true" />
              </button>
            }
          </div>
        </div>
      </section>

      <div className={cn(container, 'py-8 lg:py-10')}>
        <div className="lg:grid lg:grid-cols-[250px_1fr] lg:gap-10">
          <aside aria-label={t('filters.title')} className="hidden lg:block">
            <div className="sticky top-24">
              <FilterPanel controller={controller} idPrefix="side" />
            </div>
          </aside>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-ink-soft" aria-live="polite">
                <span className="font-semibold text-ink">{resultLabel}</span>
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className={cn(btn('secondary', 'sm'), 'lg:hidden')}
                  aria-haspopup="dialog">
                  
                  <SlidersHorizontalIcon className="h-4 w-4" aria-hidden="true" />
                  {t('filters.title')}
                  {activeCount > 0 &&
                  <span className="grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-brand-600 px-1 text-[11px] text-white">
                      {activeCount}
                    </span>
                  }
                </button>
                <label htmlFor="sort" className="sr-only sm:not-sr-only sm:text-sm sm:text-ink-soft">
                  {t('sort.label')}
                </label>
                <select
                  id="sort"
                  value={filters.sort}
                  onChange={(e) => update({ sort: e.target.value as SortKey })}
                  className={cn(inputBase, 'h-9 w-auto rounded-full py-0 pl-4 pr-9')}>
                  
                  {sortOptions.map((o) =>
                  <option key={o.value} value={o.value}>
                      {t(o.key)}
                    </option>
                  )}
                </select>
              </div>
            </div>

            <div className="mt-6">
              {loading ?
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label={t('common.loading')}>
                  {Array.from({ length: Math.min(PAGE_SIZE, Math.max(results.length, 3)) }).map((_, i) =>
                <ProductCardSkeleton key={i} />
                )}
                </div> :
              results.length === 0 ?
              <EmptyState
                icon={SearchXIcon}
                title={t('products.emptyTitle')}
                description={t('products.emptyText')}
                action={
                <button
                  type="button"
                  onClick={() => {
                    reset();
                    update({ query: '' });
                  }}
                  className={btn('primary', 'md')}>
                  
                      {t('filters.clearAll')}
                    </button>
                } /> :


              <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {pageItems.map((product) =>
                <li key={product.id} className="flex [&>article]:flex-1">
                      <ProductCard product={product} />
                    </li>
                )}
                </ul>
              }
            </div>

            {!loading && <Pagination page={page} totalPages={totalPages} onChange={changePage} />}
          </div>
        </div>
      </div>

      <FilterDrawer open={drawerOpen} onClose={closeDrawer} onReset={reset} resultCount={results.length}>
        <FilterPanel controller={controller} idPrefix="drawer" showHeader={false} />
      </FilterDrawer>
    </div>);

}