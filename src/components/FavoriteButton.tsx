"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { cn } from "@/lib/cn";
import { createClient } from "@/lib/supabase/client";
import { toggleFavoriteAction } from "@/lib/actions/favorites";

const STORAGE_KEY = "ustura_favorites";

export function readLocalFavorites(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalFavorites(ids: string[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  window.dispatchEvent(new Event("ustura:favorites-changed"));
}

export function FavoriteButton({
  barberId,
  className,
}: {
  barberId: string;
  className?: string;
}) {
  const [favorited, setFavorited] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    // Read localStorage on mount (avoids SSR/hydration mismatch).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFavorited(readLocalFavorites().includes(barberId));

    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? null));
  }, [barberId]);

  async function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    const next = !favorited;
    setFavorited(next);

    const ids = readLocalFavorites();
    const updated = next
      ? Array.from(new Set([...ids, barberId]))
      : ids.filter((id) => id !== barberId);
    writeLocalFavorites(updated);

    if (userId) {
      await toggleFavoriteAction(barberId, next);
    }
  }

  return (
    <button
      onClick={toggle}
      aria-label="Toggle favorite"
      aria-pressed={favorited}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-full bg-background/80 shadow-sm backdrop-blur transition-colors hover:bg-background",
        className
      )}
    >
      <Heart
        size={18}
        className={favorited ? "fill-rose-500 text-rose-500" : "text-muted"}
      />
    </button>
  );
}
