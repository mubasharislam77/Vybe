import { listCategoryTree } from '@/lib/repositories/categories.repo';
import type { Category, Product } from '@/types/domain';
import type { ListingItem } from '@/lib/repositories/products.repo';
import type { ProductCardData } from '@/components/ui/ProductCard';

export interface CategoryNavNode {
  slug: string;
  name: string;
  imageUrl?: string;
  children: { slug: string; name: string; imageUrl?: string; description?: string }[];
}

export async function getCategoryNav(): Promise<CategoryNavNode[]> {
  const all = await listCategoryTree();
  const byParent = new Map<string, Category[]>();
  for (const cat of all) {
    const key = cat.parentId ? cat.parentId.toString() : 'root';
    byParent.set(key, [...(byParent.get(key) ?? []), cat]);
  }
  const roots = byParent.get('root') ?? [];
  return roots.map((root) => ({
    slug: root.slug,
    name: root.name,
    imageUrl: root.imageUrl,
    children: (byParent.get(root._id.toString()) ?? []).map((c) => ({
      slug: c.slug,
      name: c.name,
      imageUrl: c.imageUrl,
      description: c.description,
    })),
  }));
}

export function toProductCardData(item: ListingItem): ProductCardData {
  return {
    slug: item.slug,
    title: item.title,
    imageUrl: item.images[0]?.url ?? '/products/tee-01.jpg',
    imageAlt: item.images[0]?.alt ?? item.title,
    hoverImageUrl: item.images[1]?.url,
    colors: item.colors ?? [],
    minPriceMinor: item.matchedMinPrice,
    maxPriceMinor: item.matchedMaxPrice,
    compareAtMinor: item.matchedCompareAtMinPrice ?? null,
    featured: item.featured,
    justIn: item.tags?.includes('just-in') ?? false,
    fulfillment: item.fulfillment,
  };
}

/** Same mapping as toProductCardData, from a full Product doc (e.g. listFeatured results) rather than an aggregation ListingItem. */
export function productToCardData(product: Product): ProductCardData {
  const prices = product.variants.map((v) => v.priceMinor);
  return {
    slug: product.slug,
    title: product.title,
    imageUrl: product.images[0]?.url ?? '/products/tee-01.jpg',
    imageAlt: product.images[0]?.alt ?? product.title,
    hoverImageUrl: product.images[1]?.url,
    colors: productColorways(product).map(({ name, hex }) => ({ name, hex })),
    minPriceMinor: Math.min(...prices),
    maxPriceMinor: Math.max(...prices),
    compareAtMinor: product.variants.find((v) => v.compareAtPriceMinor)?.compareAtPriceMinor ?? null,
    featured: product.featured,
    justIn: product.tags.includes('just-in'),
    fulfillment: product.fulfillment,
  };
}

export interface Colorway {
  name: string;
  hex: string;
  images: { url: string; alt: string }[];
}

/** One entry per colour, in variant order, with that colour's own photos (falling back to the product's). */
export function productColorways(product: Product): Colorway[] {
  const seen = new Map<string, Colorway>();
  for (const v of product.variants) {
    if (seen.has(v.colorName)) continue;
    const imgs = v.images.length ? v.images : product.images;
    seen.set(v.colorName, {
      name: v.colorName,
      hex: v.colorSwatchHex,
      images: [...imgs].sort((a, b) => a.order - b.order).map((i) => ({ url: i.url, alt: i.alt })),
    });
  }
  return [...seen.values()];
}

/** Plain, client-safe shape for the homepage storytelling sections. */
export interface ShowcaseProduct {
  slug: string;
  title: string;
  priceMinor: number;
  /** The line printed on the back (first line of the description). */
  line: string;
  /** True when the line is in Urdu/Arabic script, so it renders right-to-left in the display face. */
  lineIsRtl: boolean;
  /** English meaning, when the description gives one on the next line. */
  meaning?: string;
  /** First descriptive paragraph after the line. */
  blurb?: string;
  colorways: Colorway[];
}

const RTL_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

export function toShowcaseProduct(product: Product): ShowcaseProduct {
  const paragraphs = product.description.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const [first = '', second] = paragraphs;
  const [line = product.title, maybeMeaning] = first.split('\n').map((l) => l.trim());
  const lineIsRtl = RTL_SCRIPT.test(line);
  return {
    slug: product.slug,
    title: product.title,
    priceMinor: Math.min(...product.variants.map((v) => v.priceMinor)),
    line,
    lineIsRtl,
    meaning: lineIsRtl ? maybeMeaning : undefined,
    blurb: second && !second.startsWith('•') ? second : undefined,
    colorways: productColorways(product),
  };
}
