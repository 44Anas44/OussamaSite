import { BandageIcon, BriefcaseMedicalIcon, DropletIcon, DropletsIcon, FootprintsIcon, GaugeIcon, HandIcon, HeartPulseIcon, PillIcon, SunIcon, ThermometerIcon,BoxIcon, type LucideIcon } from "lucide-react";
import { Product, ProductIconKey } from "../../types/clinic";
import { cn } from "../../utils/styles";
const icons: Record<ProductIconKey, LucideIcon> = {
  thermometer: ThermometerIcon,
  gauge: GaugeIcon,
  heartPulse: HeartPulseIcon,
  pill: PillIcon,
  sun: SunIcon,
  droplet: DropletIcon,
  briefcase: BriefcaseMedicalIcon,
  bandage: BandageIcon,
  footprints: FootprintsIcon,
  hand: HandIcon,
  droplets: DropletsIcon
};
const tints: Record<string, {
  bg: string;
  fg: string;
}> = {
  devices: {
    bg: 'bg-tint-sky',
    fg: 'text-tint-sky-ink'
  },
  supplements: {
    bg: 'bg-tint-sand',
    fg: 'text-tint-sand-ink'
  },
  skincare: {
    bg: 'bg-tint-rose',
    fg: 'text-tint-rose-ink'
  },
  firstaid: {
    bg: 'bg-tint-coral',
    fg: 'text-tint-coral-ink'
  },
  mobility: {
    bg: 'bg-tint-lilac',
    fg: 'text-tint-lilac-ink'
  },
  hygiene: {
    bg: 'bg-tint-mint',
    fg: 'text-tint-mint-ink'
  }
};
const fallbackTint = { bg: 'bg-canvas', fg: 'text-ink-soft' };
interface ProductVisualProps {
  product: Product;
  view?: number;
  className?: string;
  label?: string;
}

/** Product image with a generated placeholder fallback when no photo is configured. */
export function ProductVisual({
  product,
  view = 0,
  className,
  label
}: ProductVisualProps) {
  const Icon = icons[product.icon] ?? BoxIcon;
  const tint = tints[product.category] ?? fallbackTint;
  const image = product.images?.[view];
  return <div role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={cn('relative overflow-hidden', tint.bg, className)}>
      {image ? (
        <img
          src={image}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <>
          {view === 0 && <div className="absolute inset-0 grid place-items-center">
              <Icon className={cn('h-[38%] w-[38%]', tint.fg)} strokeWidth={1.4} />
            </div>}
          {view === 1 && <div className="absolute inset-0 grid place-items-center">
              <div className="grid h-[58%] w-[46%] -rotate-6 place-items-center rounded-[18%] bg-white/80 shadow-soft">
                <Icon className={cn('h-[52%] w-[52%]', tint.fg)} strokeWidth={1.4} />
              </div>
            </div>}
          {view === 2 && <Icon className={cn('absolute -bottom-[12%] -right-[8%] h-[85%] w-[85%] opacity-90', tint.fg)} strokeWidth={1.1} />}
        </>
      )}
    </div>;
}
