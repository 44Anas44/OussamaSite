import React from 'react';
import { AnimatedHeading } from './AnimatedHeading';

interface SectionHeaderProps {
  id?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export function SectionHeader({ id, title, subtitle, action }: SectionHeaderProps) {
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <AnimatedHeading
          as="h2"
          id={id}
          text={title}
          className="text-4xl leading-[1.02] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]" />
        
        {subtitle && <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-lg">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>);

}