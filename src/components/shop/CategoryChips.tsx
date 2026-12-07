import Image from 'next/image';
import Link from 'next/link';
import { getCategoryNav } from '@/lib/services/catalog.service';

/**
 * Sub-category switcher on category pages: "All <parent>" plus each child,
 * as photo chips. Shown on a parent and on each of its children, so
 * shoppers can hop between e.g. Stripes / Snowflake / Butterfly in one tap.
 */
export async function CategoryChips({ slug }: { slug: string }) {
  const nav = await getCategoryNav();
  const root = nav.find((r) => r.slug === slug || r.children.some((c) => c.slug === slug));
  if (!root || root.children.length === 0) return null;

  const chips = [{ slug: root.slug, name: `All ${root.name}`, imageUrl: root.imageUrl }, ...root.children];

  return (
    <nav aria-label={`${root.name} categories`} className="-mx-4 mb-8 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
      <ul className="flex w-max gap-2.5">
        {chips.map((c) => {
          const active = c.slug === slug;
          return (
            <li key={c.slug}>
              <Link
                href={`/category/${c.slug}`}
                scroll={false}
                aria-current={active ? 'page' : undefined}
                className={`group flex h-12 items-center gap-2.5 rounded-full border py-1 pl-1 pr-5 text-sm transition-all duration-200 ${
                  active
                    ? 'border-ink bg-ink text-ivory shadow-[0_8px_20px_-12px_rgba(23,23,23,0.6)]'
                    : 'border-ink/15 bg-white text-ink hover:-translate-y-0.5 hover:border-ink/50'
                }`}
              >
                <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-ink/5">
                  {c.imageUrl && (
                    <Image src={c.imageUrl} alt="" fill sizes="40px" className="object-cover transition-transform duration-300 group-hover:scale-110" />
                  )}
                </span>
                <span className="whitespace-nowrap font-medium">{c.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
