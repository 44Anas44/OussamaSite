import { Link } from 'react-router-dom';
import { ArrowRightIcon } from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { btn, container } from '../../utils/styles';
import { LocationSummaryCard } from '../locations/LocationSummaryCard';
import { Reveal } from '../ui/Reveal';
import { SectionHeader } from '../ui/SectionHeader';

export function LocationsSection() {
  const { t } = useLanguage();
  const { content } = useSiteContent();
  const { locations } = content;
  return (
    <section className="bg-paper py-20 md:py-28" aria-labelledby="locations-title">
      <div className={container}>
        <SectionHeader
          id="locations-title"
          title={t('locations.sectionTitle')}
          subtitle={t('locations.sectionSubtitle')}
          action={
          <Link to="/locations" className={btn('secondary', 'md')}>
              {t('locations.viewDetails')}
              <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
          } />
        
        <Reveal as="ul" stagger className="mt-12 grid gap-5 md:grid-cols-3">
          {locations.map((loc) =>
          <li key={loc.id}>
              <LocationSummaryCard location={loc} />
            </li>
          )}
        </Reveal>
      </div>
    </section>);

}