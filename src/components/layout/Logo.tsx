import { PlusIcon } from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import { cn } from '../../utils/styles';

export function Logo({ inverted = false }: {inverted?: boolean;}) {
  const { content } = useSiteContent();
  const { wordmark, wordmarkAccent, logoImage } = content.clinic;

  if (logoImage) {
    return (
      <img
        src={logoImage}
        alt={content.clinic.name}
        className={cn('h-9 w-auto max-w-[200px] object-contain', inverted && 'brightness-0 invert')}
      />
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`grid h-9 w-9 place-items-center rounded-full ${inverted ? 'bg-signal text-pumpkin-900' : 'bg-ink text-signal'}`}>
        
        <PlusIcon className="h-5 w-5" strokeWidth={2.75} aria-hidden="true" />
      </span>
      <span className={`text-lg font-semibold leading-none tracking-[-0.03em] ${inverted ? 'text-white' : 'text-ink'}`}>
        {wordmark}
        <span className={inverted ? 'text-signal' : 'text-brand-600'}>{wordmarkAccent}</span>
      </span>
    </span>);
}
