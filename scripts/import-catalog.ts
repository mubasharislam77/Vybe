import './_env';
import fs from 'node:fs';
import path from 'node:path';
import { MongoClient, ObjectId } from 'mongodb';
import { v2 as cloudinary } from 'cloudinary';
import type { Product, Category, ProductCollection, ProductImage, Variant } from '../src/types/domain';
import { productInputSchema } from '../src/lib/validation/product';

/**
 * Imports the real VYBE catalog (the "VYBE WEBSITE SHOOT" photos) and
 * removes the demo catalog that scripts/seed.ts created.
 *
 *   npm run catalog:import -- --dir="/path/to/VYBE WEBSITE SHOOT" [--dry-run] [--retire=slug-a,slug-b]
 *
 * --retire sets the given products (e.g. earlier hand-made listings this
 * import supersedes) to draft: hidden from the store, nothing deleted.
 *
 * Point it at production the same way as staff:add:
 *   MONGODB_URI='mongodb+srv://…' MONGODB_DB_NAME=vybe npm run catalog:import -- --dir=…
 *
 * Idempotent: images are uploaded to fixed Cloudinary public IDs
 * (overwrite), and products/categories/collections are upserted by slug, so
 * re-running updates rather than duplicates. Removes only demo data: products
 * whose images come from seed/ (and their reviews), plus the seed's category
 * and collection slugs. Orders, customers, staff, coupons and store
 * settings are never touched (orders keep their own snapshot of each line).
 */

const PRICE_MINOR = 350000; // PKR 3,500
const LEAD_TIME_DAYS = 10;
const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const CLOUDINARY_FOLDER = 'vybe/products';

const COLORS = {
  cream: { name: 'Cream', hex: '#EEE7D7', code: 'CRM' },
  black: { name: 'Black', hex: '#1C1C1C', code: 'BLK' },
} as const;
type ColorKey = keyof typeof COLORS;

const CARE =
  'Machine wash cold, inside out, with similar colours. Do not bleach. Do not tumble dry. Do not iron directly on the print.';
const FIT = 'Oversized, drop-shoulder. Unisex sizing: take your usual size for a relaxed fit, or size down for a closer one.';

interface CategoryDef {
  slug: string;
  name: string;
  description: string;
  parent?: string;
  /** Image file id (the hash in the shoot filename) used as the category tile. */
  image: string;
}

const CATEGORIES: CategoryDef[] = [
  {
    slug: 'hoodies',
    name: 'Hoodies',
    description: 'Oversized, heavyweight hoodies with statement back prints.',
    image: '7e800897',
  },
  {
    slug: 'calligraphy',
    name: 'Calligraphy',
    parent: 'hoodies',
    description: 'Urdu, Arabic and Saraiki lettering, worn big on the back.',
    image: '26ee9b95',
  },
  {
    slug: 'graphic-art',
    name: 'Graphic Art',
    parent: 'hoodies',
    description: 'Illustration and collage back prints, from Lahore streets to Van Gogh skies.',
    image: '2c026542',
  },
  {
    slug: 'poetry-and-lyrics',
    name: 'Poetry & Lyrics',
    parent: 'hoodies',
    description: 'Lines that stay with you: poetry, sayings and lyrics to wear.',
    image: 'a2882556',
  },
];

const COLLECTION = {
  slug: 'the-first-drop',
  name: 'The First Drop',
  description:
    'Six oversized hoodies that carry Urdu, Arabic and Saraiki on the back: poetry, heritage and art, printed big.',
  image: '0261b130',
};

interface ColorwayDef {
  color: ColorKey;
  /** Ordered image ids: the hash portion of each shoot filename. First is the lead image. */
  images: { id: string; alt: string }[];
}

interface ProductDef {
  slug: string;
  code: string;
  title: string;
  description: string;
  seoDescription: string;
  categories: string[];
  tags: string[];
  featured: boolean;
  colorways: ColorwayDef[];
}

