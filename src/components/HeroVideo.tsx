import Image from "next/image";
import { cn } from "@/lib/cn";

/**
 * Hero background media layer.
 *
 * Until a generated barbershop video loop is available it shows the still
 * `hero-razor.png` with a slow Ken Burns pan (the `animate-ken-burns` utility,
 * defined in globals.css). Pass `src` once a Higgsfield video is exported and
 * it plays instead — the still then doubles as the video poster.
 *
 * Respects `prefers-reduced-motion`: the pan is disabled for those users.
 */
export function HeroVideo({
  src,
  poster = "/hero-razor.png",
  className,
}: {
  src?: string;
  poster?: string;
  className?: string;
}) {
  if (src) {
    return (
      <video
        autoPlay
        muted
        loop
        playsInline
        poster={poster}
        aria-hidden
        className={cn("absolute inset-0 h-full w-full object-cover object-right", className)}
      >
        <source src={src} />
      </video>
    );
  }

  return (
    <div className={cn("absolute inset-0 overflow-hidden", className)}>
      <Image
        src={poster}
        alt=""
        fill
        priority
        sizes="100vw"
        className="animate-ken-burns object-cover object-right motion-reduce:animate-none"
      />
    </div>
  );
}
