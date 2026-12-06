import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { getStoreSettings } from '@/lib/repositories/settings.repo';
import { AuthShell } from '@/components/account/AuthShell';
import { CustomerLoginForm } from '@/components/account/AuthForms';

export const metadata: Metadata = { title: 'Sign in', robots: { index: false, follow: true } };

export default async function CustomerLoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const session = await auth();
  if (session?.user?.role === 'customer') redirect('/account');
  const [{ next }, settings] = await Promise.all([searchParams, getStoreSettings()]);
  const wa = settings.whatsappSupportNumberE164?.replace('+', '');
  const forgotHref = wa
    ? `https://wa.me/${wa}?text=${encodeURIComponent('Hi VYBE, I forgot my account password.')}`
    : '/contact';

  return (
    <AuthShell
      mode="login"
      title="Welcome back"
      intro="Sign in with the mobile number or email you used to sign up."
      next={next}
      footer={
        <p>
          Ordered as a guest?{' '}
          <Link href="/track-order" className="font-medium text-ink underline-offset-4 hover:text-burgundy hover:underline">
            Track your order
          </Link>
        </p>
      }
    >
      <CustomerLoginForm next={next} forgotHref={forgotHref} />
    </AuthShell>
  );
}
