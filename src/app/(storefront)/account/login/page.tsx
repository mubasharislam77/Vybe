import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { AuthShell } from '@/components/account/AuthShell';
import { CustomerLoginForm } from '@/components/account/AuthForms';

export const metadata: Metadata = { title: 'Sign in', robots: { index: false, follow: true } };

export default async function CustomerLoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const session = await auth();
  if (session?.user?.role === 'customer') redirect('/account');
  const { next } = await searchParams;
  const nextQs = next ? `?next=${encodeURIComponent(next)}` : '';

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in"
      intro="Use the mobile number or email you signed up with."
      image={{ src: '/shoot/khwab-black-woman.jpg', alt: 'Model wearing the Khwab Khayal Jazbaat hoodie in black' }}
      footer={
        <div className="flex flex-col gap-3">
          <p>
            New here?{' '}
            <Link href={`/account/register${nextQs}`} className="font-medium text-ink underline underline-offset-4 hover:text-burgundy">
              Create an account
            </Link>
          </p>
          <p className="text-ink-400">
            No account needed to order. Checked out as a guest?{' '}
            <Link href="/track-order" className="underline underline-offset-4 hover:text-ink">
              Track your order
            </Link>
          </p>
        </div>
      }
    >
      <CustomerLoginForm next={next} />
    </AuthShell>
  );
}
