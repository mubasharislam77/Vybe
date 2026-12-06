import { AmbientScrollProvider } from '@/components/ui/AmbientScrollProvider';
import Hero from '@/components/Hero';
import { ScrollMarqueeBand } from '@/components/home/ScrollMarqueeBand';
import { FeaturedCategories } from '@/components/home/FeaturedCategories';
import { ProductRail } from '@/components/home/ProductRail';
import { ReadTheBack } from '@/components/home/ReadTheBack';
import { CreamOrBlack } from '@/components/home/CreamOrBlack';
import { Lookbook, type LookbookFrame } from '@/components/home/Lookbook';
import { TagExplorer } from '@/components/home/TagExplorer';
import { ShopByAudience } from '@/components/home/ShopByAudience';
import { StatsBand } from '@/components/home/StatsBand';
import { BrandStory } from '@/components/home/BrandStory';
import { ShoppingInfo } from '@/components/home/ShoppingInfo';
import { ClosingCTA } from '@/components/home/ClosingCTA';
import {
  listProducts,
  listNewArrivals,
  getDistinctTags,
  countPublishedProducts,
} from '@/lib/repositories/products.repo';
import { getCategoryNav, toProductCardData, toShowcaseProduct } from '@/lib/services/catalog.service';
import { getStoreSettings } from '@/lib/repositories/settings.repo';
import { listingQuerySchema } from '@/lib/validation/product';
import type { Product } from '@/types/domain';

// Must not be statically prerendered at build time: that would open a
// MongoDB connection during `next build` itself (Vercel's build workers
// hitting Atlas in parallel caused real connection failures — see git
// history). It also keeps the catalog genuinely live — new/updated
// products show up without a redeploy, consistent with this being a
// real-time storefront rather than a frozen snapshot.
export const dynamic = 'force-dynamic';

/** The product the hero model is wearing (the cutout in /public/hero2.png). */
const HERO_PRODUCT_SLUG = 'chhalray-chhalray-wal-hoodie';

/** On-model photos from every product, interleaved so neighbouring frames show different designs. */
function lookbookFrames(products: Product[], limit = 12): LookbookFrame[] {
  const perProduct = products.map((p) => {
    const onModel = p.images.filter((i) => /model/i.test(i.alt));
    return (onModel.length ? onModel : p.images).map((i) => ({ url: i.url, alt: i.alt, slug: p.slug, title: p.title }));
  });
  const frames: LookbookFrame[] = [];
  for (let round = 0; frames.length < limit && perProduct.some((l) => l.length > round); round++) {
    for (const list of perProduct) if (list[round] && frames.length < limit) frames.push(list[round]);
  }
  return frames;
}

export default async function Home() {
  const [categories, settings, latestDrop, catalog, tags, productCount] = await Promise.all([
    getCategoryNav(),
    getStoreSettings(),
    listProducts(listingQuerySchema.parse({ collection: 'the-first-drop', sort: 'newest' })),
    listNewArrivals(12),
    getDistinctTags(),
    countPublishedProducts(),
  ]);

  const showcase = catalog.map(toShowcaseProduct);
  const heroProduct = catalog.find((p) => p.slug === HERO_PRODUCT_SLUG);
  const latestCards = latestDrop.items.map(toProductCardData);

  return (
    <AmbientScrollProvider>
      <Hero
        spotlight={
          heroProduct
            ? {
                slug: heroProduct.slug,
                title: heroProduct.title,
                priceMinor: Math.min(...heroProduct.variants.map((v) => v.priceMinor)),
                imageUrl: heroProduct.images[0]?.url,
              }
            : undefined
        }
      />
      <ScrollMarqueeBand text="VYBE • THE FIRST DROP • DESI ROOTS, GLOBAL VIBE" tone="lime" />
      <ProductRail
        title="The First Drop"
        description="Six oversized hoodies with Urdu, Arabic and Saraiki on the back."
        viewAllHref="/collections/the-first-drop"
        products={latestCards}
      />
      <ReadTheBack products={showcase} />
      <CreamOrBlack products={showcase} />
      <FeaturedCategories categories={categories} />
      <Lookbook frames={lookbookFrames(catalog)} />
      <ShopByAudience />
      <TagExplorer tags={tags} />
      <StatsBand productCount={productCount} />
      <BrandStory />
      <ShoppingInfo settings={settings} />
      <ClosingCTA settings={settings} />
    </AmbientScrollProvider>
  );
}
