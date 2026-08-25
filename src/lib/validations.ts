import { z } from "zod";

// ---------------------------------------------------------------------------
// Ortak alanlar
// ---------------------------------------------------------------------------

/** 5xx xxx xx xx / 0 5xx ... / +90 5xx ... hepsini kabul eder */
export const phoneSchema = z
  .string()
  .trim()
  .regex(
    /^(\+90|0)?\s?5\d{2}\s?\d{3}\s?\d{2}\s?\d{2}$/,
    "Geçerli bir cep telefonu girin (örn. 0532 123 45 67)",
  );

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Geçerli bir e-posta adresi girin"));

/** TCKN algoritmik doğrulama - e-fatura reddi almamak için */
export const identityNumberSchema = z
  .string()
  .trim()
  .regex(/^\d{11}$/, "TC Kimlik No 11 haneli olmalı")
  .refine((value) => {
    if (value[0] === "0") return false;
    const d = value.split("").map(Number);
    const oddSum = d[0] + d[2] + d[4] + d[6] + d[8];
    const evenSum = d[1] + d[3] + d[5] + d[7];
    const tenth = (oddSum * 7 - evenSum) % 10;
    const eleventh = d.slice(0, 10).reduce((a, b) => a + b, 0) % 10;
    return tenth === d[9] && eleventh === d[10];
  }, "TC Kimlik No geçersiz");

export const taxNumberSchema = z
  .string()
  .trim()
  .regex(/^\d{10}$/, "Vergi No 10 haneli olmalı");

/**
 * Görsel adresi: ya tam bir URL (dış kaynak) ya da site içi göreli yol.
 * Panelden yüklenen dosyalar "/uploads/..." biçiminde geldiği için yalnızca
 * mutlak URL kabul etmek yüklenen görselleri reddederdi.
 */
export const imageUrlSchema = z.union([
  z.url(),
  z
    .string()
    .trim()
    .regex(/^\/[^\s]*$/, "Görsel adresi geçersiz"),
]);

// ---------------------------------------------------------------------------
// Kimlik doğrulama
// ---------------------------------------------------------------------------

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Şifre girin"),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Ad soyad en az 2 karakter olmalı"),
    email: emailSchema,
    phone: z.union([phoneSchema, z.literal("")]).optional(),
    password: z
      .string()
      .min(8, "Şifre en az 8 karakter olmalı")
      .regex(/[a-zA-Z]/, "Şifre en az bir harf içermeli")
      .regex(/[0-9]/, "Şifre en az bir rakam içermeli"),
    passwordConfirm: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: "Şifreler eşleşmiyor",
    path: ["passwordConfirm"],
  });

const passwordSchema = z
  .string()
  .min(8, "Şifre en az 8 karakter olmalı")
  .regex(/[a-zA-Z]/, "Şifre en az bir harf içermeli")
  .regex(/[0-9]/, "Şifre en az bir rakam içermeli");

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "Geçersiz bağlantı"),
    password: passwordSchema,
    passwordConfirm: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: "Şifreler eşleşmiyor",
    path: ["passwordConfirm"],
  });

// ---------------------------------------------------------------------------
// Adres
// ---------------------------------------------------------------------------

export const addressSchema = z.object({
  title: z.string().trim().min(1, "Adres başlığı girin"),
  fullName: z.string().trim().min(2, "Ad soyad girin"),
  phone: phoneSchema,
  city: z.string().trim().min(1, "İl seçin"),
  district: z.string().trim().min(1, "İlçe girin"),
  neighborhood: z.string().trim().optional(),
  addressLine: z.string().trim().min(10, "Açık adres en az 10 karakter olmalı"),
  postalCode: z
    .union([
      z.string().trim().regex(/^\d{5}$/, "Posta kodu 5 haneli olmalı"),
      z.literal(""),
    ])
    .optional(),
  isDefault: z.boolean().default(false),
});

// ---------------------------------------------------------------------------
// Ürün yönetimi (admin)
// ---------------------------------------------------------------------------

