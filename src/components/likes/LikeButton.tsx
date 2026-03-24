import { useAuth } from "@bunbase/react-sdk";
import { useState } from "react";
import { useToggleLike } from "../../hooks/useToggleLike";

interface Props {
  postId: string;
  likedBy: string[];
}

export function LikeButton({ postId, likedBy }: Props) {
  const isAuthenticated = useAuth((s) => s.isAuthenticated);
  const user = useAuth((s) => s.user);
  const { toggle, liked, likesCount, loading } = useToggleLike(postId, likedBy);
  const [actionError, setActionError] = useState<string | null>(null);

  async function onToggle() {
    if (!isAuthenticated || !user) return;
    setActionError(null);
    try {
      await toggle();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to update like right now.";
      setActionError(message);
    }
  }

  return (
    <div className="space-y-1">
      <button
        type="button"
        aria-label={liked ? "Unlike post" : "Like post"}
        className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-surface-2 px-3 py-2 text-sm text-foreground transition-transform duration-150 active:scale-110 disabled:opacity-50"
        onClick={onToggle}
        disabled={loading}
      >
        <span>{liked ? "♥" : "♡"}</span>
        <span>{likesCount}</span>
      </button>
      {actionError ? (
        <p className="text-xs text-red-400" role="alert">
          {actionError}
        </p>
      ) : null}
    </div>
  );
}
