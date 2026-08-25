import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/dal";
import { AddressManager, type AddressRow } from "@/components/address-manager";

export default async function AddressesPage() {
  const user = await requireAuth("/hesabim/adresler");

  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { title: "asc" }],
  });

  return (
    <div>
      <h2 className="font-display text-xl text-ink">Adreslerim</h2>
      <div className="mt-5">
        <AddressManager addresses={addresses as AddressRow[]} />
      </div>
    </div>
  );
}