const PRODUCTS: ProductDef[] = [
  {
    slug: 'khwab-khayal-jazbaat-hoodie',
    code: 'KKJ',
    title: 'Khwab Khayal Jazbaat Hoodie',
    description: [
      'خواب، خیال، جذبات اور ہم',
      '"Dreams, thoughts, feelings, and us."',
      '',
      'A collage back print: a Van Gogh night sky spills out of a broken classical bust, with tiny figures climbing ladders and scribbles of "We\'re all mad here" across the stone. The Urdu line runs above it, framed like a torn label.',
      '',
      'Comes in Black (the print pops hardest here) and Cream.',
      '',
      '• Large back print, clean front',
      '• Oversized, drop-shoulder fit with a ribbed cuff and hem',
      '• Lined hood with a kangaroo pocket',
      '• Unisex sizing, S–XXL',
    ].join('\n'),
    seoDescription:
      'Oversized hoodie with a Starry Night and classical-bust collage back print and the Urdu line "Khwab, Khayal, Jazbaat aur Hum". Black and Cream.',
    categories: ['hoodies', 'graphic-art', 'poetry-and-lyrics'],
    tags: ['art', 'poetry', 'urdu'],
    featured: true,
    colorways: [
      {
        color: 'black',
        images: [
          { id: '2c026542', alt: 'Khwab Khayal Jazbaat hoodie in black, back view on a male model' },
          { id: '0261b130', alt: 'Khwab Khayal Jazbaat hoodie in black, back view on a female model' },
          { id: 'a02d52f5', alt: 'Close-up of the Starry Night and bust collage back print on the black hoodie' },
          { id: '13290e15', alt: 'Khwab Khayal Jazbaat hoodie in black, full back print on a mannequin' },
        ],
      },
      {
        color: 'cream',
        images: [
          { id: 'bacc3b41', alt: 'Khwab Khayal Jazbaat hoodie in cream, back view on a male model' },
          { id: '05d8a499', alt: 'Khwab Khayal Jazbaat hoodie in cream with the hood up, back view on a female model' },
        ],
      },
    ],
  },
  {
    slug: 'innamal-insan-athar-hoodie',
    code: 'IIA',
    title: 'Innamal Insan Athar Hoodie',
    description: [
      'إنما الإنسان أثر',
      '"A person is nothing but the trace they leave behind."',
      '',
      'The Arabic saying is written large down the back, and "الإنسان" (the human) is set over a fingerprint, the most personal trace there is.',
      '',
      'Cream comes with a deep maroon print. Black comes with a gold print.',
      '',
      '• Large back print, clean front',
      '• Oversized, drop-shoulder fit with a ribbed cuff and hem',
      '• Lined hood with a kangaroo pocket',
      '• Unisex sizing, S–XXL',
    ].join('\n'),
    seoDescription:
      'Oversized hoodie with "Innamal Insan Athar" Arabic calligraphy over a fingerprint back print. Cream with maroon, or Black with gold.',
    categories: ['hoodies', 'calligraphy'],
    tags: ['calligraphy', 'arabic'],
    featured: true,
    colorways: [
      {
        color: 'cream',
        images: [
          { id: '76de1835', alt: 'Innamal Insan Athar hoodie in cream with maroon calligraphy, back view on a male model' },
          { id: 'c1da6089', alt: 'Innamal Insan Athar hoodie in cream, back view on a female model' },
          { id: '8582d935', alt: 'Innamal Insan Athar hoodie in cream, fingerprint and Arabic calligraphy back print on a mannequin' },
        ],
      },
      {
        color: 'black',
        images: [
          { id: '26ee9b95', alt: 'Innamal Insan Athar hoodie in black with gold calligraphy, back view on a male model' },
          { id: '9e94d9ad', alt: 'Innamal Insan Athar hoodie in black, gold fingerprint and calligraphy back print on a mannequin' },
        ],
      },
    ],
  },
  {
    slug: 'chhalray-chhalray-wal-hoodie',
    code: 'CCW',
    title: 'Chhalray Chhalray Wal Hoodie',
    description: [
      'چھلڑے چھلڑے وال',
      '',
      'A love letter to the old city. Bold Saraiki lettering in brick red sits over a hand-painted Lahore street scene, with Mughal domes and minarets under a setting sun.',
      '',
      '• Large back print, clean front',
      '• Oversized, drop-shoulder fit with a ribbed cuff and hem',
      '• Lined hood with a kangaroo pocket',
      '• Unisex sizing, S–XXL',
    ].join('\n'),
    seoDescription:
      'Cream oversized hoodie with "Chhalray Chhalray Wal" Saraiki lettering over a hand-painted Lahore old-city back print.',
    categories: ['hoodies', 'calligraphy', 'graphic-art'],
    tags: ['calligraphy', 'heritage', 'art', 'saraiki'],
    featured: true,
    colorways: [
      {
        color: 'cream',
        images: [
          { id: 'b3abbef5', alt: 'Chhalray Chhalray Wal hoodie in cream, back view on a male model' },
          { id: '7e800897', alt: 'Chhalray Chhalray Wal hoodie in cream, back view on a female model' },
          { id: 'd9e80cd3', alt: 'Close-up of the Lahore street-scene back print with Saraiki lettering' },
        ],
      },
    ],
  },
  {
    slug: 'coffee-in-the-morning-hoodie',
    code: 'CIM',
    title: 'Coffee in the Morning Hoodie',
    description: [
      '"Coffee in the morning, she said babe, do you have to go?"',
      '',
      'A handwritten note and a hand-drawn cup in a sketchy frame, styled like the song playing on your phone, with play, skip and progress bar included.',
      '',
      '• Large back print, clean front',
      '• Oversized, drop-shoulder fit with a ribbed cuff and hem',
      '• Lined hood with a kangaroo pocket',
      '• Unisex sizing, S–XXL',
    ].join('\n'),
    seoDescription:
      'Cream oversized hoodie with a hand-drawn "Coffee in the morning, she said babe, do you have to go?" now-playing back print.',
    categories: ['hoodies', 'graphic-art', 'poetry-and-lyrics'],
    tags: ['typography', 'poetry', 'art'],
    featured: true,
    colorways: [
      {
        color: 'cream',
        images: [
          { id: 'a2882556', alt: 'Coffee in the Morning hoodie in cream, back view on a male model' },
          { id: '8fc8fa66', alt: 'Coffee in the Morning hoodie in cream, back view on a female model' },
          { id: 'b078415b', alt: 'Coffee in the Morning hoodie in cream, full back print on a mannequin' },
          { id: '2a6e9d34', alt: 'Coffee in the Morning hoodie in cream, back view on a male model' },
        ],
      },
    ],
  },
  {
    slug: 'waqt-bhi-guzar-jaye-ga-hoodie',
    code: 'WBG',
    title: 'Waqt Bhi Guzar Jaye Ga Hoodie',
    description: [
      'وقت بھی گزر جائے گا',
      '"This time, too, shall pass."',
      '',
      'A reminder for the hard days and the good ones. Black Urdu calligraphy sits on a soft butter-yellow panel scattered with tiny hearts.',
      '',
      '• Large back print, clean front',
      '• Oversized, drop-shoulder fit with a ribbed cuff and hem',
      '• Lined hood with a kangaroo pocket',
      '• Unisex sizing, S–XXL',
    ].join('\n'),
    seoDescription:
      'Cream oversized hoodie with the Urdu calligraphy "Waqt Bhi Guzar Jaye Ga" (this time too shall pass) on a yellow heart-pattern back panel.',
    categories: ['hoodies', 'calligraphy', 'poetry-and-lyrics'],
    tags: ['calligraphy', 'urdu', 'poetry'],
    featured: false,
    colorways: [
      {
        color: 'cream',
        images: [
          { id: 'b4f721d0', alt: 'Waqt Bhi Guzar Jaye Ga hoodie in cream, back view on a female model' },
          { id: 'e682e5a7', alt: 'Waqt Bhi Guzar Jaye Ga hoodie in cream, back view on a male model' },
        ],
      },
    ],
  },
  {
    slug: 'zindagi-se-dartay-ho-hoodie',
    code: 'ZSD',
    title: 'Zindagi Se Dartay Ho Hoodie',
    description: [
      'زندگی سے ڈرتے ہو؟',
      '"Are you afraid of life?"',
      '',
      'The question that opens N. M. Rashid\'s well-known nazm, written in flowing Urdu. Below it, a small painted figure stands on a red, rug-patterned border along the hem.',
      '',
      '• Large back print, clean front',
      '• Oversized, drop-shoulder fit with a ribbed cuff and hem',
      '• Lined hood with a kangaroo pocket',
      '• Unisex sizing, S–XXL',
    ].join('\n'),
    seoDescription:
      'Cream oversized hoodie with the Urdu line "Zindagi Se Dartay Ho?" from N. M. Rashid\'s nazm, above a red rug-pattern border.',
    categories: ['hoodies', 'calligraphy', 'poetry-and-lyrics'],
    tags: ['calligraphy', 'urdu', 'poetry', 'heritage'],
    featured: false,
    colorways: [
      {
        color: 'cream',
        images: [{ id: '38dc09cd', alt: 'Zindagi Se Dartay Ho hoodie in cream, back view on a female model' }],
      },
    ],
  },
];

