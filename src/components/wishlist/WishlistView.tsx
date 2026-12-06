'use client';

import { useEffect, useState } from 'react';
import { useWishlist } from '@/lib/wishlist/wishlist-context';
import { getWishlistProducts } from '@/lib/actions/wishlist.actions';
import { ProductCard, type ProductCardData } from '@/components/ui/ProductCard';
import { LinkButton } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';

export function WishlistView({ suggestions }: { suggestions: ProductCardData[] }) {
  const { slugs, isLoaded } = useWishlist();
  const [products, setProducts] = useState<ProductCardData[] | null>(null);
  const key = slugs.join(',');

  useEffect(() => {
    if (!isLoaded) return;
    if (slugs.length === 0) {
      setProducts([]);
      return;
    }
    let cancelled = false;
    getWishlistProducts(slugs).then((items) => {
      if (!cancelled) setProducts(items);
    });
    return () => {
      cancelled = true;
    };
    // Re-fetch only when the set of slugs changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, isLoaded]);

  // Hearts toggled off on this page disappear immediately.
  const visible = products?.filter((p) => slugs.includes(p.slug)) ?? null;

  if (visible === null) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6" aria-busy="true">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="aspect-[3/4] w-full" />
        ))}
      </div>
    );
  }

  if (visible.length === 0) {
    return (
      <div>
        <div className="border border-dashed border-ink/20 px-6 py-14 text-center">
          <p className="text-4xl text-burgundy" aria-hidden="true">♡</p>
          <p className="mt-3 font-display text-xl uppercase text-ink">Nothing saved yet</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-ink-600">
            Tap the heart on any hoodie to keep it here while you decide.
          </p>
          <LinkButton href="/shop" className="mt-6">
            Browse the drop
          </LinkButton>
        </div>
        {suggestions.length > 0 && (
          <div className="mt-14">
            <h2 className="mb-5 font-display text-sm uppercase tracking-widest2 text-ink">You might like</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
              {suggestions.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <p className="mb-5 text-sm text-ink-600">
        {visible.length} saved {visible.length === 1 ? 'design' : 'designs'}
      </p>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
        {visible.map((p) => (
          <ProductCard key={p.slug} product={p} />
        ))}
      </div>
    </div>
  );
}
