import React from 'react';
import { cn } from '@/utils/cn';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  interactive?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ children, className, interactive = false, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'rounded-2xl border border-border-subtle bg-surface p-5 shadow-[0_1px_3px_rgba(20,83,45,0.05)] transition-all duration-200',
          interactive && 'hover:-translate-y-0.5 hover:border-agri-500/40 hover:shadow-[0_8px_24px_rgba(20,83,45,0.08)]',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';
