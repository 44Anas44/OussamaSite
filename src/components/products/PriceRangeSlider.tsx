
interface PriceRangeSliderProps {
  min: number;
  max: number;
  step?: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
  formatValue: (n: number) => string;
  labelMin: string;
  labelMax: string;
}

export function PriceRangeSlider({
  min,
  max,
  step = 1,
  value,
  onChange,
  formatValue,
  labelMin,
  labelMax
}: PriceRangeSliderProps) {
  const [lo, hi] = value;
  const pct = (v: number) => (v - min) / (max - min) * 100;
  const loOnTop = lo > max - (max - min) * 0.1;

  return (
    <div>
      <div className="relative h-6">
        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-line" />
        <div
          className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-brand-500"
          style={{ left: `${pct(lo)}%`, right: `${100 - pct(hi)}%` }} />
        
        <input
          type="range"
          className="dual-range"
          style={{ zIndex: loOnTop ? 4 : 3 }}
          min={min}
          max={max}
          step={step}
          value={lo}
          aria-label={labelMin}
          aria-valuetext={formatValue(lo)}
          onChange={(e) => onChange([Math.min(Number(e.target.value), hi - step), hi])} />
        
        <input
          type="range"
          className="dual-range"
          style={{ zIndex: loOnTop ? 3 : 4 }}
          min={min}
          max={max}
          step={step}
          value={hi}
          aria-label={labelMax}
          aria-valuetext={formatValue(hi)}
          onChange={(e) => onChange([lo, Math.max(Number(e.target.value), lo + step)])} />
        
      </div>
      <div className="mt-3 flex items-center justify-between text-sm font-medium tabular-nums text-ink">
        <span>{formatValue(lo)}</span>
        <span>{formatValue(hi)}</span>
      </div>
    </div>);

}