/** Demo data created by scripts/seed.ts. */
const SEED_CATEGORY_SLUGS = ['tops', 't-shirts', 'oversized-tees', 'full-sleeve-tees', 'winterwear', 'sweatshirts'];
const SEED_COLLECTION_SLUGS = ['monsoon-drop', 'calligraphy-capsule', 'anime-capsule'];

function parseFlags(argv: string[]) {
  const flags: Record<string, string | boolean> = {};
  for (const arg of argv) {
    const m = /^--([a-z-]+)(?:=(.*))?$/.exec(arg);
    if (m) flags[m[1]] = m[2] ?? true;
  }
  return flags;
}

function indexShootFiles(dir: string): Map<string, string> {
  const byId = new Map<string, string>();
  for (const name of fs.readdirSync(dir)) {
    if (!/\.(jpe?g|png|webp)$/i.test(name)) continue;
    const m = /_([0-9a-f]{8})_2K/i.exec(name);
    if (!m) continue;
    // The shoot export has one exact duplicate ("… (1).jpg"); keep the first.
    if (!byId.has(m[1])) byId.set(m[1], path.join(dir, name));
  }
  return byId;
}

/** Cloudinary delivery URL capped at a sensible size and auto format/quality. */
function deliveryUrl(secureUrl: string): string {
  return secureUrl.replace('/upload/', '/upload/f_auto,q_auto,c_limit,w_1600/');
}

