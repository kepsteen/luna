import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 active:scale-[0.97]',
  {
    variants: {
      variant: {
        // Gradient pill button — primary CTA
        default:
          'bg-gradient-to-r from-[var(--paws-purple)] to-[var(--paws-orange)] text-white shadow-[var(--paws-shadow-button)] hover:shadow-[var(--paws-shadow-lg)] hover:-translate-y-0.5',
        // White outline with purple border
        secondary:
          'border-2 border-[var(--paws-purple)] bg-white text-[var(--paws-purple)] hover:bg-[#F5F3FF]',
        // Danger — soft pink outline
        danger:
          'border-2 border-[var(--paws-pink)] bg-white text-[#E11D48] hover:bg-[#FFF1F2]',
        // Ghost — subtle hover
        ghost:
          'text-[var(--paws-text-secondary)] hover:bg-[var(--paws-purple-light)]/30 hover:text-[var(--paws-text-primary)]',
        // Link style
        link: 'text-[var(--paws-purple)] underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-12 px-6 text-base rounded-full',
        sm: 'h-10 px-4 text-sm rounded-full',
        lg: 'h-14 px-8 text-lg rounded-full',
        icon: 'h-10 w-10 rounded-full',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
