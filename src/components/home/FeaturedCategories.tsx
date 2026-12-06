import Link from 'next/link';
import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { ScrollSpin } from '@/components/ui/ScrollMotion';
import { RingShape } from '@/components/ui/Shapes';
import { RevealOnScroll } from '@/components/ui/ScrollReveal';
import type { CategoryNavNode } from '@/lib/services/catalog.service';

// Used only when a category has no image set in the admin panel.
const FALLBACK_IMAGES = ['/shoot/insan-athar-black-man.jpg', '/shoot/khwab-black-man.jpg', '/shoot/coffee-cream-man.jpg'];

// Static class names so Tailwind can see them; the grid fills the row for 1–5 tiles.
const LG_COLS: Record<number, string> = {
  1: 'lg:grid-cols-1',
  2: 'lg:grid-cols-2',
  3: 'lg:grid-cols-3',
  4: 'lg:grid-cols-4',
  5: 'lg:grid-cols-5',
};

export function FeaturedCategories({ categories }: { categories: CategoryNavNode[] }) {
  const flat = categories
    .flatMap((c) => (c.children.length ? c.children : [{ slug: c.slug, name: c.name, imageUrl: c.imageUrl }]))
    .slice(0, 5);
  if (flat.length === 0) return null;

  return (
    <section className="relative overflow-hidden py-16 sm:py-20">
      <ScrollSpin factor={-0.05} className="absolute -left-20 top-1/2 z-0 hidden -translate-y-1/2 lg:block">
        <RingShape size={220} color="burgundy" opacity={0.08} />
      </ScrollSpin>
      <Container className="relative">
        <h2 className="mb-8 font-display text-2xl uppercase tracking-widest2 text-ink sm:text-3xl">Shop by Category</h2>
        <div className={`grid grid-cols-2 gap-4 sm:grid-cols-3 ${LG_COLS[flat.length]}`}>
          {flat.map((cat, i) => (
            <RevealOnScroll key={cat.slug} delay={i * 0.07} y={36} scale={0.94}>
              <Link href={`/category/${cat.slug}`} className="group block">
                <div className="relative aspect-[3/4] overflow-hidden bg-ink/5">
                  <Image
                    src={cat.imageUrl || FALLBACK_IMAGES[i % FALLBACK_IMAGES.length]}
                    alt=""
                    fill
                    sizes={`(min-width: 1024px) ${Math.round(100 / flat.length)}vw, 50vw`}
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </div>
                <p className="mt-3 font-display text-sm uppercase tracking-widest2 text-ink">{cat.name}</p>
              </Link>
            </RevealOnScroll>
          ))}
        </div>
      </Container>
    </section>
  );
}