function buildProductDoc(
  p: ProductDef,
  categoryIds: Map<string, ObjectId>,
  collectionId: ObjectId,
  imageFor: (id: string) => { url: string; publicId: string },
) {
  const toImages = (imgs: { id: string; alt: string }[]): ProductImage[] =>
    imgs.map((img, order) => ({ ...imageFor(img.id), alt: img.alt, order }));

  const variants: Variant[] = p.colorways.flatMap((cw) =>
    SIZES.map((size) => ({
      sku: `VYB-${p.code}-${COLORS[cw.color].code}-${size}`,
      size,
      colorName: COLORS[cw.color].name,
      colorSwatchHex: COLORS[cw.color].hex,
      priceMinor: PRICE_MINOR,
      stock: 0,
      images: toImages(cw.images),
    })),
  );

  const doc = {
    slug: p.slug,
    title: p.title,
    description: p.description,
    status: 'published' as const,
    categoryIds: p.categories.map((s) => categoryIds.get(s)!),
    collectionIds: [collectionId],
    tags: p.tags,
    audience: 'unisex' as const,
    images: toImages(p.colorways.flatMap((c) => c.images)),
    fit: FIT,
    careInstructions: CARE,
    seoTitle: p.title,
    seoDescription: p.seoDescription,
    featured: p.featured,
    fulfillment: 'made_to_order' as const,
    productionLeadTimeDays: LEAD_TIME_DAYS,
    variants,
  };

  // Same validation the admin product form applies, so every imported
  // product can be opened and saved in the admin panel unchanged.
  const check = productInputSchema.safeParse({
    ...doc,
    categoryIds: doc.categoryIds.map(String),
    collectionIds: doc.collectionIds.map(String),
  });
  if (!check.success) {
    throw new Error(
      `${p.slug} fails admin validation:\n${check.error.issues.map((x) => `  ${x.path.join('.')}: ${x.message}`).join('\n')}`,
    );
  }
  return doc;
}

