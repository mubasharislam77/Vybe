import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { WishlistView } from '@/components/wishlist/WishlistView';
import { listNewArrivals } from '@/lib/repositories/products.repo';
import { productToCardData } from '@/lib/services/catalog.service';

export const metadata: Metadata = { title: 'Wishlist', robots: { index: false, follow: true } };
export const dynamic = 'force-dynamic';

export default async function WishlistPage() {
  const suggestions = (await listNewArrivals(4)).map(productToCardData);
  return (
    <Container className="py-10 lg:py-16">
      <div className="mb-8 border-b border-ink/10 pb-8">
        <p className="mb-2 font-display text-xs uppercase tracking-widest2 text-burgundy">Saved for later</p>
        <h1 className="font-display text-4xl uppercase tracking-tight text-ink sm:text-5xl">Wishlist</h1>
        <p className="mt-2 text-sm text-ink-600">Saved on this device. No account needed.</p>
      </div>
      <WishlistView suggestions={suggestions} />
    </Container>
  );
}
