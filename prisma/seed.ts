import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const PLACEHOLDER = "/images/placeholder-product.svg";

type SeedVariant = {
  size: string;
  color: string;
  colorHex: string;
  stock: number;
};

type SeedProduct = {
  name: string;
  slug: string;
  description: string;
  categorySlug: string;
  basePrice: number;
  comparePrice?: number;
  material: string;
  careInstructions: string;
  modelInfo: string;
  isFeatured?: boolean;
  variants: SeedVariant[];
};

/** Beden × renk matrisini tek tek yazmamak için yardımcı */
function matrix(
  sizes: string[],
  colors: { name: string; hex: string }[],
  stockPerVariant = 12,
): SeedVariant[] {
  return colors.flatMap((color) =>
    sizes.map((size) => ({
      size,
      color: color.name,
      colorHex: color.hex,
      stock: stockPerVariant,
    })),
  );
}

const EKRU = { name: "Ekru", hex: "#EDE6D6" };
const ANTRASIT = { name: "Antrasit", hex: "#3A3D42" };
const CAMEL = { name: "Camel", hex: "#B08968" };

const categories = [
  { name: "Kazak", slug: "kazak", description: "Boğazlı, bisiklet ve V yaka kazak modelleri", sortOrder: 1 },
  { name: "Hırka", slug: "hirka", description: "Düğmeli ve fermuarlı hırkalar", sortOrder: 2 },
  { name: "Yelek", slug: "yelek", description: "Triko yelek modelleri", sortOrder: 3 },
  { name: "Elbise", slug: "elbise", description: "Triko elbise ve tunikler", sortOrder: 4 },
];

const products: SeedProduct[] = [
  {
    name: "Kaşkorse Boğazlı Kazak",
    slug: "kaskorse-bogazli-kazak",
    description:
      "Yumuşak dokulu kaşkorse örgü, boğazlı yaka ve hafif salaş kesim. Günlük kullanımda rahat, şık duruşunu koruyan bir kazak.",
    categorySlug: "kazak",
    basePrice: 1249.9,
    comparePrice: 1599.9,
    material: "%60 Akrilik, %30 Yün, %10 Elastan",
    careInstructions: "30°C hassas yıkama, ütü yapmayın, kuru temizlemeye uygundur.",
    modelInfo: "Model 1.74 boyunda ve M beden giymektedir.",
    isFeatured: true,
    variants: matrix(["S", "M", "L", "XL"], [EKRU, ANTRASIT]),
  },
  {
    name: "Yün Karışımlı V Yaka Kazak",
    slug: "yun-karisimli-v-yaka-kazak",
    description:
      "İnce örgü V yaka kazak. Gömlek üzerine katmanlı kullanım için ideal, dökümlü ve hafif.",
    categorySlug: "kazak",
    basePrice: 1099.9,
    material: "%50 Yün, %50 Akrilik",
    careInstructions: "Elde yıkama önerilir, düz zeminde kurutun.",
    modelInfo: "Model 1.78 boyunda ve L beden giymektedir.",
    isFeatured: true,
    variants: matrix(["M", "L", "XL"], [ANTRASIT, EKRU]),
  },
  {
    name: "Düğmeli Uzun Hırka",
    slug: "dugmeli-uzun-hirka",
    description:
      "Diz üstü boyda, cepli ve düğmeli uzun hırka. Kalın örgü yapısıyla soğuk günler için tasarlandı.",
    categorySlug: "hirka",
    basePrice: 1699.9,
    comparePrice: 1999.9,
    material: "%70 Akrilik, %30 Yün",
    careInstructions: "30°C hassas yıkama, sıkmayın.",
    modelInfo: "Model 1.70 boyunda ve S beden giymektedir.",
    isFeatured: true,
    variants: matrix(["S", "M", "L"], [EKRU, ANTRASIT], 8),
  },
  {
    name: "Fermuarlı Yakalı Hırka",
    slug: "fermuarli-yakali-hirka",
    description: "Dik yaka ve tam boy fermuar detaylı, sade ve fonksiyonel hırka.",
    categorySlug: "hirka",
    basePrice: 1449.9,
    material: "%100 Akrilik",
    careInstructions: "30°C makinede yıkanabilir.",
    modelInfo: "Model 1.80 boyunda ve L beden giymektedir.",
    variants: matrix(["M", "L", "XL"], [ANTRASIT]),
  },
  {
    name: "Örgü Detaylı Triko Yelek",
    slug: "orgu-detayli-triko-yelek",
    description:
      "Saç örgü desenli, V yaka triko yelek. Tek başına veya gömlek üzerine kullanılabilir.",
    categorySlug: "yelek",
    basePrice: 849.9,
    material: "%65 Akrilik, %35 Pamuk",
    careInstructions: "Elde yıkama, düz kurutma.",
    modelInfo: "Model 1.72 boyunda ve M beden giymektedir.",
    isFeatured: true,
    variants: matrix(["S", "M", "L"], [EKRU, CAMEL], 10),
  },
  {
    name: "Boğazlı Triko Elbise",
    slug: "bogazli-triko-elbise",
    description:
      "Vücuda oturan kesim, boğazlı yaka ve midi boy. Kaşkorse dokusuyla gün boyu konfor.",
    categorySlug: "elbise",
    basePrice: 1599.9,
    material: "%55 Viskon, %45 Polyester",
    careInstructions: "30°C hassas yıkama, tersten ütüleyin.",
    modelInfo: "Model 1.75 boyunda ve S beden giymektedir.",
    variants: matrix(["S", "M", "L"], [ANTRASIT, CAMEL], 6),
  },
];

