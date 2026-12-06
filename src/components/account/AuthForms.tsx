'use client';

import Link from 'next/link';
import { useActionState, useState, type FormEvent } from 'react';
import { customerLogin, customerRegister, type CustomerAuthState } from '@/lib/actions/customer-auth.actions';
import { useLoaderWhile } from '@/components/loading/loader-store';
import {
  AuthAlert,
  AuthField,
  PasswordField,
  PasswordRules,
  PASSWORD_RULES,
  SubmitButton,
  formatNational,
  nationalDigits,
} from './AuthFields';

const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* ================= Sign in ================= */

export function CustomerLoginForm({ next, forgotHref }: { next?: string; forgotHref?: string }) {
  const [state, formAction, pending] = useActionState<CustomerAuthState, FormData>(customerLogin, {});
  useLoaderWhile(pending);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ identifier?: string; password?: string }>({});
  const [attempt, setAttempt] = useState(0);

  const looksLikeEmail = identifier.includes('@') || /[a-z]/i.test(identifier);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    const next: typeof errors = {};
    if (identifier.trim().length < 3) next.identifier = 'Enter your mobile number or email';
    if (!password) next.password = 'Enter your password';
    setErrors(next);
    if (Object.keys(next).length) {
      e.preventDefault();
      return;
    }
    setAttempt((n) => n + 1);
  }

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      {next && <input type="hidden" name="next" value={next} />}

      {state.errorMessage && !pending && <AuthAlert key={attempt}>{state.errorMessage}</AuthAlert>}

      <AuthField
        label="Mobile number or email"
        icon={looksLikeEmail ? 'mail' : 'phone'}
        name="identifier"
        autoComplete="username"
        inputMode={looksLikeEmail ? 'email' : 'text'}
        placeholder="0300 1234567"
        autoFocus
        value={identifier}
        error={errors.identifier}
        onChange={(e) => {
          setIdentifier(e.target.value);
          if (errors.identifier) setErrors((x) => ({ ...x, identifier: undefined }));
        }}
      />

      <PasswordField
        label="Password"
        name="password"
        autoComplete="current-password"
        placeholder="Your password"
        value={password}
        error={errors.password}
        onChange={(e) => {
          setPassword(e.target.value);
          if (errors.password) setErrors((x) => ({ ...x, password: undefined }));
        }}
        labelAside={
          forgotHref ? (
            <a
              href={forgotHref}
              target="_blank"
              rel="noreferrer"
              className="text-xs text-ink-600 underline-offset-4 hover:text-burgundy hover:underline"
            >
              Forgot password?
            </a>
          ) : undefined
        }
      />

      <SubmitButton pending={pending} pendingLabel="Signing in…">
        Sign in
      </SubmitButton>
    </form>
  );
}

/* ================= Create account ================= */

type RegField = 'fullName' | 'phone' | 'email' | 'password';

function validate(values: Record<RegField, string>): Partial<Record<RegField, string>> {
  const e: Partial<Record<RegField, string>> = {};
  if (values.fullName.trim().length < 2) e.fullName = 'Enter your full name';
  if (!/^3\d{9}$/.test(values.phone)) e.phone = 'Enter a 10-digit mobile number starting with 3';
  if (values.email && !EMAIL_RX.test(values.email.trim())) e.email = 'That email doesn’t look right';
  if (!PASSWORD_RULES.every((r) => r.test(values.password))) e.password = 'Your password needs all three below';
  return e;
}

export function CustomerRegisterForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState<CustomerAuthState, FormData>(customerRegister, {});
  useLoaderWhile(pending);
  const [values, setValues] = useState<Record<RegField, string>>({ fullName: '', phone: '', email: '', password: '' });
  const [touched, setTouched] = useState<Partial<Record<RegField, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const errors = validate(values);
  const show = (f: RegField) => ((touched[f] || submitted) && errors[f]) || undefined;
  const ok = (f: RegField) => Boolean(values[f]) && !errors[f];
  const set = (f: RegField, v: string) => setValues((s) => ({ ...s, [f]: v }));
  const blur = (f: RegField) => () => setTouched((t) => ({ ...t, [f]: true }));

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    setSubmitted(true);
    if (Object.keys(errors).length) {
      e.preventDefault();
      const first = (['fullName', 'phone', 'email', 'password'] as RegField[]).find((f) => errors[f]);
      e.currentTarget.querySelector<HTMLInputElement>(`[name="${first === 'phone' ? 'phone-display' : first}"]`)?.focus();
      return;
    }
    setAttempt((n) => n + 1);
  }

  const exists = state.errorMessage?.includes('already exists');
  const loginHref = `/account/login${next ? `?next=${encodeURIComponent(next)}` : ''}`;

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      {next && <input type="hidden" name="next" value={next} />}
      <input type="hidden" name="phone" value={values.phone ? `+92${values.phone}` : ''} />

      {state.errorMessage && !pending && (
        <AuthAlert key={attempt}>
          {state.errorMessage}
          {exists && (
            <>
              {' '}
              <Link href={loginHref} className="font-medium text-ink underline underline-offset-4">
                Sign in instead
              </Link>
            </>
          )}
        </AuthAlert>
      )}

      <AuthField
        label="Full name"
        icon="user"
        name="fullName"
        autoComplete="name"
        autoCapitalize="words"
        placeholder="Ali Raza"
        autoFocus
        value={values.fullName}
        onChange={(e) => set('fullName', e.target.value)}
        onBlur={blur('fullName')}
        error={show('fullName')}
        valid={ok('fullName')}
      />

      <AuthField
        label="Mobile number"
        icon="phone"
        prefix="+92"
        name="phone-display"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder="300 1234567"
        value={formatNational(values.phone)}
        onChange={(e) => set('phone', nationalDigits(e.target.value))}
        onBlur={blur('phone')}
        error={show('phone')}
        valid={ok('phone')}
        hint="You’ll sign in with this. We send order updates here too."
      />

      <AuthField
        label="Email"
        labelAside={<span className="text-xs text-ink-400">Optional</span>}
        icon="mail"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="you@example.com"
        value={values.email}
        onChange={(e) => set('email', e.target.value)}
        onBlur={blur('email')}
        error={show('email')}
        valid={ok('email')}
      />

      <div className="flex flex-col gap-3">
        <PasswordField
          label="Password"
          name="password"
          autoComplete="new-password"
          placeholder="Create a password"
          value={values.password}
          onChange={(e) => set('password', e.target.value)}
          onBlur={blur('password')}
          error={show('password')}
          valid={ok('password')}
        />
        <PasswordRules value={values.password} />
      </div>

      <SubmitButton pending={pending} pendingLabel="Creating account…">
        Create account
      </SubmitButton>

      <p className="text-center text-xs leading-relaxed text-ink-400">
        By creating an account you agree to our{' '}
        <Link href="/terms" className="underline underline-offset-2 hover:text-ink">
          Terms
        </Link>{' '}
        and{' '}
        <Link href="/privacy" className="underline underline-offset-2 hover:text-ink">
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  );
}
