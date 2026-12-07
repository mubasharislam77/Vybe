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
import { SockDrawer, type SockTile, type SockSpotlight } from '@/components/home/SockDrawer';
import {
  listProducts,
  listPublishedInCategory,
  getDistinctTags,
  countPublishedProducts,
} from '@/lib/repositories/products.repo';
import { getCategoryNav, toProductCardData, toShowcaseProduct, type CategoryNavNode } from '@/lib/services/catalog.service';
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

/** Socks for the Sock Drawer, interleaved by design so the "All" view is a mix. */
function sockTiles(socks: Product[], styles: CategoryNavNode['children']): SockTile[] {
  const styleOf = (p: Product) => styles.find((s) => p.styleGroup === s.slug)?.slug ?? p.styleGroup ?? 'other';
  const byStyle = new Map<string, Product[]>();
  for (const p of socks) byStyle.set(styleOf(p), [...(byStyle.get(styleOf(p)) ?? []), p]);
  const lists = [...byStyle.values()];
  const mixed: Product[] = [];
  for (let i = 0; lists.some((l) => l[i]); i++) for (const l of lists) if (l[i]) mixed.push(l[i]);
  // New arrivals lead; the rest stay interleaved by design.
  const isNew = (p: Product) => p.tags.includes('just-in');
  const ordered = [...mixed.filter(isNew), ...mixed.filter((p) => !isNew(p))];
  return ordered.map((p) => {
    const v = p.variants[0];
    return {
      slug: p.slug,
      title: p.title,
      style: styleOf(p),
      colorName: v?.colorName ?? '',
      colorHex: v?.colorSwatchHex ?? '#ccc',
      imageUrl: p.images[0]?.url ?? '',
      hoverImageUrl: p.images[1]?.url,
      priceMinor: Math.min(...p.variants.map((x) => x.priceMinor)),
      sku: v?.sku ?? '',
      inStock: p.fulfillment === 'made_to_order' || p.variants.some((x) => x.stock > 0),
      justIn: isNew(p),
    };
  });
}

/** A design whose every colour is tagged "just-in" gets the spotlight (the newest such design wins). */
function sockSpotlight(tiles: SockTile[], styles: CategoryNavNode['children']): SockSpotlight | undefined {
  const fresh = [...styles].reverse().find((s) => {
    const inStyle = tiles.filter((t) => t.style === s.slug);
    return inStyle.length > 0 && inStyle.every((t) => t.justIn);
  });
  if (!fresh) return undefined;
  return {
    slug: fresh.slug,
    name: `${fresh.name} Socks`,
    description: fresh.description,
    socks: tiles.filter((t) => t.style === fresh.slug),
  };
}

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
    listPublishedInCategory('hoodies', 12),
    getDistinctTags(),
    countPublishedProducts(),
  ]);
  const socks = await listPublishedInCategory('socks', 30);
  const sockStyles = categories.find((c) => c.slug === 'socks')?.children ?? [];
  const sockCards = sockTiles(socks, sockStyles);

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
      <SockDrawer
        socks={sockCards}
        styles={sockStyles.map((s) => ({ slug: s.slug, name: s.name }))}
        spotlight={sockSpotlight(sockCards, sockStyles)}
      />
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
