import Link from 'next/link';
import type { ReactNode } from 'react';
import { Container } from '@/components/ui/Container';

const HELP_LINKS = [
  { href: '/size-guide', label: 'Size Guide' },
  { href: '/shipping', label: 'Shipping' },
  { href: '/returns', label: 'Returns & Exchanges' },
  { href: '/track-order', label: 'Track Order' },
  { href: '/contact', label: 'Contact' },
  { href: '/about', label: 'About VYBE' },
  { href: '/privacy', label: 'Privacy Policy' },
  { href: '/terms', label: 'Terms of Service' },
];

/** Shared shell for help/brand/legal pages: header, side nav, readable prose column. */
export function InfoPage({
  path,
  eyebrow,
  title,
  intro,
  updated,
  children,
}: {
  path: string;
  eyebrow: string;
  title: string;
  intro?: string;
  updated?: string;
  children: ReactNode;
}) {
  return (
    <>
      <header className="border-b border-ink/10 bg-ink text-ivory">
        <Container className="py-14 sm:py-20">
          <p className="mb-3 font-display text-xs uppercase tracking-widest2 text-lime">{eyebrow}</p>
          <h1 className="max-w-3xl font-display text-4xl uppercase leading-[0.95] tracking-tight sm:text-6xl">{title}</h1>
          {intro && <p className="mt-5 max-w-2xl text-base text-ivory/70 sm:text-lg">{intro}</p>}
          {updated && <p className="mt-4 text-xs text-ivory/40">Last updated {updated}</p>}
        </Container>
      </header>
      <Container className="py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <nav aria-label="Help pages" className="order-last lg:order-first lg:col-span-3">
            <ul className="lg:sticky lg:top-24 lg:border-l lg:border-ink/10">
              {HELP_LINKS.map((l) => {
                const active = l.href === path;
                return (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={active ? 'page' : undefined}
                      className={`-ml-px block min-h-[40px] border-l-2 py-2 pl-4 text-sm transition-colors ${
                        active ? 'border-burgundy font-medium text-ink' : 'border-transparent text-ink-600 hover:border-ink/30 hover:text-ink'
                      }`}
                    >
                      {l.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <article className="lg:col-span-8 lg:col-start-5">{children}</article>
        </div>
      </Container>
    </>
  );
}

export function InfoSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-10 last:mb-0">
      <h2 className="mb-3 font-display text-lg uppercase tracking-tight text-ink sm:text-xl">{title}</h2>
      <div className="space-y-3 text-[15px] leading-relaxed text-ink-600 [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-burgundy [&_li]:pl-1 [&_strong]:font-medium [&_strong]:text-ink [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

/** A row of key facts shown at the top of a page. */
export function FactGrid({ facts }: { facts: { value: string; label: string }[] }) {
  return (
    <dl className="mb-12 grid grid-cols-2 gap-px overflow-hidden border border-ink/10 bg-ink/10 sm:grid-cols-4">
      {facts.map((f) => (
        <div key={f.label} className="flex flex-col-reverse justify-end bg-ivory p-5">
          <dt className="mt-1 text-xs uppercase tracking-widest2 text-ink-400">{f.label}</dt>
          <dd className="font-display text-2xl text-ink">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}
