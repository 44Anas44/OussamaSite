import { useSiteContent } from '../../contexts/SiteContentContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { getCategoryLabel } from '../../data/siteContent';
import type { ProductFiltersController } from '../../hooks/useProductFilters';
import { formatPrice } from '../../utils/format';
import { cn, focusRing } from '../../utils/styles';
import { Switch } from '../ui/Switch';
import { PriceRangeSlider } from './PriceRangeSlider';

interface FilterPanelProps {
  controller: ProductFiltersController;
  idPrefix: string;
  showHeader?: boolean;
}

const checkboxClass = 'h-4 w-4 shrink-0 rounded border-line accent-brand-600';
const optionRow = 'flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 -mx-2 transition-colors duration-150 hover:bg-canvas';

export function FilterPanel({ controller, idPrefix, showHeader = true }: FilterPanelProps) {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { locations, productCategories, products } = content;
  const { filters, toggleCategory, toggleLocation, update, reset, activeCount, priceBounds } = controller;

  return (
    <div className="space-y-8">
      {showHeader &&
      <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-ink">{t('filters.title')}</h2>
          {activeCount > 0 &&
        <button
          type="button"
          onClick={reset}
          className={cn('rounded text-sm font-medium text-brand-700 hover:underline', focusRing)}>
          
              {t('filters.clear')}
            </button>
        }
        </div>
      }

      <fieldset>
        <legend className="text-sm font-semibold text-ink">{t('filters.category')}</legend>
        <ul className="mt-3 space-y-0.5">
          {productCategories.map((c) => {
            const count = products.filter((p) => p.category === c.id).length;
            const id = `${idPrefix}-cat-${c.id}`;
            return (
              <li key={c.id}>
                <label htmlFor={id} className={optionRow}>
                  <input
                    id={id}
                    type="checkbox"
                    className={checkboxClass}
                    checked={filters.categories.includes(c.id)}
                    onChange={() => toggleCategory(c.id)} />
                  
                  <span className="flex-1 text-sm text-ink-soft">{getCategoryLabel(productCategories, c.id, lang)}</span>
                  <span className="text-xs tabular-nums text-ink-muted">{count}</span>
                </label>
              </li>);

          })}
        </ul>
      </fieldset>

      <fieldset>
        <legend className="mb-4 text-sm font-semibold text-ink">{t('filters.price')}</legend>
        <PriceRangeSlider
          min={priceBounds[0]}
          max={priceBounds[1]}
          value={filters.priceRange}
          onChange={(priceRange) => update({ priceRange })}
          formatValue={(n) => formatPrice(n, lang)}
          labelMin={t('filters.priceMin')}
          labelMax={t('filters.priceMax')} />
        
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold text-ink">{t('filters.location')}</legend>
        <ul className="mt-3 space-y-0.5">
          {locations.map((l) => {
            const id = `${idPrefix}-loc-${l.id}`;
            return (
              <li key={l.id}>
                <label htmlFor={id} className={optionRow}>
                  <input
                    id={id}
                    type="checkbox"
                    className={checkboxClass}
                    checked={filters.locations.includes(l.id)}
                    onChange={() => toggleLocation(l.id)} />
                  
                  <span className="flex-1 text-sm text-ink-soft">{l.name}</span>
                  <span className="text-xs text-ink-muted">{l.label.replace('Location ', '')}</span>
                </label>
              </li>);

          })}
        </ul>
      </fieldset>

      <Switch
        id={`${idPrefix}-instock`}
        checked={filters.inStockOnly}
        onChange={(inStockOnly) => update({ inStockOnly })}
        label={t('filters.inStock')} />
      
    </div>);

}