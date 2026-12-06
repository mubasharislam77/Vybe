import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { AuthShell } from '@/components/account/AuthShell';
import { CustomerRegisterForm } from '@/components/account/AuthForms';

export const metadata: Metadata = { title: 'Create account', robots: { index: false, follow: true } };

export default async function CustomerRegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const session = await auth();
  if (session?.user?.role === 'customer') redirect('/account');
  const { next } = await searchParams;

  return (
    <AuthShell
      mode="register"
      title="Join VYBE"
      intro="Takes 30 seconds. Your orders and wishlist stay with you."
      next={next}
      footer={
        <p>
          Just browsing?{' '}
          <Link href="/shop" className="font-medium text-ink underline-offset-4 hover:text-burgundy hover:underline">
            You can order without an account
          </Link>
        </p>
      }
    >
      <CustomerRegisterForm next={next} />
    </AuthShell>
  );
}
