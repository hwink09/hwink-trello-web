'use client';

import { Menu } from 'lucide-react';
import { useRef, useState, type MouseEvent, type ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

export function MobileNavigation({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const destination = useRef<HTMLElement | null>(null);

  function handleNavigation(event: MouseEvent<HTMLDivElement>) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !(event.target instanceof Element)
    ) {
      return;
    }

    const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
    if (link) {
      destination.current = document.getElementById(link.hash.slice(1));
      setOpen(false);
    }
  }

  function restoreFocus(event: Event) {
    const target = destination.current;
    destination.current = null;
    if (target) {
      event.preventDefault();
      target.focus({ preventScroll: true });
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          className="size-11"
          aria-label="Open navigation"
        >
          <Menu aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="bg-sidebar text-sidebar-foreground"
        onCloseAutoFocus={restoreFocus}
      >
        <SheetHeader>
          <SheetTitle>Workspace navigation</SheetTitle>
          <SheetDescription>Jump to a section of the overview.</SheetDescription>
        </SheetHeader>
        <div className="overflow-y-auto px-3 pb-3" onClick={handleNavigation}>
          {children}
        </div>
      </SheetContent>
    </Sheet>
  );
}
