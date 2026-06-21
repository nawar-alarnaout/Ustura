import { Skeleton, BarberCardGridSkeleton } from "@/components/ui/Skeleton";

export default function HomeLoading() {
  return (
    <div>
      <section className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-16 text-center sm:px-6 sm:py-24">
        <Skeleton className="h-10 w-full max-w-2xl" />
        <Skeleton className="h-5 w-full max-w-xl" />
        <Skeleton className="h-12 w-full max-w-xl rounded-full" />
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <Skeleton className="mb-6 h-7 w-48" />
        <BarberCardGridSkeleton count={3} />
      </section>
    </div>
  );
}
