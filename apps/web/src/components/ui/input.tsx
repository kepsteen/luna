import * as React from 'react';

import { cn } from '@/lib/utils';

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<'input'>>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-11 w-full rounded-xl border-2 border-[var(--paws-border)] bg-white px-4 py-2 text-base text-[var(--paws-text-primary)] shadow-[var(--paws-shadow-sm)] transition-all duration-200 placeholder:text-[var(--paws-text-secondary)]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--paws-purple)] focus-visible:border-[var(--paws-purple)] disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';

export { Input };