async function main() {
  const flags = parseFlags(process.argv.slice(2));
  const dryRun = Boolean(flags['dry-run']);
  const retire = typeof flags.retire === 'string' ? flags.retire.split(',').map((x) => x.trim()).filter(Boolean) : [];
  const dir = typeof flags.dir === 'string' ? flags.dir : '';
  if (!dir || !fs.existsSync(dir)) throw new Error('Pass --dir="/path/to/VYBE WEBSITE SHOOT"');

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set');
  const dbName = process.env.MONGODB_DB_NAME ?? 'vybe';
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new Error('CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET must be set');
  }
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });

  // Validate the manifest against the files before touching anything.
  const files = indexShootFiles(dir);
  const needed = new Set<string>([
    ...CATEGORIES.map((c) => c.image),
    COLLECTION.image,
    ...PRODUCTS.flatMap((p) => p.colorways.flatMap((c) => c.images.map((i) => i.id))),
  ]);
  const missing = [...needed].filter((id) => !files.has(id));
  if (missing.length) throw new Error(`Shoot files not found for image ids: ${missing.join(', ')}`);
  const unused = [...files.keys()].filter((id) => !needed.has(id));
  if (unused.length) console.warn(`Warning: shoot images not used by any product: ${unused.join(', ')}`);

  // Preflight: validate every product before uploading or deleting anything.
  const fakeIds = new Map(CATEGORIES.map((c) => [c.slug, new ObjectId()]));
  for (const p of PRODUCTS) {
    buildProductDoc(p, fakeIds, new ObjectId(), (id) => ({ url: `https://res.cloudinary.com/x/${id}.jpg`, publicId: id }));
  }

  const host = new URL(uri.replace(/^mongodb(\+srv)?:\/\//, 'http://')).host;
  console.log(`${dryRun ? '[dry run] ' : ''}Importing ${PRODUCTS.length} products into "${dbName}" on ${host}`);

  const client = new MongoClient(uri);
  await client.connect();
  try {
    const db = client.db(dbName);
    const productsCol = db.collection<Product>('products');
    const categoriesCol = db.collection<Category>('categories');
    const collectionsCol = db.collection<ProductCollection>('collections');
    const reviewsCol = db.collection('reviews');

    const demoProducts = await productsCol
      .find({ 'images.publicId': { $regex: '^seed/' } }, { projection: { _id: 1 } })
      .toArray();
    const ourSlugs = PRODUCTS.map((p) => p.slug);
    const otherProducts = await productsCol
      .find(
        { slug: { $nin: ourSlugs }, _id: { $nin: demoProducts.map((p) => p._id) } },
        { projection: { slug: 1, title: 1, status: 1 } },
      )
      .toArray();

    console.log(`Demo products to remove: ${demoProducts.length}`);
    if (otherProducts.length) {
      console.log(`Kept (not demo, not in this import), review these in the admin panel:`);
      for (const p of otherProducts) console.log(`  - ${p.title} (${p.slug}, ${p.status})`);
    }
    if (retire.length) console.log(`Will set to draft: ${retire.join(', ')}`);
    if (dryRun) {
      for (const p of PRODUCTS) {
        const n = p.colorways.reduce((s, c) => s + c.images.length, 0);
        console.log(`  + ${p.title}: ${p.colorways.map((c) => COLORS[c.color].name).join(' / ')}, ${n} images`);
      }
      console.log('[dry run] No changes made.');
      return;
    }

    // 1. Upload images (fixed public IDs → re-runs overwrite, never duplicate).
    const uploaded = new Map<string, { url: string; publicId: string }>();
    async function upload(id: string, folder: string) {
      const existing = uploaded.get(id);
      if (existing) return existing;
      const res = await cloudinary.uploader.upload(files.get(id)!, {
        folder: `${CLOUDINARY_FOLDER}/${folder}`,
        public_id: id,
        overwrite: true,
        unique_filename: false,
        resource_type: 'image',
      });
      const out = { url: deliveryUrl(res.secure_url), publicId: res.public_id };
      uploaded.set(id, out);
      console.log(`  uploaded ${out.publicId}`);
      return out;
    }

    for (const p of PRODUCTS) {
      for (const cw of p.colorways) for (const img of cw.images) await upload(img.id, p.slug);
    }
    for (const c of CATEGORIES) await upload(c.image, 'categories');
    await upload(COLLECTION.image, 'collections');

    const now = new Date();

    // 2. Remove demo catalog.
    if (demoProducts.length) {
      const ids = demoProducts.map((p) => p._id);
      const r = await reviewsCol.deleteMany({ productId: { $in: ids } });
      await productsCol.deleteMany({ _id: { $in: ids } });
      console.log(`Removed ${ids.length} demo products and ${r.deletedCount} of their reviews.`);
    }
    const delCats = await categoriesCol.deleteMany({ slug: { $in: SEED_CATEGORY_SLUGS } });
    const delCols = await collectionsCol.deleteMany({ slug: { $in: SEED_COLLECTION_SLUGS } });
    console.log(`Removed ${delCats.deletedCount} demo categories and ${delCols.deletedCount} demo collections.`);

    if (retire.length) {
      const r = await productsCol.updateMany(
        { slug: { $in: retire, $nin: ourSlugs } },
        { $set: { status: 'draft', featured: false, updatedAt: now } },
      );
      console.log(`Set ${r.modifiedCount} superseded product(s) to draft.`);
    }

    // 3. Categories (parents first so children can reference them).
    const categoryIds = new Map<string, ObjectId>();
    const orderInParent = new Map<string, number>();
    for (const c of CATEGORIES) {
      const parentId = c.parent ? categoryIds.get(c.parent)! : null;
      const key = c.parent ?? 'root';
      const order = orderInParent.get(key) ?? 0;
      orderInParent.set(key, order + 1);
      const res = await categoriesCol.findOneAndUpdate(
        { slug: c.slug },
        {
          $set: {
            name: c.name,
            parentId,
            order,
            description: c.description,
            imageUrl: uploaded.get(c.image)!.url,
            updatedAt: now,
          },
          $setOnInsert: { slug: c.slug, createdAt: now },
        },
        { upsert: true, returnDocument: 'after' },
      );
      categoryIds.set(c.slug, res!._id);
    }
    console.log(`Upserted ${CATEGORIES.length} categories.`);

    // 4. Collection.
    const collection = await collectionsCol.findOneAndUpdate(
      { slug: COLLECTION.slug },
      {
        $set: {
          name: COLLECTION.name,
          description: COLLECTION.description,
          bannerImageUrl: uploaded.get(COLLECTION.image)!.url,
          isActive: true,
          updatedAt: now,
        },
        $setOnInsert: { slug: COLLECTION.slug, startsAt: now, createdAt: now },
      },
      { upsert: true, returnDocument: 'after' },
    );
    const collectionId = collection!._id;

    // 5. Products. createdAt is staggered so "newest" lists them in manifest order.
    for (const [i, p] of PRODUCTS.entries()) {
      const doc = buildProductDoc(p, categoryIds, collectionId, (id) => uploaded.get(id)!);

      const createdAt = new Date(now.getTime() - i * 60_000);
      const { slug: _slug, ...fields } = doc;
      await productsCol.updateOne(
        { slug: p.slug },
        {
          $set: { ...fields, updatedAt: now },
          $setOnInsert: { slug: p.slug, salesCount: 0, createdAt },
        },
        { upsert: true },
      );
      console.log(`  ✓ ${p.title} (${doc.variants.length} variants, ${doc.images.length} images)`);
    }

    console.log('\nDone.');
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
