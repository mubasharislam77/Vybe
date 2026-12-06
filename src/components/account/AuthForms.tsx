'use client';

import { useActionState, useState } from 'react';
import { customerLogin, customerRegister, type CustomerAuthState } from '@/lib/actions/customer-auth.actions';
import { TextField } from '@/components/ui/FormField';
import { Button } from '@/components/ui/Button';
import { FormMessage } from '@/components/admin/FormMessage';
import { useLoaderWhile } from '@/components/loading/loader-store';

export function CustomerLoginForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState<CustomerAuthState, FormData>(customerLogin, {});
  useLoaderWhile(pending);
  // React 19 resets uncontrolled fields after an action; keep what they typed.
  const [identifier, setIdentifier] = useState('');

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {next && <input type="hidden" name="next" value={next} />}
      <TextField
        label="Phone or email"
        name="identifier"
        autoComplete="username"
        placeholder="0300 1234567"
        required
        value={identifier}
        onChange={(e) => setIdentifier(e.target.value)}
      />
      <TextField label="Password" name="password" type="password" autoComplete="current-password" required />
      <FormMessage error={state.errorMessage} />
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  );
}

export function CustomerRegisterForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState<CustomerAuthState, FormData>(customerRegister, {});
  useLoaderWhile(pending);
  const [fields, setFields] = useState({ fullName: '', phone: '', email: '' });
  const bind = (key: keyof typeof fields) => ({
    value: fields[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setFields((f) => ({ ...f, [key]: e.target.value })),
  });

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {next && <input type="hidden" name="next" value={next} />}
      <TextField label="Full name" name="fullName" autoComplete="name" required {...bind('fullName')} />
      <TextField
        label="Mobile number"
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="0300 1234567"
        hint="You'll sign in with this. We also use it for delivery updates."
        required
        {...bind('phone')}
      />
      <TextField label="Email (optional)" name="email" type="email" autoComplete="email" {...bind('email')} />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters, with a letter and a number."
        minLength={8}
        required
      />
      <FormMessage error={state.errorMessage} />
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? 'Creating account…' : 'Create account'}
      </Button>
    </form>
  );
}
