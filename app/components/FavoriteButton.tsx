"use client";

import { useOptimistic, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleFavoriteAction } from "@/app/actions/favorites-actions";

type FavoriteButtonProps = {
  toolId: string;
  initialFavorite: boolean;
  className?: string;
};

export function FavoriteButton({
  toolId,
  initialFavorite,
  className,
}: FavoriteButtonProps) {
  const [optimisticFavorite, setOptimisticFavorite] = useOptimistic(
    initialFavorite,
    (_state, nextValue: boolean) => nextValue,
  );
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleToggle = async () => {
    const result = await toggleFavoriteAction(toolId);

    if (result.success === false && result.error === "Login required") {
      router.push("/login");
      return;
    }

    startTransition(() => {
      if (result.success && result.favorite !== undefined) {
        setOptimisticFavorite(result.favorite);
      }
    });
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isPending}
      className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${
        optimisticFavorite
          ? "border-amber-300 bg-amber-50 text-amber-700 shadow-sm"
          : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50"
      } ${className ?? ""}`}
    >
      {optimisticFavorite ? "♥ Saved" : "♡ Save"}
    </button>
  );
}
