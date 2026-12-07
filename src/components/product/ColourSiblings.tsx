import Image from 'next/image';
import Link from 'next/link';
import type { StyleSibling } from '@/lib/repositories/products.repo';

/**
 * Colours of one design that are listed as separate products. Each tile is a
 * link to that colour's page; `scroll={false}` keeps the shopper where they
 * are, so switching colours feels like switching a swatch.
 */
export function ColourSiblings({ siblings, currentSlug }: { siblings: StyleSibling[]; currentSlug: string }) {
  const current = siblings.find((s) => s.slug === currentSlug);

  return (
    <div>
      <p className="mb-2.5 flex items-baseline justify-between text-sm text-ink-600">
        <span>
          Colour: <span className="font-medium text-ink">{current?.colorName}</span>
        </span>
        <span className="text-xs text-ink-400">{siblings.length} colours</span>
      </p>
      <ul className="flex flex-wrap gap-2.5" aria-label="Choose a colour">
        {siblings.map((s) => {
          const active = s.slug === currentSlug;
          return (
            <li key={s.slug}>
              <Link
                href={`/products/${s.slug}`}
                scroll={false}
                aria-current={active ? 'page' : undefined}
                aria-label={`${s.colorName}${s.inStock ? '' : ' (sold out)'}`}
                title={s.colorName}
                className={`group relative block h-16 w-16 overflow-hidden rounded-lg bg-ink/5 ring-offset-2 ring-offset-ivory transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burgundy ${
                  active ? 'ring-2 ring-ink' : 'ring-1 ring-ink/15 hover:-translate-y-0.5 hover:ring-ink/50'
                }`}
              >
                {s.imageUrl && (
                  <Image
                    src={s.imageUrl}
                    alt=""
                    fill
                    sizes="64px"
                    className={`object-cover transition-transform duration-300 group-hover:scale-110 ${s.inStock ? '' : 'opacity-40 grayscale'}`}
                  />
                )}
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 right-1 h-3 w-3 rounded-full border border-white shadow-[0_0_0_1px_rgba(23,23,23,0.25)]"
                  style={{ backgroundColor: s.colorHex }}
                />
                {!s.inStock && (
                  <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
                    <span className="h-px w-[130%] rotate-45 bg-ink/50" />
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
