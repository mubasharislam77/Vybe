import { AmbientScrollProvider } from '@/components/ui/AmbientScrollProvider';
import Hero from '@/components/Hero';
import { ScrollMarqueeBand } from '@/components/home/ScrollMarqueeBand';
import { FeaturedCategories } from '@/components/home/FeaturedCategories';
import { ProductRail } from '@/components/home/ProductRail';
import { Lookbook } from '@/components/home/Lookbook';
import { TagExplorer } from '@/components/home/TagExplorer';
import { ShopByAudience } from '@/components/home/ShopByAudience';
import { StatsBand } from '@/components/home/StatsBand';
import { BrandStory } from '@/components/home/BrandStory';
import { ShoppingInfo } from '@/components/home/ShoppingInfo';
import { ClosingCTA } from '@/components/home/ClosingCTA';
import {
  listProducts,
  listFeatured,
  getDistinctTags,
  countPublishedProducts,
} from '@/lib/repositories/products.repo';
import { getCategoryNav, toProductCardData, productToCardData } from '@/lib/services/catalog.service';
import { getStoreSettings } from '@/lib/repositories/settings.repo';
import { listingQuerySchema } from '@/lib/validation/product';

// Must not be statically prerendered at build time: that would open a
// MongoDB connection during `next build` itself (Vercel's build workers
// hitting Atlas in parallel caused real connection failures — see git
// history). It also keeps the catalog genuinely live — new/updated
// products show up without a redeploy, consistent with this being a
// real-time storefront rather than a frozen snapshot.
export const dynamic = 'force-dynamic';

export default async function Home() {
  const [categories, settings, latestDrop, featured, tags, productCount] = await Promise.all([
    getCategoryNav(),
    getStoreSettings(),
    listProducts(listingQuerySchema.parse({ collection: 'the-first-drop', sort: 'newest' })),
    listFeatured(8),
    getDistinctTags(),
    countPublishedProducts(),
  ]);

  const featuredCards = featured.map(productToCardData);

  return (
    <AmbientScrollProvider>
      <Hero />
      <ScrollMarqueeBand text="VYBE • THE FIRST DROP • DESI ROOTS, GLOBAL VIBE" tone="lime" />
      <FeaturedCategories categories={categories} />
      <ProductRail
        title="Latest Drop"
        description="The First Drop: six oversized hoodies with Urdu, Arabic and Saraiki on the back."
        viewAllHref="/collections/the-first-drop"
        products={latestDrop.items.map(toProductCardData)}
      />
      <Lookbook />
      <TagExplorer tags={tags} />
      <ShopByAudience />
      <ProductRail title="Featured" viewAllHref="/shop" products={featuredCards} />
      <StatsBand productCount={productCount} />
      <BrandStory />
      <ShoppingInfo settings={settings} />
      <ClosingCTA settings={settings} />
    </AmbientScrollProvider>
  );
}
