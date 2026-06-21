import { Skeleton } from "@/components/ui/Skeleton";

export default function BookingConfirmLoading() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <Skeleton className="h-9 w-56" />
      <Skeleton className="mt-4 h-48 w-full" />
    </div>
  );
}
