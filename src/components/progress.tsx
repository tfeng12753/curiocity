// Adapted from shadcn/ui (New York), MIT. Uses the game’s CSS tokens.
import { gsap } from 'gsap';

import * as React from 'react';
import { cn } from './utils';
import * as ProgressPrimitive from '@radix-ui/react-progress';

function Progress({ className, value, ...props }: React.ComponentProps<typeof ProgressPrimitive.Root>) {
  const indicator = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    const node = indicator.current!;
    const tween = gsap.to(node, {
      x: 0,
      xPercent: (value ?? 0) - 100,
      ease: 'power3.out',
      duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.55,
    });
    return () => {
      tween.kill();
    };
  }, [value]);
  return (
    <ProgressPrimitive.Root data-slot="progress" value={value} className={cn('meter', className)} {...props}>
      <ProgressPrimitive.Indicator data-slot="progress-indicator" className="meter-fill" ref={indicator} />
    </ProgressPrimitive.Root>
  );
}

export { Progress };
