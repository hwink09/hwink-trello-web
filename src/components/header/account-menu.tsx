'use client';

import { LogOut } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { authClient } from '@/lib/auth/auth-client';

export function AccountMenu({
  name,
  email,
  needsRefresh,
}: {
  name: string;
  email: string;
  needsRefresh: boolean;
}) {
  const [signingOut, setSigningOut] = useState(false);
  const initials = name
    .trim()
    .split(/\s+/u)
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join('')
    .toUpperCase();

  useEffect(() => {
    if (!needsRefresh) return;
    void authClient.getSession({ fetchOptions: { method: 'POST' } }).catch(() => {
      // The next page request will validate the current session again.
    });
  }, [needsRefresh]);

  async function signOut() {
    setSigningOut(true);
    try {
      const { error } = await authClient.signOut();
      if (!error) {
        window.location.replace('/auth/signin');
        return;
      }
    } catch {
      // The form reports network and service failures through the same message.
    }
    setSigningOut(false);
    toast.error('Could not sign out. Please try again.');
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          className="size-11 md:size-9"
          aria-label={signingOut ? 'Signing out' : `Account for ${name}`}
          disabled={signingOut}
        >
          <span
            aria-hidden="true"
            className="grid size-7 place-items-center rounded-md bg-secondary text-xs text-secondary-foreground"
          >
            {initials || Array.from(email)[0]?.toUpperCase()}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60" aria-label="Account">
        <DropdownMenuLabel className="grid gap-1">
          <span className="truncate text-sm font-medium">{name}</span>
          <span className="truncate font-normal text-muted-foreground">{email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="min-h-11 md:min-h-9" onSelect={() => void signOut()}>
          <LogOut aria-hidden="true" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
