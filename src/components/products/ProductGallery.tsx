import { useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import type { Product } from '../../types/clinic';
import { cn, focusRing } from '../../utils/styles';
import { ProductVisual } from './ProductVisual';

export function ProductGallery({ product }: {product: Product;}) {
  const { t } = useLanguage();
  const [active, setActive] = useState(0);
  const viewCount = Math.max(product.images?.length ?? 0, 3);
  const views = Array.from({ length: viewCount }, (_, index) => index);

  return (
    <div>
      <ProductVisual
        product={product}
        view={active}
        label={t('product.imageAlt', { name: product.name, n: active + 1 })}
        className="aspect-square w-full rounded-3xl" />
      
      <div
        className="mt-4 grid gap-3"
        style={{ gridTemplateColumns: `repeat(${Math.min(viewCount, 4)}, minmax(0, 1fr))` }}
        role="group"
        aria-label={t('product.gallery')}>
        {views.map((v) =>
        <button
          key={v}
          type="button"
          onClick={() => setActive(v)}
          aria-pressed={active === v}
          aria-label={t('product.viewImage', { n: v + 1 })}
          className={cn(
            'overflow-hidden rounded-2xl border-2 transition-colors duration-150',
            focusRing,
            active === v ? 'border-brand-600' : 'border-transparent hover:border-line'
          )}>
          
            <ProductVisual product={product} view={v} className="aspect-square" />
          </button>
        )}
      </div>
    </div>);

}
