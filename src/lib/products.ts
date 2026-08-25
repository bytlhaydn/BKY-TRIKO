import "server-only";

import { cache } from "react";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/dal";
import { toNumber } from "@/lib/money";

/**
 * Giriş yapmış kullanıcının favori ürün kimlikleri.
 *
 * React cache ile sarmalı: sayfadaki her ürün kartı bunu çağırsa da istek
 * başına tek sorgu çalışır, kartlara prop taşımaya gerek kalmaz.
 */
export const getFavoriteProductIds = cache(async (): Promise<Set<string>> => {
  const user = await getCurrentUser();
  if (!user) return new Set();

  const favorites = await prisma.favorite.findMany({
    where: { userId: user.id },
    select: { productId: true },
  });

  return new Set(favorites.map((favorite) => favorite.productId));
});

/**
 * Vitrindeki ürün listeleri için ortak veri şekli.
 *
 * Decimal alanlar burada number'a çevriliyor: Prisma'nın Decimal nesnesi
 * client component'e prop olarak geçirilemiyor (serialize edilemez).
 */

const listSelect = {
  id: true,
  name: true,
  slug: true,
  basePrice: true,
  comparePrice: true,
  isFeatured: true,
  images: {
    orderBy: { sortOrder: "asc" },
    take: 2,
    select: { url: true, alt: true },
  },
  category: { select: { name: true, slug: true } },
  variants: {
    where: { isActive: true },
    select: { id: true, color: true, colorHex: true, stock: true, size: true },
  },
} as const;

type RawListProduct = Awaited<
  ReturnType<typeof prisma.product.findMany<{ select: typeof listSelect }>>
>[number];

export type ProductListItem = ReturnType<typeof shapeListProduct>;

function shapeListProduct(product: RawListProduct) {
  // Aynı renk birden çok bedende var; swatch için tekilleştiriyoruz.
  const colors = Array.from(
    new Map(
      product.variants.map((variant) => [
        variant.color,
        { name: variant.color, hex: variant.colorHex },
      ]),
    ).values(),
  );

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: toNumber(product.basePrice),
    comparePrice: product.comparePrice ? toNumber(product.comparePrice) : null,
    isFeatured: product.isFeatured,
    images: product.images,
    category: product.category,
    colors,
    totalStock: product.variants.reduce((sum, v) => sum + v.stock, 0),
  };
}

export type ProductSort = "yeni" | "artan-fiyat" | "azalan-fiyat";

function orderByFor(sort: ProductSort) {
  switch (sort) {
    case "artan-fiyat":
      return { basePrice: "asc" } as const;
    case "azalan-fiyat":
      return { basePrice: "desc" } as const;
    default:
      return { createdAt: "desc" } as const;
  }
}

export async function getFeaturedProducts(limit = 8) {
  const products = await prisma.product.findMany({
    where: { isActive: true, isFeatured: true },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: listSelect,
  });
  return products.map(shapeListProduct);
}

export async function getProducts(options: {
  categorySlug?: string;
  search?: string;
  sort?: ProductSort;
  page?: number;
  perPage?: number;
  sizes?: string[];
  colors?: string[];
  minPrice?: number;
  maxPrice?: number;
} = {}) {
  const {
    categorySlug,
    search,
    sort = "yeni",
    page = 1,
    perPage = 12,
    sizes = [],
    colors = [],
    minPrice,
    maxPrice,
  } = options;

  // Beden ve renk birbirinden bağımsız facet: "M ve Yeşil" seçilince ürünün
  // M olan BİR varyantı ve Yeşil olan BAŞKA bir varyantı olması yeterli,
  // aynı satırda ikisi birden olması şart değil. Bu yüzden iki ayrı
  // `variants.some` koşulu var - aynı where objesinde `variants` anahtarını
  // iki kez yazmak birbirini ezerdi, o yüzden AND dizisinde tutuluyor.
  const andConditions = [
    ...(sizes.length > 0
      ? [{ variants: { some: { isActive: true, size: { in: sizes } } } }]
      : []),
    ...(colors.length > 0
      ? [{ variants: { some: { isActive: true, color: { in: colors } } } }]
      : []),
    ...(minPrice !== undefined ? [{ basePrice: { gte: minPrice } }] : []),
    ...(maxPrice !== undefined ? [{ basePrice: { lte: maxPrice } }] : []),
  ];

  const where = {
    isActive: true,
    ...(categorySlug ? { category: { slug: categorySlug } } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { description: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(andConditions.length > 0 ? { AND: andConditions } : {}),
  };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: orderByFor(sort),
      skip: (page - 1) * perPage,
      take: perPage,
      select: listSelect,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    products: products.map(shapeListProduct),
    total,
    page,
    perPage,
    pageCount: Math.max(1, Math.ceil(total / perPage)),
  };
}

/** Filtre panelinde gösterilecek seçenekler: mevcut kataloğa göre değişir. */
export async function getFilterOptions(categorySlug?: string) {
  const variants = await prisma.productVariant.findMany({
    where: {
      isActive: true,
      product: {
        isActive: true,
        ...(categorySlug ? { category: { slug: categorySlug } } : {}),
      },
    },
    select: { size: true, color: true, colorHex: true },
  });

  const sizes = Array.from(new Set(variants.map((v) => v.size))).sort();
  const colors = Array.from(
    new Map(variants.map((v) => [v.color, { name: v.color, hex: v.colorHex }])).values(),
  );

  return { sizes, colors };
}

export async function getProductBySlug(slug: string) {
  const product = await prisma.product.findFirst({
    where: { slug, isActive: true },
    include: {
      category: { select: { name: true, slug: true } },
      images: { orderBy: { sortOrder: "asc" } },
      variants: {
        where: { isActive: true },
        orderBy: [{ color: "asc" }, { size: "asc" }],
      },
    },
  });

  if (!product) return null;

  return {
    ...product,
    basePrice: toNumber(product.basePrice),
    comparePrice: product.comparePrice ? toNumber(product.comparePrice) : null,
    variants: product.variants.map((variant) => ({
      id: variant.id,
      size: variant.size,
      color: variant.color,
      colorHex: variant.colorHex,
      stock: variant.stock,
      price: toNumber(variant.priceOverride ?? product.basePrice),
    })),
  };
}

export type ProductDetail = NonNullable<
  Awaited<ReturnType<typeof getProductBySlug>>
>;

export async function getRelatedProducts(
  categorySlug: string | undefined,
  excludeId: string,
  limit = 4,
) {
  if (!categorySlug) return [];
  const products = await prisma.product.findMany({
    where: {
      isActive: true,
      id: { not: excludeId },
      category: { slug: categorySlug },
    },
    take: limit,
    select: listSelect,
  });
  return products.map(shapeListProduct);
}
