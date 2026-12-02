import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { btn, cn, container } from '../utils/styles';

export function NotFound() {
  const { t } = useLanguage();
  return (
    <div className={cn(container, 'flex min-h-[60vh] flex-col items-center justify-center py-20 text-center')}>
      <p className="text-7xl font-bold tracking-tight text-brand-600 sm:text-8xl">404</p>
      <h1 className="mt-6 text-2xl font-bold tracking-tight text-ink sm:text-3xl">{t('notFound.title')}</h1>
      <p className="mt-3 max-w-md text-ink-soft">{t('notFound.text')}</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link to="/" className={btn('primary', 'md')}>
          {t('notFound.home')}
        </Link>
        <Link to="/book" className={btn('secondary', 'md')}>
          {t('cta.book')}
        </Link>
      </div>
    </div>);

}