export const variantSchema = z.object({
  id: z.string().optional(),
  size: z.string().trim().min(1, "Beden girin"),
  color: z.string().trim().min(1, "Renk girin"),
  colorHex: z
    .union([
      z.string().regex(/^#[0-9a-fA-F]{6}$/, "Renk kodu #RRGGBB biçiminde olmalı"),
      z.literal(""),
    ])
    .optional(),
  sku: z.string().trim().min(1, "Stok kodu girin"),
  stock: z.coerce.number().int().min(0, "Stok negatif olamaz"),
  priceOverride: z.coerce.number().positive().nullish(),
  isActive: z.boolean().default(true),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Ürün adı girin"),
  slug: z.string().trim().optional(),
  description: z.string().trim().optional(),
  categoryId: z.string().nullish(),
  basePrice: z.coerce.number().positive("Fiyat sıfırdan büyük olmalı"),
  comparePrice: z.coerce.number().positive().nullish(),
  material: z.string().trim().optional(),
  careInstructions: z.string().trim().optional(),
  modelInfo: z.string().trim().optional(),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  metaTitle: z.string().trim().optional(),
  metaDescription: z.string().trim().optional(),
  images: z.array(imageUrlSchema).default([]),
  variants: z.array(variantSchema).min(1, "En az bir varyant eklemelisiniz"),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Kategori adı girin"),
  slug: z.string().trim().optional(),
  description: z.string().trim().optional(),
  imageUrl: z.union([imageUrlSchema, z.literal("")]).optional(),
  parentId: z.string().nullish(),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const couponSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .min(3, "Kupon kodu en az 3 karakter olmalı")
      .regex(/^[A-Z0-9]+$/, "Kupon kodu sadece harf ve rakam içerebilir"),
    type: z.enum(["PERCENTAGE", "FIXED"]),
    value: z.coerce.number().positive("İndirim değeri sıfırdan büyük olmalı"),
    minOrderAmount: z.coerce.number().min(0).nullish(),
    maxDiscount: z.coerce.number().positive().nullish(),
    usageLimit: z.coerce.number().int().positive().nullish(),
    perUserLimit: z.coerce.number().int().positive().nullish(),
    startsAt: z.coerce.date().nullish(),
    endsAt: z.coerce.date().nullish(),
    isActive: z.boolean().default(true),
  })
  .refine((data) => data.type !== "PERCENTAGE" || data.value <= 100, {
    message: "Yüzde indirim 100 değerini aşamaz",
    path: ["value"],
  })
  .refine(
    (data) => !data.startsAt || !data.endsAt || data.startsAt < data.endsAt,
    { message: "Bitiş tarihi başlangıçtan sonra olmalı", path: ["endsAt"] },
  );

// ---------------------------------------------------------------------------
// Sepet & sipariş
// ---------------------------------------------------------------------------

export const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.coerce.number().int().min(1, "Puan seçin").max(5),
  comment: z.string().trim().max(1000, "Yorum en fazla 1000 karakter olabilir").optional(),
});

export const addToCartSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.coerce
    .number()
    .int()
    .min(1)
    .max(10, "Tek seferde en fazla 10 adet eklenebilir"),
});

export const checkoutSchema = z
  .object({
    email: emailSchema,
    phone: phoneSchema,

    shippingFullName: z.string().trim().min(2, "Ad soyad girin"),
    shippingCity: z.string().trim().min(1, "İl seçin"),
    shippingDistrict: z.string().trim().min(1, "İlçe girin"),
    shippingAddress: z.string().trim().min(10, "Açık adres girin"),
    shippingPostalCode: z.string().trim().optional(),

    invoiceType: z.enum(["INDIVIDUAL", "CORPORATE"]).default("INDIVIDUAL"),
    billingSameAsShipping: z.boolean().default(true),
    billingFullName: z.string().trim().optional(),
    billingAddress: z.string().trim().optional(),
    billingCity: z.string().trim().optional(),
    billingDistrict: z.string().trim().optional(),

    identityNumber: z.string().trim().optional(),
    taxNumber: z.string().trim().optional(),
    taxOffice: z.string().trim().optional(),
    companyName: z.string().trim().optional(),

    couponCode: z.string().trim().optional(),
    customerNote: z.string().trim().max(500).optional(),

    // Mesafeli satış mevzuatı gereği onay zorunlu
    acceptTerms: z
      .boolean()
      .refine((v) => v === true, "Mesafeli satış sözleşmesini onaylamalısınız"),
  })
  .superRefine((data, ctx) => {
    if (data.invoiceType === "CORPORATE") {
      if (!data.companyName) {
        ctx.addIssue({
          code: "custom",
          path: ["companyName"],
          message: "Şirket adı zorunlu",
        });
      }
      if (!data.taxOffice) {
        ctx.addIssue({
          code: "custom",
          path: ["taxOffice"],
          message: "Vergi dairesi zorunlu",
        });
      }
      if (!taxNumberSchema.safeParse(data.taxNumber ?? "").success) {
        ctx.addIssue({
          code: "custom",
          path: ["taxNumber"],
          message: "Geçerli bir vergi numarası girin",
        });
      }
    }

    if (!data.billingSameAsShipping) {
      if (!data.billingAddress) {
        ctx.addIssue({
          code: "custom",
          path: ["billingAddress"],
          message: "Fatura adresi zorunlu",
        });
      }
      if (!data.billingCity) {
        ctx.addIssue({
          code: "custom",
          path: ["billingCity"],
          message: "Fatura ili zorunlu",
        });
      }
    }
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type AddressInput = z.infer<typeof addressSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type CouponInput = z.infer<typeof couponSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
