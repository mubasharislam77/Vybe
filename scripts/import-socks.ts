import './_env';
import fs from 'node:fs';
import path from 'node:path';
import { MongoClient, ObjectId } from 'mongodb';
import { v2 as cloudinary } from 'cloudinary';
import type { Product, Category, ProductCollection, ProductImage, Variant } from '../src/types/domain';
import { productInputSchema } from '../src/lib/validation/product';

/**
 * Imports the socks range (the "Socks" photo folder): 3 designs × their
 * colourways, one product per colourway, linked by `styleGroup` so the
 * product page can offer "More colours".
 *
 *   npm run socks:import -- --dir="/path/to/Socks" [--dry-run]
 *
 * Production: MONGODB_URI='mongodb+srv://…' MONGODB_DB_NAME=vybe npm run socks:import -- --dir=…
 *
 * Idempotent: fixed Cloudinary public IDs (overwrite) and upserts by slug.
 * Stock is set only when a product is first created; re-runs keep whatever
 * stock the admin panel or checkout has since set. Touches nothing outside
 * the slugs below (no deletions).
 */

const PRICE_MINOR = 35000; // PKR 350
const INITIAL_STOCK = 20;
const SIZE = 'Free Size';
const CLOUDINARY_FOLDER = 'vybe/products';

const FIT = 'Crew length. One size: stretches to fit most adult feet.';
const CARE = 'Machine wash cold on a gentle cycle, inside out, or hand wash. Dry flat. Do not tumble dry, bleach or iron.';

interface CategoryDef {
  slug: string;
  name: string;
  description: string;
  parent?: string;
  order: number;
  image: string;
}

const CATEGORIES: CategoryDef[] = [
  {
    slug: 'socks',
    name: 'Socks',
    description: 'Plush, fuzzy crew socks for cold floors and slow mornings. Rs 350 a pair.',
    order: 1,
    image: '627645899',
  },
  {
    slug: 'striped-socks',
    name: 'Stripes',
    parent: 'socks',
    description: 'Fine stripes on a soft, fuzzy knit, finished with a solid heel and toe.',
    order: 0,
    image: '794006255',
  },
  {
    slug: 'snowflake-socks',
    name: 'Snowflake',
    parent: 'socks',
    description: 'A white cuff with a Nordic snowflake band. Winter, distilled.',
    order: 1,
    image: '975414571',
  },
  {
    slug: 'butterfly-socks',
    name: 'Butterfly',
    parent: 'socks',
    description: 'Little white butterflies scattered all over a fluffy knit.',
    order: 2,
    image: '101176008',
  },
  {
    slug: 'daisy-socks',
    name: 'Daisy',
    parent: 'socks',
    description: 'Hand-drawn white daisies, each with a fluffy centre, on a cloud-soft knit.',
    order: 3,
    image: '1000529561',
  },
];

const COLLECTION = {
  slug: 'the-sock-drawer',
  name: 'The Sock Drawer',
  description: 'Fuzzy crew socks in fourteen colours across three designs. Mix them, gift them, wear odd pairs on purpose.',
  image: '326249468',
};

interface DesignDef {
  group: string;
  code: string;
  /** "{Colour} {name}" becomes the product title. */
  name: string;
  category: string;
  tags: string[];
  intro: string;
  details: string[];
  /** `justIn` colourways get the "just-in" tag (the homepage badges them). */
  colorways: { color: string; hex: string; code: string; images: string[]; justIn?: boolean }[];
}

/**
 * Image ids are the first number in each file name. Per colourway the order
 * is: cosy flat-lay (lead), plain studio shot, close-up of the knit.
 */
