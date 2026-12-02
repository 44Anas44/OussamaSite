import { Link } from 'react-router-dom';
import { MailIcon, MapPinIcon, PhoneIcon, SettingsIcon } from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import { useLanguage } from '../../contexts/LanguageContext';
import type { TranslationKey } from '../../data/translations';
import { cn, container, focusRing } from '../../utils/styles';
import { Logo } from './Logo';
import { SocialIcons } from './SocialIcons';

const linkGroups: {title: TranslationKey;links: {to: string;key: TranslationKey;}[];}[] = [
{
  title: 'footer.clinic',
  links: [
  { to: '/services', key: 'nav.services' },
  { to: '/locations', key: 'nav.locations' },
  { to: '/book', key: 'nav.book' }]

},
{
  title: 'footer.shop',
  links: [
  { to: '/products', key: 'nav.products' },
  { to: '/cart', key: 'nav.cart' }]

}];


const footerLink =
'rounded text-sm text-white/70 transition-colors duration-150 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300';

export function Footer() {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { clinic, locations } = content;
  const copy = content.homeCopy[lang === 'fr' ? 'fr' : 'en'];
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink text-white">
      <div className={cn(container, 'py-14 lg:py-16')}>
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr_2fr]">
          <div>
            <Logo inverted />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">{copy.footerTagline}</p>
            <a href={`mailto:${clinic.email}`} className={cn(footerLink, 'mt-5 inline-flex items-center gap-2')}>
              <MailIcon className="h-4 w-4" aria-hidden="true" />
              {clinic.email}
            </a>
            <div className="mt-6">
              <p className="mb-3 text-sm font-semibold">{t('footer.follow')}</p>
              <SocialIcons />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8">
            {linkGroups.map((group) =>
            <nav key={group.title} aria-label={t(group.title)}>
                <h2 className="text-sm font-semibold">{t(group.title)}</h2>
                <ul className="mt-4 space-y-3">
                  {group.links.map((link) =>
                <li key={link.to}>
                      <Link to={link.to} className={footerLink}>
                        {t(link.key)}
                      </Link>
                    </li>
                )}
                </ul>
              </nav>
            )}
          </div>

          <div>
            <h2 className="text-sm font-semibold">{t('footer.locations')}</h2>
            <ul className="mt-4 grid gap-6 sm:grid-cols-3">
              {locations.map((loc) =>
              <li key={loc.id} className="text-sm">
                  <p className="font-medium text-white">{loc.name}</p>
                  <p className="mt-2 flex gap-2 text-white/70">
                    <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {loc.address}
                      <br />
                      {loc.city}
                    </span>
                  </p>
                  <a href={`tel:${loc.phone.replace(/\s/g, '')}`} className={cn(footerLink, 'mt-2 inline-flex items-center gap-2')}>
                    <PhoneIcon className="h-4 w-4" aria-hidden="true" />
                    {loc.phone}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>{t('footer.rights', { year })}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <p>{t('footer.emergency')}</p>
            <Link
              to="/admin"
              className={cn(
                'inline-flex items-center gap-1.5 rounded px-2 py-1 text-white/60 transition-colors hover:text-white',
                focusRing
              )}>
              <SettingsIcon className="h-3.5 w-3.5" aria-hidden="true" />
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>);

}