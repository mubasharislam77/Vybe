'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Container } from '@/components/ui/Container';
import { RevealOnScroll } from '@/components/ui/ScrollReveal';
import { formatPKR } from '@/lib/utils/money';
import type { ShowcaseProduct } from '@/lib/services/catalog.service';
import { urduFont } from './urdu-font';

/**
 * "Read the back": every design is built around a line of text, so the
 * homepage lets shoppers browse by the line itself. Pick a design on the
 * left; the right shows its photos, colourways and what the words mean.
 */
export function ReadTheBack({ products }: { products: ShowcaseProduct[] }) {
  const [active, setActive] = useState(0);
  const [colorIdx, setColorIdx] = useState(0);
  const [imageIdx, setImageIdx] = useState(0);
  const reduceMotion = useReducedMotion();

  if (products.length === 0) return null;

  const product = products[Math.min(active, products.length - 1)];
  const colorway = product.colorways[Math.min(colorIdx, product.colorways.length - 1)];
  const images = colorway?.images ?? [];
  const image = images[Math.min(imageIdx, images.length - 1)];

  function select(i: number) {
    setActive(i);
    setColorIdx(0);
    setImageIdx(0);
  }

  return (
    <section className="relative overflow-hidden bg-ivory py-16 sm:py-24" aria-labelledby="read-the-back-heading">
      <Container>
        <RevealOnScroll y={18}>
          <div className="mb-10 max-w-2xl">
            <p className="mb-3 font-display text-xs uppercase tracking-widest2 text-burgundy">Read the back</p>
            <h2 id="read-the-back-heading" className="font-display text-3xl uppercase tracking-tight text-ink sm:text-5xl">
              Every hoodie carries a line.
            </h2>
            <p className="mt-4 text-base text-ink-600">
              Poetry, sayings and lyrics, printed big. Pick one to see what it says.
            </p>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Design picker: horizontal chips on mobile, a list on desktop */}
          <div className="lg:col-span-5">
            <ol
              className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0 lg:pb-0"
              role="tablist"
              aria-label="Designs"
            >
              {products.map((p, i) => {
                const selected = i === active;
                return (
                  <li key={p.slug} className="snap-start lg:border-b lg:border-ink/10">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls="read-the-back-panel"
                      onClick={() => select(i)}
                      onMouseEnter={() => window.matchMedia('(hover: hover)').matches && select(i)}
                      className={`group flex w-56 shrink-0 items-start gap-4 border px-4 py-4 text-left transition-colors lg:w-full lg:border-0 lg:border-l-4 lg:px-5 lg:py-5 ${
                        selected
                          ? 'border-ink bg-ink text-ivory lg:border-l-burgundy lg:bg-ink/[0.04] lg:text-ink'
                          : 'border-ink/15 text-ink hover:border-ink/40 lg:border-l-transparent'
                      }`}
                    >
                      <span
                        className={`font-display text-sm tabular-nums ${selected ? 'text-lime lg:text-burgundy' : 'text-ink-400'}`}
                      >
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          dir={p.lineIsRtl ? 'rtl' : 'ltr'}
                          lang={p.lineIsRtl ? 'ur' : 'en'}
                          className={`block truncate ${
                            p.lineIsRtl ? `${urduFont.className} text-lg leading-[2.1] lg:text-xl` : 'text-sm italic leading-6'
                          }`}
                        >
                          {p.line}
                        </span>
                        <span
                          className={`mt-1 block font-display text-[11px] uppercase tracking-widest2 ${
                            selected ? 'text-ivory/70 lg:text-ink-600' : 'text-ink-400'
                          }`}
                        >
                          {p.title}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={`hidden self-center text-lg transition-transform lg:block ${
                          selected ? 'translate-x-0 text-burgundy' : '-translate-x-1 text-transparent group-hover:text-ink-400'
                        }`}
                      >
                        →
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Active design */}
          <div id="read-the-back-panel" role="tabpanel" className="lg:col-span-7">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] sm:items-end">
              <div>
                <Link
                  href={`/products/${product.slug}`}
                  className="group relative block aspect-[4/5] overflow-hidden bg-ink/5"
                  aria-label={`Shop the ${product.title}`}
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    {image && (
                      <motion.div
                        key={image.url}
                        className="absolute inset-0"
                        initial={reduceMotion ? false : { opacity: 0, scale: 1.04 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={reduceMotion ? undefined : { opacity: 0 }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <Image
                          src={image.url}
                          alt={image.alt}
                          fill
                          sizes="(min-width: 1024px) 32vw, (min-width: 640px) 50vw, 100vw"
                          className="object-cover object-[50%_35%] transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transition-none"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Link>
                {images.length > 1 && (
                  <div className="mt-3 flex gap-2">
                    {images.slice(0, 5).map((img, i) => (
                      <button
                        key={img.url}
                        type="button"
                        onClick={() => setImageIdx(i)}
                        aria-label={`Show photo ${i + 1} of ${product.title}`}
                        aria-current={i === imageIdx}
                        className={`relative h-16 w-12 overflow-hidden border-2 transition-colors ${
                          i === imageIdx ? 'border-ink' : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                      >
                        <Image src={img.url} alt="" fill sizes="48px" className="object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={product.slug}
                  initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col gap-5 sm:pb-20"
                >
                  <p
                    dir={product.lineIsRtl ? 'rtl' : 'ltr'}
                    lang={product.lineIsRtl ? 'ur' : 'en'}
                    className={
                      product.lineIsRtl
                        ? `${urduFont.className} text-right text-3xl leading-[2.2] text-burgundy sm:text-4xl`
                        : 'font-display text-2xl uppercase leading-tight tracking-tight text-burgundy sm:text-3xl'
                    }
                  >
                    {product.line}
                  </p>
                  {product.meaning && <p className="text-lg italic text-ink">{product.meaning}</p>}
                  {product.blurb && <p className="text-sm leading-relaxed text-ink-600">{product.blurb}</p>}

                  {product.colorways.length > 1 && (
                    <div>
                      <p className="mb-2 font-display text-[11px] uppercase tracking-widest2 text-ink-400">
                        Colour: <span className="text-ink">{colorway?.name}</span>
                      </p>
                      <div className="flex gap-2">
                        {product.colorways.map((c, i) => (
                          <button
                            key={c.name}
                            type="button"
                            onClick={() => {
                              setColorIdx(i);
                              setImageIdx(0);
                            }}
                            aria-label={`Show ${c.name}`}
                            aria-pressed={i === colorIdx}
                            className={`h-9 w-9 rounded-full border-2 transition-transform ${
                              i === colorIdx ? 'scale-110 border-ink' : 'border-ink/20 hover:border-ink/50'
                            }`}
                            style={{ backgroundColor: c.hex }}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-4 border-t border-ink/10 pt-5">
                    <span className="font-display text-2xl text-ink">{formatPKR(product.priceMinor)}</span>
                    <Link
                      href={`/products/${product.slug}`}
                      className="inline-flex min-h-[44px] items-center justify-center bg-ink px-6 py-3 font-display text-xs uppercase tracking-widest2 text-ivory transition-colors hover:bg-burgundy"
                    >
                      Shop this design
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
