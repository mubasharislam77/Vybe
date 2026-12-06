import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { LinkButton } from '@/components/ui/Button';
import { VybeMark } from '@/components/ui/VybeMark';

export function NotFoundContent() {
  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <VybeMark className="h-14 w-auto text-ink/15" />
      <p className="mt-6 font-display text-xs uppercase tracking-widest2 text-burgundy">Error 404</p>
      <h1 className="mt-2 font-display text-4xl uppercase tracking-tight text-ink sm:text-5xl">Lost the line</h1>
      <p className="mt-3 max-w-md text-sm text-ink-600">This page doesn&apos;t exist, or it has moved.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <LinkButton href="/shop">Shop the drop</LinkButton>
        <LinkButton href="/" variant="secondary">
          Home
        </LinkButton>
      </div>
      <Link href="/contact" className="mt-6 text-sm text-ink-400 underline underline-offset-4 hover:text-ink">
        Need help?
      </Link>
    </Container>
  );
}
