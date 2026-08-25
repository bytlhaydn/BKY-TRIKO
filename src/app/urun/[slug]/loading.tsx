import { Skeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <div className="container-page py-8">
      <Skeleton className="h-4 w-64" />

      <div className="mt-6 grid gap-10 md:grid-cols-2 md:gap-14">
        <div className="flex flex-col-reverse gap-3 md:flex-row">
          <div className="flex gap-3 md:flex-col">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="size-20" />
            ))}
          </div>
          <Skeleton className="aspect-[3/4] flex-1" />
        </div>

        <div>
          <Skeleton className="h-3 w-20" />
          <Skeleton className="mt-3 h-9 w-3/4" />
          <Skeleton className="mt-6 h-7 w-32" />

          <Skeleton className="mt-8 h-3 w-24" />
          <div className="mt-3 flex gap-2.5">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="size-9 rounded-full" />
            ))}
          </div>

          <Skeleton className="mt-7 h-3 w-16" />
          <div className="mt-3 flex gap-2">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-11 w-14" />
            ))}
          </div>

          <Skeleton className="mt-8 h-14 w-full" />
        </div>
      </div>
    </div>
  );
}
