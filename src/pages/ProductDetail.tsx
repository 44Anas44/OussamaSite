import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRightIcon, PackageSearchIcon, ShoppingBagIcon } from 'lucide-react';
import { ProductCard } from '../components/products/ProductCard';
import { ProductGallery } from '../components/products/ProductGallery';
import { ProductTabs } from '../components/products/ProductTabs';
import { ReservePanel } from '../components/products/ReservePanel';
import { EmptyState } from '../components/ui/EmptyState';
import { QuantitySelector } from '../components/ui/QuantitySelector';
import { RatingStars } from '../components/ui/RatingStars';
import { ProductDetailSkeleton } from '../components/ui/Skeleton';
import { StockBadge } from '../components/ui/StockBadge';
import { useSiteContent } from '../contexts/SiteContentContext';
import { useLanguage } from '../contexts/LanguageContext';
import { getCategoryLabel } from '../data/siteContent';
import { useAddToCart } from '../hooks/useAddToCart';
import { useSimulatedLoading } from '../hooks/useSimulatedLoading';
import { formatPrice } from '../utils/format';
import { getProductById, getRelatedProducts } from '../utils/products';
import { stockLevel, totalStock } from '../utils/stock';
import { btn, cn, container, focusRing } from '../utils/styles';

export function ProductDetail() {
  const { id } = useParams();
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { locations, productCategories } = content;
  const product = getProductById(id);
  const loading = useSimulatedLoading(id, 450);
  const addToCart = useAddToCart();
  const [qty, setQty] = useState(1);

  useEffect(() => setQty(1), [id]);

  if (!product) {
    return (
      <div className={cn(container, 'py-16')}>
        <EmptyState
          icon={PackageSearchIcon}
          title={t('product.notFoundTitle')}
          description={t('product.notFoundText')}
          action={
          <Link to="/products" className={btn('primary', 'md')}>
              {t('product.backToCatalogue')}
            </Link>
          } />
        
      </div>);

  }

  const available = totalStock(product);
  const categoryLabel = getCategoryLabel(productCategories, product.category, lang);
  const related = getRelatedProducts(product);
  const crumbLink = cn('rounded hover:text-ink', focusRing);

  return (
    <div className="bg-white">
      <div className={cn(container, 'py-6 md:py-10')}>
        <nav aria-label={t('breadcrumb.label')}>
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink-muted">
            <li>
              <Link to="/" className={crumbLink}>
                {t('nav.home')}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRightIcon className="h-3.5 w-3.5" />
            </li>
            <li>
              <Link to="/products" className={crumbLink}>
                {t('nav.products')}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRightIcon className="h-3.5 w-3.5" />
            </li>
            <li>{categoryLabel}</li>
            <li aria-hidden="true">
              <ChevronRightIcon className="h-3.5 w-3.5" />
            </li>
            <li aria-current="page" className="font-medium text-ink">
              {product.name}
            </li>
          </ol>
        </nav>

        <div className="mt-6 md:mt-8">
          {loading ?
          <ProductDetailSkeleton /> :

          <>
              <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
                <ProductGallery product={product} />

                <div>
                  <span className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                    {categoryLabel}
                  </span>
                  <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink sm:text-4xl">{product.name}</h1>
                  <div className="mt-3 flex items-center gap-2 text-sm text-ink-soft">
                    <RatingStars rating={product.rating} size="md" />
                    <span className="font-semibold text-ink">{product.rating.toFixed(1)}</span>
                    <span>· {t('product.reviews', { count: product.reviewCount })}</span>
                  </div>
                  <p className="mt-5 text-3xl font-bold text-ink">{formatPrice(product.price, lang)}</p>
                  <p className="mt-4 leading-relaxed text-ink-soft">{product.short}</p>

                  <section className="mt-8" aria-labelledby="availability-title">
                    <h2 id="availability-title" className="text-sm font-semibold text-ink">
                      {t('product.availability')}
                    </h2>
                    <ul className="mt-3 divide-y divide-line rounded-2xl border border-line">
                      {locations.map((l) => {
                        const units = product.stock[l.id] ?? 0;
                      return (
                        <li key={l.id} className="flex items-center justify-between gap-4 px-4 py-3">
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-ink">{l.name}</p>
                              <p className="truncate text-xs text-ink-muted">{l.address}</p>
                            </div>
                            <div className="flex shrink-0 items-center gap-3">
                              {units > 0 &&
                            <span className="hidden text-xs tabular-nums text-ink-muted sm:inline">
                                  {t('product.unitsAvailable', { count: units })}
                                </span>
                            }
                              <StockBadge level={stockLevel(units)} />
                            </div>
                          </li>);

                    })}
                    </ul>
                  </section>

                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <QuantitySelector value={qty} onChange={setQty} max={Math.max(1, Math.min(10, available))} />
                    <button
                    type="button"
                    onClick={() => addToCart(product, qty)}
                    disabled={available === 0}
                    className={cn(btn('primary', 'lg'), 'flex-1')}>
                    
                      <ShoppingBagIcon className="h-5 w-5" aria-hidden="true" />
                      {available === 0 ? t('stock.out') : t('cta.addToCart')}
                    </button>
                  </div>

                  {available > 0 &&
                <div className="mt-4">
                      <ReservePanel key={product.id} product={product} qty={qty} />
                    </div>
                }
                </div>
              </div>

              <ProductTabs key={product.id} product={product} />
            </>
          }
        </div>

        <section className="mt-8 border-t border-line pt-12" aria-labelledby="related-title">
          <h2 id="related-title" className="text-2xl font-bold tracking-tight text-ink">
            {t('product.related')}
          </h2>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) =>
            <li key={p.id} className="flex [&>article]:flex-1">
                <ProductCard product={p} />
              </li>
            )}
          </ul>
        </section>
      </div>
    </div>);

}