'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { RevealOnScroll } from '@/components/ui/ScrollReveal';
import { formatPKR } from '@/lib/utils/money';
import type { ShowcaseProduct } from '@/lib/services/catalog.service';

/**
 * Side-by-side colourway comparison for designs sold in more than one
 * colour. On desktop the half you hover widens; tabs switch the design.
 */
export function CreamOrBlack({ products }: { products: ShowcaseProduct[] }) {
  const multi = products.filter((p) => p.colorways.length > 1);
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);

  if (multi.length === 0) return null;
  const product = multi[Math.min(active, multi.length - 1)];
  const pair = product.colorways.slice(0, 2);
  const heading = pair.map((c) => c.name).join(' or ') + '?';

  return (
    <section className="grain relative overflow-hidden bg-ink py-16 text-ivory sm:py-24" aria-labelledby="cream-or-black-heading">
      <Container className="relative z-10">
        <RevealOnScroll y={18}>
          <div className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-3 font-display text-xs uppercase tracking-widest2 text-lime">Pick your side</p>
              <h2 id="cream-or-black-heading" className="font-display text-4xl uppercase tracking-tight sm:text-6xl">
                {heading}
              </h2>
              <p className="mt-3 max-w-md text-sm text-ivory/60">Same design, two moods. Which one is you?</p>
            </div>
            {multi.length > 1 && (
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Design">
                {multi.map((p, i) => (
                  <button
                    key={p.slug}
                    type="button"
                    role="tab"
                    aria-selected={i === active}
                    onClick={() => setActive(i)}
                    className={`min-h-[40px] border px-4 py-2 font-display text-[11px] uppercase tracking-widest2 transition-colors ${
                      i === active ? 'border-lime bg-lime text-ink' : 'border-ivory/25 text-ivory/80 hover:border-ivory'
                    }`}
                  >
                    {p.title.replace(/ Hoodie$/, '')}
                  </button>
                ))}
              </div>
            )}
          </div>
        </RevealOnScroll>

        <div className="flex flex-col gap-3 sm:h-[78vh] sm:max-h-[760px] sm:flex-row" onMouseLeave={() => setHovered(null)}>
          {pair.map((c, i) => {
            const img = c.images[0];
            const grow = hovered === null ? 'sm:flex-1' : hovered === i ? 'sm:flex-[1.6]' : 'sm:flex-[0.8]';
            return (
              <Link
                key={product.slug + c.name}
                href={`/products/${product.slug}`}
                onMouseEnter={() => setHovered(i)}
                onFocus={() => setHovered(i)}
                className={`group relative block aspect-[4/5] overflow-hidden bg-ivory/5 transition-[flex-grow] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none sm:aspect-auto ${grow}`}
                aria-label={`Shop the ${product.title} in ${c.name}`}
              >
                {img && (
                  <Image
                    src={img.url}
                    alt={img.alt}
                    fill
                    sizes="(min-width: 640px) 50vw, 100vw"
                    className="object-cover object-[50%_30%] transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transition-none"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-7">
                  <div>
                    <span className="mb-2 flex items-center gap-2">
                      <span className="h-4 w-4 rounded-full border border-ivory/60" style={{ backgroundColor: c.hex }} />
                      <span className="font-display text-xs uppercase tracking-widest2 text-ivory/80">{c.name}</span>
                    </span>
                    <p className="font-display text-2xl uppercase tracking-tight sm:text-3xl">{product.title}</p>
                    <p className="mt-1 text-sm text-ivory/70">{formatPKR(product.priceMinor)}</p>
                  </div>
                  <span className="shrink-0 bg-lime px-4 py-3 font-display text-[11px] uppercase tracking-widest2 text-ink transition-transform duration-300 group-hover:-translate-y-1">
                    Shop {c.name}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
