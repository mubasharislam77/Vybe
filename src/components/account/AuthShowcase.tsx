'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { VybeMark } from '@/components/ui/VybeMark';

export interface ShowcaseSlide {
  src: string;
  alt: string;
  caption: string;
}

const PERKS = ['Every order and its status, in one place', 'Faster checkout next time', 'Your wishlist, ready when you are'];
const INTERVAL_MS = 5500;

/** Brand panel beside the auth forms: slow crossfading shoot photos. */
export function AuthShowcase({ slides, headline }: { slides: ShowcaseSlide[]; headline: string }) {
  const [index, setIndex] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion || slides.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), INTERVAL_MS);
    return () => clearInterval(id);
  }, [reduceMotion, slides.length]);

  return (
    <div className="relative h-full min-h-[inherit] overflow-hidden bg-ink">
      {slides.map((s, i) => (
        <div
          key={s.src}
          className={`absolute inset-0 transition-opacity duration-[1200ms] ease-out ${i === index ? 'opacity-100' : 'opacity-0'}`}
          aria-hidden={i !== index}
        >
          <Image
            src={s.src}
            alt={s.alt}
            fill
            priority={i === 0}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className={`object-cover object-[50%_28%] ${i === index && !reduceMotion ? 'animate-kenburns' : ''}`}
          />
        </div>
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-ink/10" />

      <div className="relative z-10 flex h-full flex-col justify-between p-8 text-ivory xl:p-12">
        <div className="flex items-center gap-3">
          <VybeMark className="h-8 w-auto text-ivory" />
          <span className="font-display text-sm uppercase tracking-widest2">Members</span>
        </div>

        <div>
          <p className="mb-3 font-display text-xs uppercase tracking-widest2 text-lime">{slides[index]?.caption}</p>
          <h2 className="max-w-md font-display text-4xl uppercase leading-[0.95] tracking-tight xl:text-5xl">{headline}</h2>
          <ul className="mt-6 space-y-2.5">
            {PERKS.map((p) => (
              <li key={p} className="flex items-center gap-3 text-sm text-ivory/80">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-lime/15 text-lime">
                  <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                    <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                {p}
              </li>
            ))}
          </ul>
          {slides.length > 1 && (
            <div className="mt-8 flex gap-2">
              {slides.map((s, i) => (
                <button
                  key={s.src}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Show photo ${i + 1}`}
                  aria-current={i === index}
                  className="group flex h-6 items-center"
                >
                  <span
                    className={`block h-1 rounded-full transition-all duration-500 ${
                      i === index ? 'w-8 bg-lime' : 'w-3 bg-ivory/35 group-hover:bg-ivory/70'
                    }`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
