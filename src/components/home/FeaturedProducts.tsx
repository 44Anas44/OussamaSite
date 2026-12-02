import { Link } from 'react-router-dom';
import { ArrowRightIcon } from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { btn, container } from '../../utils/styles';
import type { Product } from '../../types/clinic';
import { ProductCard } from '../products/ProductCard';
import { Reveal } from '../ui/Reveal';
import { SectionHeader } from '../ui/SectionHeader';

export function FeaturedProducts() {
  const { t } = useLanguage();
  const { content } = useSiteContent();
  const featured = content.featuredProductIds
    .map((id) => content.products.find((product) => product.id === id))
    .filter((product): product is Product => Boolean(product));

  return (
    <section className="bg-canvas py-20 md:py-28" aria-labelledby="featured-title">
      <div className={container}>
        <SectionHeader
          id="featured-title"
          title={t('featured.title')}
          subtitle={t('featured.subtitle')}
          action={
          <Link to="/products" className={btn('secondary', 'md')}>
              {t('featured.viewAll')}
              <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
          } />
        
        <Reveal as="ul" stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) =>
          <li key={product.id} className="flex">
              <div className="flex w-full flex-col [&>article]:flex-1">
                <ProductCard product={product} />
              </div>
            </li>
          )}
        </Reveal>
      </div>
    </section>);

}