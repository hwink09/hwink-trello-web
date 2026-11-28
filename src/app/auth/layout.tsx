import { PanelsTopLeft } from 'lucide-react';
import type { Metadata } from 'next';

import { ThemeToggle } from '@/components/theme-toggle';
import { Toaster } from '@/components/ui/sonner';

export const metadata: Metadata = {
  referrer: 'no-referrer',
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: LayoutProps<'/auth'>) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-16 items-center justify-between border-b bg-card px-4 sm:px-8">
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <PanelsTopLeft className="size-4" aria-hidden="true" />
          </span>
          <span className="text-base font-semibold tracking-tight">Hwink</span>
        </div>
        <ThemeToggle />
      </header>
      <main className="grid flex-1 place-items-center px-4 py-8 sm:py-12">{children}</main>
      <Toaster />
    </div>
  );
}
