import Image from 'next/image';
import type { ReactNode } from 'react';

const PERKS = ['See every order and its status', 'Faster checkout with saved details', 'Your wishlist, in one place'];

/** Split layout for customer sign-in / sign-up: shoot photo left, form right. */
export function AuthShell({
  eyebrow,
  title,
  intro,
  image,
  children,
  footer,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  image: { src: string; alt: string };
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        <Image src={image.src} alt={image.alt} fill priority sizes="50vw" className="object-cover object-[50%_30%] opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-ivory">
          <p className="mb-3 font-display text-xs uppercase tracking-widest2 text-lime">Your VYBE account</p>
          <ul className="space-y-2">
            {PERKS.map((p) => (
              <li key={p} className="flex items-center gap-3 text-sm text-ivory/85">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-lime" aria-hidden="true" />
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex flex-col justify-center px-4 py-12 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-sm">
          <p className="mb-2 font-display text-xs uppercase tracking-widest2 text-burgundy">{eyebrow}</p>
          <h1 className="font-display text-3xl uppercase tracking-tight text-ink sm:text-4xl">{title}</h1>
          <p className="mt-2 text-sm text-ink-600">{intro}</p>
          <div className="mt-8 border border-ink/10 bg-white p-6 shadow-[0_24px_60px_-30px_rgba(23,23,23,0.35)] sm:p-8">
            {children}
          </div>
          <div className="mt-6 text-sm text-ink-600">{footer}</div>
        </div>
      </div>
    </div>
  );
}