const DESIGNS: DesignDef[] = [
  {
    group: 'striped-socks',
    code: 'STR',
    name: 'Striped Socks',
    category: 'striped-socks',
    tags: ['socks', 'stripes', 'fuzzy', 'winter'],
    intro: 'Fine white stripes over a soft, fuzzy knit, with a solid heel, toe and cuff in the same colour.',
    details: ['Fluffy, fuzzy knit', 'Contrast heel, toe and cuff', 'Crew length', 'One size fits most adult feet'],
    colorways: [
      { color: 'Mustard', hex: '#C9962B', code: 'MUS', images: ['794006255', '268975711', '239059941'] },
      { color: 'Brown', hex: '#4A2C22', code: 'BRN', images: ['686835362', '238699251', '211908921', '437161540'] },
      { color: 'Peach', hex: '#E8A08A', code: 'PCH', images: ['940151887', '397497806', '836435877'] },
      { color: 'Black', hex: '#1C1C1C', code: 'BLK', images: ['1055838804', '33940214', '68735467'] },
      { color: 'Burgundy', hex: '#7A1F2B', code: 'BUR', images: ['602620417', '927102891', '125296052', '334880602'] },
    ],
  },
  {
    group: 'snowflake-socks',
    code: 'SNW',
    name: 'Snowflake Socks',
    category: 'snowflake-socks',
    tags: ['socks', 'snowflake', 'fuzzy', 'winter'],
    intro: 'A bright white cuff with a Nordic snowflake band, on a plush, fuzzy knit.',
    details: ['Fluffy, fuzzy knit', 'Snowflake jacquard cuff', 'Crew length', 'One size fits most adult feet'],
    colorways: [
      { color: 'Black', hex: '#1C1C1C', code: 'BLK', images: ['975414571', '115370880', '286651133'] },
      { color: 'Burgundy', hex: '#8E1C2A', code: 'BUR', images: ['110395795', '173919347', '226172106'] },
      { color: 'Pink', hex: '#D98A7E', code: 'PNK', images: ['25796065', '693795543', '668794119'] },
      { color: 'Mustard', hex: '#C08A2E', code: 'MUS', images: ['740264465', '734594023', '802399448'] },
      { color: 'Lavender', hex: '#A98BD6', code: 'LAV', images: ['1000529222', '1000529224', '1000529223'], justIn: true },
    ],
  },
  {
    group: 'butterfly-socks',
    code: 'BFY',
    name: 'Butterfly Socks',
    category: 'butterfly-socks',
    tags: ['socks', 'butterfly', 'fuzzy', 'winter'],
    intro: 'Little white butterflies scattered all over a fluffy, fuzzy knit.',
    details: ['Fluffy, fuzzy knit', 'All-over butterfly pattern', 'Crew length', 'One size fits most adult feet'],
    colorways: [
      { color: 'Black', hex: '#1C1C1C', code: 'BLK', images: ['382736844', '996004675', '415358537'] },
      { color: 'Pink', hex: '#DD8F86', code: 'PNK', images: ['627645899', '1023147082', '848059023'] },
      { color: 'Navy', hex: '#1F2A44', code: 'NVY', images: ['101176008', '778927239', '204048151'] },
      { color: 'Mustard', hex: '#B88A30', code: 'MUS', images: ['326249468', '228102030', '747627362'] },
      { color: 'Grey', hex: '#8E9AAB', code: 'GRY', images: ['392313828', '865161489', '139044150'] },
    ],
  },
  {
    group: 'daisy-socks',
    code: 'DSY',
    name: 'Daisy Socks',
    category: 'daisy-socks',
    tags: ['socks', 'daisy', 'floral', 'fuzzy', 'winter'],
    intro: 'Hand-drawn white daisies, each with a fluffy centre, all over a cloud-soft knit.',
    details: ['Ultra-soft, fluffy knit', 'All-over daisy pattern', 'Crew length', 'One size fits most adult feet'],
    colorways: [
      { color: 'Black', hex: '#1C1C1C', code: 'BLK', images: ['1000529561', '1000529560'], justIn: true },
      { color: 'Caramel', hex: '#B47B2C', code: 'CRL', images: ['1000529563', '1000529564'], justIn: true },
      { color: 'Denim', hex: '#5B6F94', code: 'DNM', images: ['1000529356', '1000529357'], justIn: true },
    ],
  },
];

const SHOT = ['on a cream knit blanket with a mug of tea', 'laid flat', 'close-up of the fuzzy knit'];
/** The later drops were shot worn, with a feature close-up. */
const SHOT_WORN = ['worn, styled with a mug and plants', 'close-up of the knit and cuff', 'detail of the fluffy knit'];

