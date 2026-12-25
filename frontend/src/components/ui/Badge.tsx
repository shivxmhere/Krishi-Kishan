import React from 'react';
import { cn } from '@/utils/cn';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: 'success' | 'warning' | 'neutral' | 'danger';
}

export function Badge({ tone = 'neutral', className, children, ...props }: BadgeProps) {
  const tones: Record<NonNullable<BadgeProps['tone']>, string> = {
    success: 'bg-agri-100 text-forest-900 border-agri-500/30',
    warning: 'bg-amber-50 text-amber-800 border-amber-300/60',
    neutral: 'bg-surface-muted text-ink-secondary border-border-subtle',
    danger: 'bg-red-50 text-red-700 border-red-200',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        tones[tone],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
