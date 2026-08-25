import { Skeleton } from "@/components/skeleton";

/** ProductListing ile aynı iskelet (sidebar + grid) - /urunler ve
 * /kategori/[slug] arasında paylaşılır. */
export function ProductListingSkeleton() {
  return (
    <div className="container-page py-10">
      <div className="border-b border-border pb-6">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="mt-3 h-4 w-80 max-w-full" />
      </div>

      <div className="grid gap-8 py-5 lg:grid-cols-[16rem_1fr]">
        <aside className="hidden lg:block">
          <Skeleton className="h-96 w-full" />
        </aside>

        <div>
          <div className="flex items-center justify-between pb-5">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-9 w-40" />
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index}>
                <Skeleton className="aspect-[3/4] w-full" />
                <Skeleton className="mt-3 h-4 w-3/4" />
                <Skeleton className="mt-2 h-4 w-1/3" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