interface ProductPlan {
  slug: string;
  title: string;
  design: DesignDef;
  colorway: DesignDef['colorways'][number];
  createdOffset: number;
}

function plans(): ProductPlan[] {
  const out: ProductPlan[] = [];
  let i = 0;
  // Interleave designs so "newest" shows a mix rather than five stripes in a row.
  const maxColours = Math.max(...DESIGNS.map((d) => d.colorways.length));
  for (let c = 0; c < maxColours; c++) {
    for (const d of DESIGNS) {
      const cw = d.colorways[c];
      if (!cw) continue;
      out.push({
        slug: `${cw.color.toLowerCase()}-${d.group}`,
        title: `${cw.color} ${d.name}`,
        design: d,
        colorway: cw,
        createdOffset: i++,
      });
    }
  }
  return out;
}

function parseFlags(argv: string[]) {
  const flags: Record<string, string | boolean> = {};
  for (const arg of argv) {
    const m = /^--([a-z-]+)(?:=(.*))?$/.exec(arg);
    if (m) flags[m[1]] = m[2] ?? true;
  }
  return flags;
}

function indexFiles(dir: string): Map<string, string> {
  const byId = new Map<string, string>();
  for (const name of fs.readdirSync(dir)) {
    // First shoot: "<id>_<seq>.jpg"; later drops: "<id>.png".
    const m = /^(\d+)(?:_\d+)?\.(jpe?g|png|webp)$/i.exec(name);
    if (m && !byId.has(m[1])) byId.set(m[1], path.join(dir, name));
  }
  return byId;
}

function deliveryUrl(secureUrl: string): string {
  return secureUrl.replace('/upload/', '/upload/f_auto,q_auto,c_limit,w_1400/');
}

function buildDoc(
  plan: ProductPlan,
  categoryIds: Map<string, ObjectId>,
  collectionId: ObjectId,
  imageFor: (id: string) => { url: string; publicId: string },
  existingStock: number | undefined,
) {
  const { design: d, colorway: cw } = plan;
  const images: ProductImage[] = cw.images.map((id, order) => ({
    ...imageFor(id),
    alt: `${plan.title}, ${(cw.justIn ? SHOT_WORN : SHOT)[Math.min(order, SHOT.length - 1)]}`,
    order,
  }));
  const variant: Variant = {
    sku: `VYB-${d.code}-${cw.code}-FS`,
    size: SIZE,
    colorName: cw.color,
    colorSwatchHex: cw.hex,
    priceMinor: PRICE_MINOR,
    stock: existingStock ?? INITIAL_STOCK,
    images,
  };
  const otherColours = d.colorways.filter((c) => c.color !== cw.color).map((c) => c.color);
  const description = [
    d.intro,
    '',
    ...d.details.map((x) => `• ${x}`),
    '',
    `Also in ${otherColours.slice(0, -1).join(', ')} and ${otherColours.at(-1)}.`,
  ].join('\n');

  const doc = {
    slug: plan.slug,
    title: plan.title,
    description,
    status: 'published' as const,
    categoryIds: [categoryIds.get('socks')!, categoryIds.get(d.category)!],
    collectionIds: [collectionId],
    tags: cw.justIn ? [...d.tags, 'just-in'] : d.tags,
    styleGroup: d.group,
    audience: 'unisex' as const,
    images,
    fit: FIT,
    careInstructions: CARE,
    seoTitle: plan.title,
    seoDescription: `${plan.title}: ${d.intro.charAt(0).toLowerCase()}${d.intro.slice(1)} Rs 350 a pair.`.slice(0, 160),
    featured: false,
    fulfillment: 'ready_stock' as const,
    variants: [variant],
  };

  const check = productInputSchema.safeParse({
    ...doc,
    categoryIds: doc.categoryIds.map(String),
    collectionIds: doc.collectionIds.map(String),
  });
  if (!check.success) {
    throw new Error(`${plan.slug} fails admin validation:\n${check.error.issues.map((x) => `  ${x.path.join('.')}: ${x.message}`).join('\n')}`);
  }
  return doc;
}

