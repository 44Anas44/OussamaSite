import { LinkIcon } from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import { cn, focusRing } from '../../utils/styles';

const svgProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  className: 'h-[18px] w-[18px]',
  'aria-hidden': true
};

function SocialGlyph({ label }: { label: string }) {
  switch (label.trim().toLowerCase()) {
    case 'facebook':
      return (
        <svg {...svgProps}>
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg {...svgProps}>
          <rect x="2" y="2" width="20" height="20" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <path d="M17.5 6.5h.01" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg {...svgProps}>
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect x="2" y="9" width="4" height="12" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );
    case 'x':
    case 'twitter':
      return (
        <svg {...svgProps}>
          <path d="M4 4l16 16M20 4L4 20" />
        </svg>
      );
    case 'youtube':
      return (
        <svg {...svgProps}>
          <rect x="2" y="5" width="20" height="14" rx="4" />
          <path d="M10 9l6 3-6 3z" fill="currentColor" stroke="none" />
        </svg>
      );
    default:
      return <LinkIcon className="h-[18px] w-[18px]" aria-hidden="true" />;
  }
}

export function SocialIcons() {
  const { content } = useSiteContent();
  const socials = content.clinic.social;

  if (socials.length === 0) return null;

  return (
    <ul className="flex flex-wrap items-center gap-2">
      {socials.map((social) => (
        <li key={social.id}>
          <a
            href={social.href}
            target="_blank"
            rel="noreferrer"
            aria-label={social.label}
            className={cn(
              'grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white/80 transition-colors duration-150 hover:border-white/40 hover:text-white',
              focusRing,
              'focus-visible:ring-offset-ink'
            )}>
            <SocialGlyph label={social.label} />
          </a>
        </li>
      ))}
    </ul>
  );
}
