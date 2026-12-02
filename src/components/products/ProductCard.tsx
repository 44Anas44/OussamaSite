import { Link } from 'react-router-dom';
import { ShoppingBagIcon } from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { getCategoryLabel } from '../../data/siteContent';
import { useAddToCart } from '../../hooks/useAddToCart';
import type { Product } from '../../types/clinic';
import { formatPrice } from '../../utils/format';
import { overallStockLevel } from '../../utils/stock';
import { btn, cn } from '../../utils/styles';
import { RatingStars } from '../ui/RatingStars';
import { StockBadge } from '../ui/StockBadge';
import { ProductVisual } from './ProductVisual';

export function ProductCard({ product }: {product: Product;}) {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const addToCart = useAddToCart();
  const level = overallStockLevel(product);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-shadow duration-200 ease-out hover:shadow-lift">
      <div className="relative">
        <ProductVisual product={product} className="aspect-[4/3]" />
        <StockBadge level={level} className="absolute left-3 top-3 bg-white/95" />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium text-ink-muted">{getCategoryLabel(content.productCategories, product.category, lang)}</p>
        <h3 className="mt-1.5 text-[15px] font-semibold leading-snug text-ink">
          <Link
            to={`/products/${product.id}`}
            className="rounded after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-brand-500">
            
            {product.name}
          </Link>
        </h3>
        <div className="mt-2 flex items-center gap-1.5 text-xs text-ink-muted">
          <RatingStars rating={product.rating} />
          <span>({product.reviewCount})</span>
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <p className="text-lg font-bold text-ink">{formatPrice(product.price, lang)}</p>
          <button
            type="button"
            onClick={() => addToCart(product)}
            disabled={level === 'out'}
            className={cn(btn('soft', 'sm'), 'relative z-10')}
            aria-label={`${t('cta.addToCart')} — ${product.name}`}>
            
            <ShoppingBagIcon className="h-4 w-4" aria-hidden="true" />
            {level === 'out' ? t('stock.out') : t('cta.add')}
          </button>
        </div>
      </div>
    </article>);

}