import { twMerge } from 'tailwind-merge';

export function cn(...classes: Array<string | false | null | undefined>): string {
  return twMerge(classes.filter(Boolean).join(' '));
}

export const focusRing =
'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2';

const buttonBase = `inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-[background-color,color,border-color,transform,box-shadow] duration-150 ease-out active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`;

const buttonVariants = {
  primary: 'bg-ink text-white shadow-sm hover:bg-brand-700',
  secondary: 'border border-ink/15 bg-white text-ink hover:border-brand-300 hover:bg-brand-50',
  soft: 'bg-brand-50 text-brand-700 hover:bg-brand-100',
  ghost: 'text-ink-soft hover:bg-canvas hover:text-ink',
  danger: 'border border-danger-600/30 bg-white text-danger-700 hover:bg-danger-50',
  // For dark (ink) surfaces
  signal: 'bg-signal text-pumpkin-900 hover:bg-white hover:text-ink focus-visible:ring-signal focus-visible:ring-offset-ink',
  outlineDark:
  'border border-white/30 text-white hover:bg-white/10 focus-visible:ring-white focus-visible:ring-offset-ink'
};

const buttonSizes = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-[15px]'
};

export function btn(variant: keyof typeof buttonVariants = 'primary', size: keyof typeof buttonSizes = 'md'): string {
  return `${buttonBase} ${buttonVariants[variant]} ${buttonSizes[size]}`;
}

export const inputBase =
'block w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted transition-colors duration-150 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/25';

export const inputErrorClass = 'border-danger-600 focus:border-danger-600 focus:ring-danger-600/20';

export const container = 'mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8';