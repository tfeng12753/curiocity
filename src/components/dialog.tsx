// Adapted from shadcn/ui (New York), MIT. Uses the game’s CSS tokens.
'use client';

import * as React from 'react';
import { cn } from './utils';
import { XIcon } from 'lucide-react';
import * as DialogPrimitive from '@radix-ui/react-dialog';

import { Button } from './button';

function Dialog({ ...props }: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />;
}

function DialogTrigger({ ...props }: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogPortal({ ...props }: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
}

function DialogClose({ ...props }: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

function DialogContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content>) {
  return (
    <DialogPortal>
      <DialogPrimitive.Overlay className="play-overlay" />
      <DialogPrimitive.Content className={cn('play-dialog', className)} {...props}>
        {children}
        <DialogClose asChild>
          <Button variant="ghost" size="icon" className="play-close" aria-label="Close">
            <XIcon size={19} />
          </Button>
        </DialogClose>
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}
const DialogTitle = DialogPrimitive.Title;
const DialogDescription = DialogPrimitive.Description;
export { Dialog, DialogTrigger, DialogClose, DialogContent, DialogTitle, DialogDescription };
