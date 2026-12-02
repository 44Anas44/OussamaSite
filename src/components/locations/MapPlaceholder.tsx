import { MapPinIcon } from 'lucide-react';
import { cn } from '../../utils/styles';

interface MapPlaceholderProps {
  label: string;
  variant?: number;
  className?: string;
}

/** Static map stand-in — replace with Leaflet or an embedded map when going live. */
export function MapPlaceholder({ label, variant = 0, className }: MapPlaceholderProps) {
  const rotate = [0, 18, -14][variant % 3];
  return (
    <div role="img" aria-label={label} className={cn('relative overflow-hidden bg-canvas', className)}>
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true">
        
        <g transform={`rotate(${rotate} 200 150)`}>
          <rect x="-60" y="40" width="140" height="90" rx="8" fill="#cdeee3" />
          <rect x="250" y="180" width="160" height="110" rx="8" fill="#cdeee3" />
          <path d="M-80 230 C 60 200, 160 280, 480 220" stroke="#d9e9f8" strokeWidth="34" fill="none" />
          <g stroke="#ffffff" strokeWidth="14" strokeLinecap="round">
            <line x1="-50" y1="150" x2="460" y2="150" />
            <line x1="200" y1="-50" x2="200" y2="360" />
          </g>
          <g stroke="#ffffff" strokeWidth="7" strokeLinecap="round">
            <line x1="-50" y1="80" x2="460" y2="80" />
            <line x1="-50" y1="200" x2="460" y2="200" />
            <line x1="100" y1="-50" x2="100" y2="360" />
            <line x1="310" y1="-50" x2="310" y2="360" />
          </g>
        </g>
      </svg>
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-brand-600 text-white shadow-lift">
          <MapPinIcon className="h-6 w-6" aria-hidden="true" />
        </span>
      </div>
    </div>);

}