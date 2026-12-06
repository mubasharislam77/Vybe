'use server';

import { getProductBySlug } from '@/lib/repositories/products.repo';
import { productToCardData } from '@/lib/services/catalog.service';
import type { ProductCardData } from '@/components/ui/ProductCard';

/** Wishlist lives in localStorage as slugs; resolve the ones still published. */
export async function getWishlistProducts(slugs: unknown): Promise<ProductCardData[]> {
  if (!Array.isArray(slugs)) return [];
  const clean = [...new Set(slugs.filter((s): s is string => typeof s === 'string' && /^[a-z0-9-]{1,120}$/.test(s)))].slice(0, 60);
  const products = await Promise.all(clean.map((slug) => getProductBySlug(slug)));
  return products.filter((p) => p !== null).map(productToCardData);
}
