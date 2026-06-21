import { Skeleton } from "@/components/ui/Skeleton";

export default function BarberProfileLoading() {
  return (
    <div>
      <Skeleton className="h-48 w-full rounded-none sm:h-64" />
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="relative -mt-12 flex items-end gap-4 sm:-mt-16">
          <Skeleton className="h-24 w-24 shrink-0 rounded-full border-4 border-background sm:h-32 sm:w-32" />
          <div className="flex-1 pb-1">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="mt-2 h-4 w-32" />
          </div>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="flex flex-col gap-4 lg:col-span-2">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-32 w-full" />
          </div>
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    </div>
  );
}
