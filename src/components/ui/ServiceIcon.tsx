import { ActivityIcon, BabyIcon, FlaskConicalIcon, HeartPulseIcon, SparklesIcon, StethoscopeIcon, type LucideIcon } from "lucide-react";
import { ServiceIconKey } from "../../types/clinic";
const icons: Record<ServiceIconKey, LucideIcon> = {
  stethoscope: StethoscopeIcon,
  baby: BabyIcon,
  heart: HeartPulseIcon,
  sparkles: SparklesIcon,
  flask: FlaskConicalIcon,
  activity: ActivityIcon
};
export function ServiceIcon({
  icon,
  className



}: {icon: ServiceIconKey;className?: string;}) {
  const Icon = icons[icon];
  return <Icon className={className} aria-hidden="true" />;
}