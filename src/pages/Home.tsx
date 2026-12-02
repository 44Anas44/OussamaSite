import { CareJourney } from '../components/home/CareJourney';
import { FaqSection } from '../components/home/FaqSection';
import { FeaturedProducts } from '../components/home/FeaturedProducts';
import { FinalCta } from '../components/home/FinalCta';
import { Hero } from '../components/home/Hero';
import { LocationsSection } from '../components/home/LocationsSection';
import { Manifesto } from '../components/home/Manifesto';
import { ServiceMarquee } from '../components/home/ServiceMarquee';
import { ServicesPreview } from '../components/home/ServicesPreview';

export function Home() {
  return (
    <>
      <Hero />
      <ServiceMarquee />
      <Manifesto />
      <ServicesPreview />
      <FeaturedProducts />
      <LocationsSection />
      <CareJourney />
      <FaqSection />
      <FinalCta />
    </>);

}