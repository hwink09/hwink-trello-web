'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useState, type ComponentProps, type ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PASSWORD_MIN_LENGTH } from '@/lib/auth/policy';

type AuthFieldProps = ComponentProps<typeof Input> & {
  id: string;
  label: string;
  error?: string;
  labelAction?: ReactNode;
  description?: string;
};

export function AuthField({
  id,
  label,
  error,
  labelAction,
  description,
  type,
  ...props
}: AuthFieldProps) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';
  const VisibilityIcon = visible ? EyeOff : Eye;
  const describedBy = [error && `${id}-error`, description && `${id}-description`]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor={id}>{label}</Label>
        {labelAction}
      </div>
      <div className="relative">
        <Input
          id={id}
          type={isPassword && visible ? 'text' : type}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          className={isPassword ? 'h-11 pr-12 md:h-9' : 'h-11 md:h-9'}
          {...props}
        />
        {isPassword && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute inset-y-0 right-0 size-11 text-muted-foreground md:size-9"
            aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
            aria-controls={id}
            onClick={() => setVisible(!visible)}
          >
            <VisibilityIcon aria-hidden="true" />
          </Button>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
      {description && (
        <p id={`${id}-description`} className="text-xs text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  );
}

export function NewPasswordField(props: Omit<AuthFieldProps, 'id' | 'description'>) {
  return (
    <AuthField
      {...props}
      id="password"
      type="password"
      autoComplete="new-password"
      description={`Use at least ${PASSWORD_MIN_LENGTH} characters.`}
      required
    />
  );
}
