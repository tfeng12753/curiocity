// Adapted from shadcn/ui (New York), MIT. Uses the game’s CSS tokens.
import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from './utils';
import * as Slot from '@radix-ui/react-slot';

const buttonVariants = cva('btn', {
  variants: {
    variant: {
      default: '',
      secondary: 'btn--sun',
      ghost: 'btn--ghost',
      outline: 'btn--ghost',
      success: 'btn--mint',
    },
    size: { default: '', sm: 'btn--sm', lg: 'btn--lg', icon: 'btn--round' },
  },
  defaultVariants: { variant: 'default', size: 'default' },
});

function Button({
  className,
  variant = 'default',
  size = 'default',
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : 'button';

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
