import Image from 'next/image';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { ScrollSpin } from '@/components/ui/ScrollMotion';
import { RingShape } from '@/components/ui/Shapes';
import { RevealOnScroll } from '@/components/ui/ScrollReveal';

export interface LookbookFrame {
  url: string;
  alt: string;
  slug: string;
  title: string;
}

// Alternating heights give the grid a magazine rhythm instead of a uniform wall.
const ASPECTS = ['aspect-[3/4]', 'aspect-[9/14]', 'aspect-[9/14]', 'aspect-[3/4]'];

/** Masonry lookbook built from the live catalog's photos; every frame links to its product. */
export function Lookbook({ frames }: { frames: LookbookFrame[] }) {
  if (frames.length === 0) return null;

  return (
    <section id="lookbook" className="relative overflow-hidden bg-ivory py-16 sm:py-24" aria-labelledby="lookbook-heading">
      <ScrollSpin factor={0.07} className="absolute -right-16 top-10 z-0 hidden lg:block">
        <RingShape size={260} color="burgundy" opacity={0.1} />
      </ScrollSpin>
      <Container className="relative z-10">
        <RevealOnScroll y={18}>
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 font-display text-xs uppercase tracking-widest2 text-burgundy">The Lookbook</p>
              <h2 id="lookbook-heading" className="font-display text-3xl uppercase tracking-tight text-ink sm:text-5xl">
                Worn on the floor.
              </h2>
            </div>
            <Link href="/shop" className="text-sm text-ink-600 underline-offset-4 hover:text-ink hover:underline">
              Shop every look →
            </Link>
          </div>
        </RevealOnScroll>

        <div className="columns-2 gap-3 sm:columns-3 sm:gap-4 lg:columns-4">
          {frames.map((f, i) => (
            <RevealOnScroll key={f.url} delay={(i % 4) * 0.06} y={30} className="mb-3 break-inside-avoid sm:mb-4">
              <Link
                href={`/products/${f.slug}`}
                className={`group relative block overflow-hidden bg-ink/5 ${ASPECTS[i % ASPECTS.length]}`}
                aria-label={`${f.alt}. Shop the ${f.title}`}
              >
                <Image
                  src={f.url}
                  alt={f.alt}
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                  className="object-cover object-[50%_30%] transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-ink/80 via-transparent to-transparent p-3 opacity-100 transition-opacity duration-300 sm:p-4 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100">
                  <span className="flex w-full items-center justify-between gap-2 text-ivory">
                    <span className="font-display text-xs uppercase tracking-widest2 sm:text-sm">{f.title.replace(/ Hoodie$/, '')}</span>
                    <span aria-hidden="true" className="text-lime">→</span>
                  </span>
                </div>
              </Link>
            </RevealOnScroll>
          ))}
        </div>
      </Container>
    </section>
  );
}