async function main() {
  const flags = parseFlags(process.argv.slice(2));
  const dryRun = Boolean(flags['dry-run']);
  const dir = typeof flags.dir === 'string' ? flags.dir : '';
  if (!dir || !fs.existsSync(dir)) throw new Error('Pass --dir="/path/to/Socks"');

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set');
  const dbName = process.env.MONGODB_DB_NAME ?? 'vybe';
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new Error('CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET must be set');
  }
  cloudinary.config({ cloud_name: CLOUDINARY_CLOUD_NAME, api_key: CLOUDINARY_API_KEY, api_secret: CLOUDINARY_API_SECRET, secure: true });

  const files = indexFiles(dir);
  const all = plans();
  const needed = new Set([...CATEGORIES.map((c) => c.image), COLLECTION.image, ...all.flatMap((p) => p.colorway.images)]);
  const missing = [...needed].filter((id) => !files.has(id));
  if (missing.length) throw new Error(`Files not found for image ids: ${missing.join(', ')}`);
  const unused = [...files.keys()].filter((id) => !needed.has(id));
  if (unused.length) console.warn(`Warning: images not used by any product: ${unused.join(', ')}`);
  const slugs = new Set(all.map((p) => p.slug));
  if (slugs.size !== all.length) throw new Error('Duplicate product slugs in manifest');

  // Preflight validation before uploading anything.
  const fakeCats = new Map(CATEGORIES.map((c) => [c.slug, new ObjectId()]));
  for (const p of all) buildDoc(p, fakeCats, new ObjectId(), (id) => ({ url: `https://res.cloudinary.com/x/${id}.jpg`, publicId: id }), undefined);

  const host = new URL(uri.replace(/^mongodb(\+srv)?:\/\//, 'http://')).host;
  console.log(`${dryRun ? '[dry run] ' : ''}Importing ${all.length} sock products into "${dbName}" on ${host}`);
  if (dryRun) {
    for (const p of all) console.log(`  + ${p.title} (${p.slug}): ${p.colorway.images.length} images`);
    console.log('[dry run] No changes made.');
    return;
  }

  const client = new MongoClient(uri);
  await client.connect();
  try {
    const db = client.db(dbName);
    const productsCol = db.collection<Product>('products');
    const categoriesCol = db.collection<Category>('categories');
    const collectionsCol = db.collection<ProductCollection>('collections');

    const uploaded = new Map<string, { url: string; publicId: string }>();
    async function upload(id: string, folder: string) {
      const hit = uploaded.get(id);
      if (hit) return hit;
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
    for (const p of all) for (const id of p.colorway.images) await upload(id, p.slug);
    for (const c of CATEGORIES) await upload(c.image, 'categories');
    await upload(COLLECTION.image, 'collections');

    const now = new Date();
    const categoryIds = new Map<string, ObjectId>();
    for (const c of CATEGORIES) {
      const res = await categoriesCol.findOneAndUpdate(
        { slug: c.slug },
        {
          $set: {
            name: c.name,
            parentId: c.parent ? categoryIds.get(c.parent)! : null,
            order: c.order,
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

    for (const p of all) {
      const existing = await productsCol.findOne({ slug: p.slug }, { projection: { variants: 1 } });
      const sku = `VYB-${p.design.code}-${p.colorway.code}-FS`;
      const existingStock = existing?.variants.find((v) => v.sku === sku)?.stock;
      const doc = buildDoc(p, categoryIds, collection!._id, (id) => uploaded.get(id)!, existingStock);
      const { slug: _slug, ...fields } = doc;
      await productsCol.updateOne(
        { slug: p.slug },
        {
          $set: { ...fields, updatedAt: now },
          $setOnInsert: { slug: p.slug, salesCount: 0, createdAt: new Date(now.getTime() - p.createdOffset * 60_000) },
        },
        { upsert: true },
      );
      console.log(`  ✓ ${p.title} (stock ${doc.variants[0].stock}${existing ? ', kept' : ', new'})`);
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
