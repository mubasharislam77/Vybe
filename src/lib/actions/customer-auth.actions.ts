'use server';

import { headers } from 'next/headers';
import { AuthError } from 'next-auth';
import { signIn, signOut } from '@/auth';
import { normalizePakistaniPhone } from '@/lib/utils/phone';
import { checkRateLimit, clientIpFromHeaders } from '@/lib/rate-limit/limiter';
import { registerCustomer } from './auth.actions';

export interface CustomerAuthState {
  errorMessage?: string;
}

/** Only same-site storefront paths; never back into /admin or off-site. */
function safeNext(raw: FormDataEntryValue | null): string {
  const next = String(raw ?? '');
  if (!next.startsWith('/') || next.startsWith('//') || next.startsWith('/admin') || next.startsWith('/account/login')) {
    return '/account';
  }
  return next;
}

/** Accept "0300 1234567", "+92 300…" or an email; the DB stores phones as E.164. */
function normalizeIdentifier(raw: string): string {
  const value = raw.trim();
  if (value.includes('@')) return value.toLowerCase();
  return normalizePakistaniPhone(value) ?? value;
}

export async function customerLogin(_prev: CustomerAuthState, formData: FormData): Promise<CustomerAuthState> {
  const ip = clientIpFromHeaders(await headers());
  const { allowed } = await checkRateLimit(`customer-login:${ip}`, 10, 10 * 60_000);
  if (!allowed) return { errorMessage: 'Too many sign-in attempts. Please wait 10 minutes and try again.' };

  const identifier = normalizeIdentifier(String(formData.get('identifier') ?? ''));
  const password = String(formData.get('password') ?? '');
  if (identifier.length < 3 || !password) return { errorMessage: 'Enter your phone or email and your password.' };

  try {
    await signIn('customer', { identifier, password, redirectTo: safeNext(formData.get('next')) });
  } catch (err) {
    // Success throws a redirect, which must propagate.
    if (err instanceof AuthError) return { errorMessage: 'That phone/email and password don’t match an account.' };
    throw err;
  }
  return {};
}

export async function customerRegister(_prev: CustomerAuthState, formData: FormData): Promise<CustomerAuthState> {
  const input = {
    fullName: String(formData.get('fullName') ?? ''),
    phoneE164: String(formData.get('phone') ?? ''),
    email: String(formData.get('email') ?? ''),
    password: String(formData.get('password') ?? ''),
  };
  const result = await registerCustomer(input);
  if (!result.success) return { errorMessage: result.errorMessage };

  try {
    await signIn('customer', {
      identifier: normalizeIdentifier(input.phoneE164),
      password: input.password,
      redirectTo: safeNext(formData.get('next')),
    });
  } catch (err) {
    if (err instanceof AuthError) return { errorMessage: 'Account created. Please sign in.' };
    throw err;
  }
  return {};
}

export async function customerSignOut(): Promise<void> {
  await signOut({ redirectTo: '/' });
}
