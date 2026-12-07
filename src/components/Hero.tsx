'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion, useTransform, useReducedMotion } from 'framer-motion';
import { ScrollSpin, ScrollDrift } from '@/components/ui/ScrollMotion';
import { RingShape, DiamondShape } from '@/components/ui/Shapes';
import { useLocalScrollProgress } from '@/components/ui/ScrollParallax';
import { formatPKR } from '@/lib/utils/money';

export interface HeroSpotlight {
  slug: string;
  title: string;
  priceMinor: number;
  imageUrl?: string;
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (delay: number) => ({ opacity: 1, y: 0, transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] as const } }),
};

const QUICK_CATEGORIES = [
  { label: 'Calligraphy', href: '/category/calligraphy' },
  { label: 'Graphic Art', href: '/category/graphic-art' },
  { label: 'Poetry & Lyrics', href: '/category/poetry-and-lyrics' },
  { label: 'Socks', href: '/category/socks' },
];

const SIDE_TAGS = [
  { label: 'New Arrivals', href: '/new-arrivals' },
  { label: 'Best Sellers', href: '/best-sellers' },
  { label: 'Sale', href: '/sale' },
  { label: 'Shop All', href: '/shop' },
];

export default function Hero({ spotlight }: { spotlight?: HeroSpotlight }) {
  const { ref, scrollYProgress } = useLocalScrollProgress<HTMLElement>(['start start', 'end start']);
  const reduceMotion = useReducedMotion();

  const imageY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.6, 1], [1, 1, 0]);

  return (
    <section ref={ref} id="hero" className="relative overflow-hidden bg-ivory">
      {/* decorative, scroll-linked background shapes — aria-hidden, inert under reduced motion */}
      <ScrollSpin factor={0.06} className="absolute -left-20 top-10 z-0 hidden lg:block">
        <RingShape size={220} color="burgundy" opacity={0.1} />
      </ScrollSpin>
      <ScrollDrift factor={-0.12} axis="y" className="absolute left-[6%] top-[80%] z-0">
        <DiamondShape size={18} color="burgundy" opacity={0.4} />
      </ScrollDrift>

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center lg:grid-cols-12">
        {/* Left: copy */}
        <motion.div
          style={reduceMotion ? undefined : { y: textY, opacity: textOpacity }}
          className="relative z-10 flex flex-col justify-center px-4 py-14 sm:px-6 lg:col-span-6 lg:px-8 lg:py-20"
        >
          <motion.p
            initial="hidden"
            animate="show"
            custom={0}
            variants={fadeUp}
            className="mb-4 font-display text-xs uppercase tracking-widest2 text-burgundy"
          >
            Designed for the culture
          </motion.p>

          <motion.div
            initial="hidden"
            animate="show"
            custom={0.1}
            variants={fadeUp}
            className="relative flex items-start"
          >
            <h1 className="font-display text-[20vw] leading-[0.82] tracking-tight text-ink sm:text-8xl lg:text-7xl xl:text-8xl">
              VYBE
            </h1>
            <span
              aria-hidden="true"
              className="pointer-events-none select-none font-display text-[22vw] leading-none text-ink/10 sm:text-9xl lg:text-8xl xl:text-9xl"
            >
              01
            </span>
          </motion.div>

          <motion.p
            initial="hidden"
            animate="show"
            custom={0.2}
            variants={fadeUp}
            className="mt-5 max-w-md text-base text-ink-600 sm:text-lg"
          >
            Desi roots, global vibe. Oversized hoodies that carry Urdu, Arabic and Saraiki on the
            back: poetry, heritage and art, printed big.
          </motion.p>

          <motion.div
            initial="hidden"
            animate="show"
            custom={0.3}
            variants={fadeUp}
            className="mt-7 flex flex-wrap gap-2"
          >
            {QUICK_CATEGORIES.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className="min-h-[40px] border border-ink/20 px-4 py-2 text-xs uppercase tracking-widest2 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-ivory"
              >
                {c.label}
              </Link>
            ))}
          </motion.div>

          <motion.div
            initial="hidden"
            animate="show"
            custom={0.4}
            variants={fadeUp}
            className="mt-9 flex flex-wrap items-center gap-5"
          >
            <Link
              href="/new-arrivals"
              className="inline-flex min-h-[44px] items-center justify-center bg-ink px-8 py-4 font-display text-sm uppercase tracking-widest2 text-ivory transition-colors hover:bg-lime hover:text-ink"
            >
              Shop New Arrivals
            </Link>
            <a href="#lookbook" className="group inline-flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/30 text-ink transition-colors group-hover:border-ink group-hover:bg-ink group-hover:text-ivory">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path d="M4 2.5v11l10-5.5-10-5.5Z" />
                </svg>
              </span>
              <span className="font-display text-xs uppercase tracking-widest2 text-ink">View Lookbook</span>
            </a>
          </motion.div>
        </motion.div>

        {/* Right: color block + model cutout */}
        <div className="relative col-span-1 h-[62vh] px-4 pb-10 sm:px-6 lg:col-span-6 lg:h-[82vh] lg:px-8 lg:pb-0">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-4 z-0 rounded-[2.5rem] bg-lime sm:inset-6"
            aria-hidden="true"
          />

          {/* category tag list on the color block */}
          <div className="absolute right-10 top-10 z-10 hidden flex-col items-end gap-3 sm:flex lg:right-14 lg:top-14">
            {SIDE_TAGS.map((tag) => (
              <Link
                key={tag.href}
                href={tag.href}
                className="font-display text-sm uppercase tracking-tight text-ink/70 transition-colors hover:text-ink"
              >
                {tag.label}
              </Link>
            ))}
          </div>

          <motion.div
            style={reduceMotion ? undefined : { y: imageY }}
            className="absolute inset-x-0 bottom-0 z-10 h-full will-change-transform"
          >
            <Image
              src="/hero2.png"
              alt="Model wearing the VYBE Chhalray Chhalray Wal hoodie"
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-contain object-bottom"
            />
          </motion.div>

          {/* "Now wearing" chip: links the hero model straight to the product */}
          {spotlight && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="absolute bottom-8 left-8 z-20 sm:bottom-12 sm:left-12"
            >
              <Link
                href={`/products/${spotlight.slug}`}
                className="group flex items-center gap-3 bg-ivory/95 p-2 pr-4 shadow-[0_12px_30px_-12px_rgba(23,23,23,0.45)] backdrop-blur transition-transform hover:-translate-y-0.5"
              >
                {spotlight.imageUrl && (
                  <span className="relative h-14 w-11 shrink-0 overflow-hidden bg-ink/5">
                    <Image src={spotlight.imageUrl} alt="" fill sizes="44px" className="object-cover object-top" />
                  </span>
                )}
                <span className="flex flex-col">
                  <span className="flex items-center gap-1.5 font-display text-[10px] uppercase tracking-widest2 text-burgundy">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-burgundy opacity-60 motion-reduce:animate-none" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-burgundy" />
                    </span>
                    Now wearing
                  </span>
                  <span className="text-sm font-medium text-ink">{spotlight.title}</span>
                  <span className="text-xs text-ink-600">
                    {formatPKR(spotlight.priceMinor)} <span className="ml-1 text-ink transition-transform group-hover:translate-x-0.5">→</span>
                  </span>
                </span>
              </Link>
            </motion.div>
          )}

          {/* scroll cue */}
          <div className="absolute bottom-6 right-6 z-10 hidden flex-col gap-2 lg:flex">
            <a
              href="#next-section"
              aria-label="Scroll to next section"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/20 bg-ivory text-ink transition-colors hover:border-ink"
            >
              ↓
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
