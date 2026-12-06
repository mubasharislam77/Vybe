import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { AuthShowcase, type ShowcaseSlide } from './AuthShowcase';

const SLIDES: Record<'login' | 'register', ShowcaseSlide[]> = {
  login: [
    { src: '/shoot/khwab-black-woman.jpg', alt: 'Model in the Khwab Khayal Jazbaat hoodie, black', caption: 'Khwab Khayal Jazbaat · Black' },
    { src: '/shoot/waqt-cream-woman.jpg', alt: 'Model in the Waqt Bhi Guzar Jaye Ga hoodie, cream', caption: 'Waqt Bhi Guzar Jaye Ga · Cream' },
    { src: '/shoot/insan-athar-black-man.jpg', alt: 'Model in the Innamal Insan Athar hoodie, black', caption: 'Innamal Insan Athar · Black' },
  ],
  register: [
    { src: '/shoot/insan-athar-cream-man.jpg', alt: 'Model in the Innamal Insan Athar hoodie, cream', caption: 'Innamal Insan Athar · Cream' },
    { src: '/shoot/chhalray-cream-woman.jpg', alt: 'Model in the Chhalray Chhalray Wal hoodie, cream', caption: 'Chhalray Chhalray Wal · Cream' },
    { src: '/shoot/khwab-cream-man.jpg', alt: 'Model in the Khwab Khayal Jazbaat hoodie, cream', caption: 'Khwab Khayal Jazbaat · Cream' },
  ],
};

/**
 * Customer sign-in / sign-up layout: rotating shoot photos on desktop, a
 * short photo banner on mobile, and one card with Sign in / Create account
 * tabs so switching never feels like leaving the page.
 */
export function AuthShell({
  mode,
  title,
  intro,
  next,
  children,
  footer,
}: {
  mode: 'login' | 'register';
  title: string;
  intro: string;
  next?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const qs = next ? `?next=${encodeURIComponent(next)}` : '';
  const tabs = [
    { mode: 'login', label: 'Sign in', href: `/account/login${qs}` },
    { mode: 'register', label: 'Create account', href: `/account/register${qs}` },
  ] as const;
  const slides = SLIDES[mode];

  return (
    <div className="grid grid-cols-1 lg:min-h-[calc(100vh-4rem)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <div className="hidden min-h-[calc(100vh-4rem)] lg:block">
        <AuthShowcase slides={slides} headline={mode === 'login' ? 'Good to see you again.' : 'Wear the words.'} />
      </div>

      {/* Mobile banner */}
      <div className="relative h-40 overflow-hidden bg-ink sm:h-52 lg:hidden">
        <Image src={slides[0].src} alt="" fill priority sizes="100vw" className="object-cover object-[50%_25%] opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-t from-ivory via-ivory/10 to-transparent" />
      </div>

      <div className="relative flex flex-col justify-center px-4 pb-14 sm:px-10 lg:px-14 lg:py-14 xl:px-20">
        <div className="relative z-10 mx-auto -mt-16 w-full max-w-[26rem] lg:mt-0">
          <div className="rounded-2xl border border-ink/10 bg-white p-6 shadow-[0_30px_70px_-35px_rgba(23,23,23,0.45)] sm:p-8">
            <nav aria-label="Account" className="mb-7 grid grid-cols-2 rounded-xl bg-ink/[0.05] p-1">
              {tabs.map((t) => {
                const active = t.mode === mode;
                return (
                  <Link
                    key={t.mode}
                    href={t.href}
                    aria-current={active ? 'page' : undefined}
                    replace
                    className={`flex h-10 items-center justify-center rounded-lg font-display text-[11px] uppercase tracking-widest2 transition-all ${
                      active ? 'bg-white text-ink shadow-[0_2px_8px_-2px_rgba(23,23,23,0.2)]' : 'text-ink-400 hover:text-ink'
                    }`}
                  >
                    {t.label}
                  </Link>
                );
              })}
            </nav>

            <h1 className="font-display text-3xl uppercase tracking-tight text-ink">{title}</h1>
            <p className="mb-7 mt-1.5 text-sm text-ink-600">{intro}</p>

            {children}
          </div>

          {footer && <div className="mt-6 text-center text-sm text-ink-600">{footer}</div>}

          <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-ink-400">
            <li className="flex items-center gap-1.5">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                <path d="M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11" strokeLinejoin="round" />
              </svg>
              Encrypted sign-in
            </li>
            <li>Cash on delivery</li>
            <li>We never share your number</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
