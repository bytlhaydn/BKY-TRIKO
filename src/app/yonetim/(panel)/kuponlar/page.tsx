import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/money";
import {
  AdminCouponManager,
  type CouponRow,
} from "@/components/admin-coupon-manager";

/** date input'u YYYY-MM-DD biçimi bekler. */
function toDateInput(value: Date | null) {
  return value ? value.toISOString().slice(0, 10) : null;
}

export default async function AdminCouponsPage() {
  const coupons = await prisma.coupon.findMany({
    orderBy: { createdAt: "desc" },
  });

  const rows: CouponRow[] = coupons.map((coupon) => ({
    id: coupon.id,
    code: coupon.code,
    type: coupon.type,
    value: toNumber(coupon.value),
    minOrderAmount: coupon.minOrderAmount ? toNumber(coupon.minOrderAmount) : null,
    maxDiscount: coupon.maxDiscount ? toNumber(coupon.maxDiscount) : null,
    usageLimit: coupon.usageLimit,
    usedCount: coupon.usedCount,
    perUserLimit: coupon.perUserLimit,
    startsAt: toDateInput(coupon.startsAt),
    endsAt: toDateInput(coupon.endsAt),
    isActive: coupon.isActive,
  }));

  return (
    <div>
      <h1 className="font-display text-2xl text-ink">Kuponlar</h1>
      <p className="mt-1 text-sm text-ink-muted">
        İndirim kodları ve kullanım koşulları.
      </p>

      <div className="mt-6">
        <AdminCouponManager coupons={rows} />
      </div>
    </div>
  );
}
