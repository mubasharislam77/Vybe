import Link from 'next/link';
import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { ScrollSpin } from '@/components/ui/ScrollMotion';
import { RingShape } from '@/components/ui/Shapes';
import { RevealOnScroll } from '@/components/ui/ScrollReveal';
import type { CategoryNavNode } from '@/lib/services/catalog.service';

// Used only when a category has no image set in the admin panel.
const FALLBACK_IMAGES = ['/shoot/insan-athar-black-man.jpg', '/shoot/khwab-black-man.jpg', '/shoot/coffee-cream-man.jpg'];

/**
 * One large tile per top-level category (Hoodies, Socks, …), each with its
 * sub-categories as pills, so the whole range is one tap away.
 */
export function FeaturedCategories({ categories }: { categories: CategoryNavNode[] }) {
  const roots = categories.slice(0, 4);
  if (roots.length === 0) return null;
  const cols = roots.length === 1 ? '' : roots.length === 3 ? 'lg:grid-cols-3' : 'md:grid-cols-2';

  return (
    <section className="relative overflow-hidden py-16 sm:py-20">
      <ScrollSpin factor={-0.05} className="absolute -left-20 top-1/2 z-0 hidden -translate-y-1/2 lg:block">
        <RingShape size={220} color="burgundy" opacity={0.08} />
      </ScrollSpin>
      <Container className="relative">
        <h2 className="mb-8 font-display text-2xl uppercase tracking-widest2 text-ink sm:text-3xl">Shop by Category</h2>
        <div className={`grid grid-cols-1 gap-4 sm:gap-5 ${cols}`}>
          {roots.map((cat, i) => (
            <RevealOnScroll key={cat.slug} delay={i * 0.08} y={36} scale={0.96}>
              <div className="group relative isolate aspect-[4/5] overflow-hidden rounded-2xl bg-ink sm:aspect-[16/11] md:aspect-[4/5] lg:aspect-[5/6]">
                <Image
                  src={cat.imageUrl || FALLBACK_IMAGES[i % FALLBACK_IMAGES.length]}
                  alt=""
                  fill
                  sizes={`(min-width: 768px) ${Math.round(100 / Math.min(roots.length, 2))}vw, 100vw`}
                  className="-z-10 object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/90 via-ink/25 to-transparent" />
                {/* Whole tile links to the category; the pills sit above it. */}
                <Link href={`/category/${cat.slug}`} className="absolute inset-0" aria-label={`Shop all ${cat.name}`} />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 text-ivory sm:p-7">
                  <p className="font-display text-xs uppercase tracking-widest2 text-lime">
                    {cat.children.length > 0 ? `${cat.children.length} styles` : 'Shop now'}
                  </p>
                  <div className="mt-1 flex items-end justify-between gap-4">
                    <h3 className="font-display text-4xl uppercase leading-none tracking-tight sm:text-5xl">{cat.name}</h3>
                    <span
                      aria-hidden="true"
                      className="mb-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ivory text-ink transition-transform duration-300 group-hover:translate-x-1 group-hover:bg-lime"
                    >
                      →
                    </span>
                  </div>
                  {cat.children.length > 0 && (
                    <ul className="pointer-events-auto mt-4 flex flex-wrap gap-2">
                      {cat.children.map((c) => (
                        <li key={c.slug}>
                          <Link
                            href={`/category/${c.slug}`}
                            className="relative z-10 inline-flex min-h-[36px] items-center rounded-full border border-ivory/30 bg-ivory/10 px-3.5 text-xs text-ivory backdrop-blur-sm transition-colors hover:border-ivory hover:bg-ivory hover:text-ink"
                          >
                            {c.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </Container>
    </section>
  );
}
