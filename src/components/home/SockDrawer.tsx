'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { Container } from '@/components/ui/Container';
import { RevealOnScroll } from '@/components/ui/ScrollReveal';
import { useCart } from '@/lib/cart/cart-context';
import { useWishlist } from '@/lib/wishlist/wishlist-context';
import { formatPKR } from '@/lib/utils/money';

export interface SockTile {
  slug: string;
  title: string;
  style: string;
  colorName: string;
  colorHex: string;
  imageUrl: string;
  hoverImageUrl?: string;
  priceMinor: number;
  sku: string;
  inStock: boolean;
}

export interface SockStyle {
  slug: string;
  name: string;
}

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Homepage socks section: filter by design, hover to see the flat-lay,
 * add a pair straight to the cart (socks have one size, so no picker).
 */
export function SockDrawer({ socks, styles }: { socks: SockTile[]; styles: SockStyle[] }) {
  const [style, setStyle] = useState<string>('all');
  const reduceMotion = useReducedMotion();
  const visible = useMemo(() => (style === 'all' ? socks : socks.filter((s) => s.style === style)), [socks, style]);
  if (socks.length === 0) return null;

  const tabs = [{ slug: 'all', name: 'All' }, ...styles].map((t) => ({
    ...t,
    count: t.slug === 'all' ? socks.length : socks.filter((s) => s.style === t.slug).length,
  }));

  return (
    <section className="relative overflow-hidden bg-ink-100 py-16 sm:py-24" aria-labelledby="sock-drawer-heading">
      {/* Soft knit texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:radial-gradient(rgba(23,23,23,0.08)_1px,transparent_1px)] [background-size:14px_14px]"
      />
      <Container className="relative">
        <RevealOnScroll y={18}>
          <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <p className="mb-3 flex items-center gap-2 font-display text-xs uppercase tracking-widest2 text-burgundy">
                <span className="rounded-full bg-burgundy px-2 py-0.5 text-[10px] text-ivory">New</span>
                The Sock Drawer
              </p>
              <h2 id="sock-drawer-heading" className="font-display text-4xl uppercase leading-[0.95] tracking-tight text-ink sm:text-5xl">
                Cold feet? Not anymore.
              </h2>
              <p className="mt-4 text-base text-ink-600">
                Fuzzy crew socks in {socks.length} colourways across {styles.length} designs.{' '}
                <span className="font-medium text-ink">{formatPKR(socks[0].priceMinor)} a pair.</span>
              </p>
            </div>

            <LayoutGroup id="sock-tabs">
              <div role="tablist" aria-label="Sock designs" className="-mx-1 flex max-w-[calc(100%+0.5rem)] flex-nowrap gap-1 self-start overflow-x-auto rounded-full [scrollbar-width:none] sm:mx-0 sm:max-w-full bg-white/70 p-1 shadow-[inset_0_0_0_1px_rgba(23,23,23,0.08)] backdrop-blur">
                {tabs.map((t) => {
                  const active = t.slug === style;
                  return (
                    <button
                      key={t.slug}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setStyle(t.slug)}
                      className={`relative flex h-10 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm sm:gap-2 sm:px-4 transition-colors ${active ? 'text-ivory' : 'text-ink-600 hover:text-ink'}`}
                    >
                      {active && (
                        <motion.span
                          layoutId="sock-tab-pill"
                          className="absolute inset-0 rounded-full bg-ink"
                          transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
                        />
                      )}
                      <span className="relative">{t.name}</span>
                      <span className={`relative text-[11px] tabular-nums ${active ? 'text-lime' : 'text-ink-400'}`}>{t.count}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>
        </RevealOnScroll>

        <motion.ul layout={!reduceMotion} className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((s, i) => (
              <motion.li
                key={s.slug}
                layout={!reduceMotion}
                initial={reduceMotion ? false : { opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.45, ease, delay: reduceMotion ? 0 : Math.min(i, 9) * 0.03 }}
              >
                <SockCard sock={s} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={style === 'all' ? '/category/socks' : `/category/${style}`}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-ink px-7 font-display text-xs uppercase tracking-widest2 text-ivory transition-colors hover:bg-burgundy"
          >
            {style === 'all' ? 'Shop all socks' : `Shop ${tabs.find((t) => t.slug === style)?.name}`}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </Container>
    </section>
  );
}

function SockCard({ sock }: { sock: SockTile }) {
  const { addItem } = useCart();
  const { has, toggle } = useWishlist();
  const [added, setAdded] = useState(false);
  const wishlisted = has(sock.slug);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1600);
    return () => clearTimeout(t);
  }, [added]);

  return (
    <div className="group relative overflow-hidden rounded-2xl bg-white shadow-[0_1px_0_rgba(23,23,23,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-24px_rgba(23,23,23,0.5)] motion-reduce:hover:translate-y-0">
      <Link href={`/products/${sock.slug}`} className="block" aria-label={`${sock.title}, ${formatPKR(sock.priceMinor)}`}>
        <div className="relative aspect-square overflow-hidden bg-ink/5">
          <Image
            src={sock.imageUrl}
            alt={sock.title}
            fill
            sizes="(min-width: 1280px) 18vw, (min-width: 1024px) 23vw, (min-width: 640px) 31vw, 48vw"
            className={`object-cover transition-all duration-500 ease-out group-hover:scale-105 ${sock.hoverImageUrl ? 'group-hover:opacity-0' : ''}`}
          />
          {sock.hoverImageUrl && (
            <Image
              src={sock.hoverImageUrl}
              alt=""
              fill
              sizes="(min-width: 1280px) 18vw, (min-width: 1024px) 23vw, (min-width: 640px) 31vw, 48vw"
              className="object-cover opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100"
            />
          )}
          {!sock.inStock && (
            <span className="absolute left-2.5 top-2.5 rounded-full bg-ink px-2.5 py-1 text-[10px] uppercase tracking-widest2 text-ivory">Sold out</span>
          )}
        </div>
        <div className="flex items-start justify-between gap-2 px-3.5 pb-3.5 pt-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink">{sock.title}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-400">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full border border-ink/25" style={{ backgroundColor: sock.colorHex }} aria-hidden="true" />
              {sock.colorName}
            </p>
          </div>
          <p className="shrink-0 font-display text-sm text-ink">{formatPKR(sock.priceMinor)}</p>
        </div>
      </Link>

      <button
        type="button"
        onClick={() => toggle(sock.slug)}
        aria-pressed={wishlisted}
        aria-label={wishlisted ? `Remove ${sock.title} from wishlist` : `Add ${sock.title} to wishlist`}
        className="absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-base text-ink shadow-sm backdrop-blur transition-transform hover:scale-110"
      >
        <span className={wishlisted ? 'text-burgundy' : ''}>{wishlisted ? '♥' : '♡'}</span>
      </button>

      {sock.inStock && (
        <button
          type="button"
          onClick={() => {
            addItem(sock.sku, 1);
            setAdded(true);
          }}
          aria-label={`Add ${sock.title} to cart`}
          className={`absolute bottom-[4.25rem] right-2.5 flex h-10 w-10 items-center justify-center gap-2 rounded-full text-xs font-medium uppercase tracking-widest2 shadow-lg transition-all duration-300 sm:left-2.5 sm:w-auto ${
            added
              ? 'translate-y-0 bg-lime text-ink opacity-100'
              : 'bg-ink/90 text-ivory backdrop-blur hover:bg-ink sm:translate-y-3 sm:opacity-0 sm:group-focus-within:translate-y-0 sm:group-focus-within:opacity-100 sm:group-hover:translate-y-0 sm:group-hover:opacity-100'
          }`}
        >
          <span aria-hidden="true" className="text-base leading-none sm:hidden">{added ? '✓' : '+'}</span>
          <span className="hidden sm:inline">{added ? 'Added ✓' : '+ Add to cart'}</span>
        </button>
      )}
      <span className="sr-only" aria-live="polite">
        {added ? `${sock.title} added to cart` : ''}
      </span>
    </div>
  );
}
