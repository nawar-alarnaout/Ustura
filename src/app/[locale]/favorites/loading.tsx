import { Skeleton, BarberCardGridSkeleton } from "@/components/ui/Skeleton";

export default function FavoritesLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="mt-2 h-4 w-64" />
      </div>
      <BarberCardGridSkeleton count={3} />
    </div>
  );
}
