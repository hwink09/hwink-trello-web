import Link from 'next/link';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';

export function AuthLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {children}
    </Link>
  );
}

export function FormMessage({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
      {children}
    </p>
  );
}

export function AuthSubmit({ children, pending }: { children: ReactNode; pending: boolean }) {
  return (
    <Button type="submit" size="lg" className="h-11 w-full md:h-9" disabled={pending}>
      {children}
    </Button>
  );
}

export function authRequestMessage(error?: { status: number }) {
  return error?.status === 429
    ? 'Too many attempts. Wait a minute and try again.'
    : 'Something went wrong. Please try again.';
}
