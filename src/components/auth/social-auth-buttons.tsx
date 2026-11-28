'use client';

import { LoaderCircle } from 'lucide-react';
import Image from 'next/image';
import { useId, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth/auth-client';

import { FormMessage, authRequestMessage } from './form-controls';

const buttonClassName = 'h-11 min-w-0 px-1.5 md:h-9';
const googleError = 'Google sign-in is unavailable. Try again.';

function showInDevelopment() {
  toast.info('This feature is in development.', { id: 'social-sign-in-in-development' });
}

export function SocialAuthButtons({
  googleEnabled,
  destination,
  disabled,
  googlePending,
  onGooglePendingChange,
}: {
  googleEnabled: boolean;
  destination: string;
  disabled: boolean;
  googlePending: boolean;
  onGooglePendingChange: (pending: boolean) => void;
}) {
  const unavailableId = useId();
  const [errorMessage, setErrorMessage] = useState<string>();

  async function continueWithGoogle() {
    setErrorMessage(undefined);
    onGooglePendingChange(true);
    try {
      const { data, error } = await authClient.signIn.social({
        provider: 'google',
        callbackURL: destination,
      });
      // The Better Auth client redirects the browser on a successful response.
      if (!error && data?.redirect && data.url) return;
      setErrorMessage(error?.status === 429 ? authRequestMessage(error) : googleError);
    } catch {
      setErrorMessage(googleError);
    }
    onGooglePendingChange(false);
  }

  return (
    <>
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Button
          type="button"
          size="lg"
          variant="outline"
          className={buttonClassName}
          disabled={disabled || !googleEnabled}
          aria-busy={googlePending}
          aria-describedby={googleEnabled ? undefined : unavailableId}
          onClick={continueWithGoogle}
        >
          {googlePending ? (
            <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" />
          ) : (
            <Image src="/button-social/google-logo.svg" alt="" width={16} height={16} />
          )}
          Google
        </Button>
        <Button
          type="button"
          size="lg"
          variant="outline"
          className={buttonClassName}
          disabled={disabled}
          onClick={showInDevelopment}
        >
          <span
            aria-hidden="true"
            className="size-4 shrink-0 bg-primary mask-[url(/button-social/meta-logo.svg)] mask-contain mask-center mask-no-repeat"
          />
          Meta
        </Button>
        <Button
          type="button"
          size="lg"
          variant="outline"
          className={buttonClassName}
          disabled={disabled}
          onClick={showInDevelopment}
        >
          <span
            aria-hidden="true"
            className="size-4 shrink-0 bg-current mask-[url(/button-social/github-logo.svg)] mask-contain mask-center mask-no-repeat"
          />
          GitHub
        </Button>
      </div>
      <span className="sr-only" role="status">
        {googlePending ? 'Opening Google sign-in…' : ''}
      </span>
      {!googleEnabled && (
        <p id={unavailableId} className="text-xs text-muted-foreground">
          Google sign-in is unavailable.
        </p>
      )}
      {errorMessage && <FormMessage>{errorMessage}</FormMessage>}
    </>
  );
}