async function main() {
  console.log("Seed başlıyor...");

  // --- Admin kullanıcı ---
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "Admin1234";
  const admin = await prisma.user.upsert({
    where: { email: "admin@bkytriko.com" },
    update: {},
    create: {
      email: "admin@bkytriko.com",
      name: "BKY Yönetici",
      role: "ADMIN",
      passwordHash: await bcrypt.hash(adminPassword, 12),
      emailVerified: new Date(),
    },
  });
  console.log(`  Admin hazır: ${admin.email} / ${adminPassword}`);

  // --- Örnek müşteri ---
  await prisma.user.upsert({
    where: { email: "musteri@example.com" },
    update: {},
    create: {
      email: "musteri@example.com",
      name: "Deneme Müşteri",
      phone: "05321234567",
      role: "CUSTOMER",
      passwordHash: await bcrypt.hash("Musteri1234", 12),
      emailVerified: new Date(),
    },
  });

  // --- Kategoriler ---
  const categoryIds = new Map<string, string>();
  for (const category of categories) {
    const saved = await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, sortOrder: category.sortOrder },
      create: category,
    });
    categoryIds.set(category.slug, saved.id);
  }
  console.log(`  ${categories.length} kategori hazır`);

  // --- Ürünler ve varyantlar ---
  for (const product of products) {
    const { variants, categorySlug, ...productData } = product;

    const saved = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: {
        ...productData,
        categoryId: categoryIds.get(categorySlug),
        metaTitle: `${product.name} | BKY Triko`,
        metaDescription: product.description.slice(0, 155),
        images: {
          create: [
            { url: PLACEHOLDER, alt: product.name, sortOrder: 0 },
            { url: PLACEHOLDER, alt: `${product.name} detay`, sortOrder: 1 },
          ],
        },
      },
    });

    for (const variant of variants) {
      const sku = `${product.slug.toUpperCase().replace(/-/g, "").slice(0, 10)}-${variant.size}-${variant.color.toUpperCase().slice(0, 3)}`;
      await prisma.productVariant.upsert({
        where: {
          productId_size_color: {
            productId: saved.id,
            size: variant.size,
            color: variant.color,
          },
        },
        update: { stock: variant.stock },
        create: {
          productId: saved.id,
          size: variant.size,
          color: variant.color,
          colorHex: variant.colorHex,
          sku,
          stock: variant.stock,
        },
      });
    }
  }
  console.log(`  ${products.length} ürün ve varyantları hazır`);

  // --- Kupon ---
  await prisma.coupon.upsert({
    where: { code: "HOSGELDIN10" },
    update: {},
    create: {
      code: "HOSGELDIN10",
      type: "PERCENTAGE",
      value: 10,
      minOrderAmount: 500,
      maxDiscount: 300,
      usageLimit: 1000,
      perUserLimit: 1,
      isActive: true,
    },
  });

  // --- Mağaza ayarları ---
  const settings = [
    { key: "free_shipping_threshold", value: "1500" },
    { key: "default_shipping_cost", value: "99.90" },
    { key: "store_phone", value: "0850 000 00 00" },
    { key: "store_email", value: "info@bkytriko.com" },
  ];
  for (const setting of settings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  console.log("Seed tamamlandı.");
}

main()
  .catch((error) => {
    console.error("Seed hatası:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
