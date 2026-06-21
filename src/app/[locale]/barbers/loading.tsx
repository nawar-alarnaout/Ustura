import { Skeleton, BarberCardGridSkeleton } from "@/components/ui/Skeleton";

export default function BarbersLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="mt-2 h-4 w-72" />
      </div>
      <Skeleton className="mb-6 h-14 w-full" />
      <Skeleton className="mb-4 h-4 w-32" />
      <BarberCardGridSkeleton />
    </div>
  );
}
