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
  const nextQs = next ? `?next=${encodeURIComponent(next)}` : '';

  return (
    <AuthShell
      eyebrow="Join VYBE"
      title="Create account"
      intro="Takes 30 seconds. Your orders and wishlist stay with you."
      image={{ src: '/shoot/insan-athar-cream-man.jpg', alt: 'Model wearing the Innamal Insan Athar hoodie in cream' }}
      footer={
        <p>
          Already have an account?{' '}
          <Link href={`/account/login${nextQs}`} className="font-medium text-ink underline underline-offset-4 hover:text-burgundy">
            Sign in
          </Link>
        </p>
      }
    >
      <CustomerRegisterForm next={next} />
    </AuthShell>
  );
}
