import { useAuth, useUpdate } from "@bunbase/react-sdk";
import type { Post } from "../types";

function normalizeId(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== "" ? value : null;
}

function getUserId(user: unknown): string | null {
  if (!user || typeof user !== "object") return null;
  const withIds = user as { id?: unknown; _id?: unknown };
  return normalizeId(withIds.id) ?? normalizeId(withIds._id);
}

export function useToggleLike(postId: string, likedBy: string[]) {
  const user = useAuth((s) => s.user);
  const { mutate: updatePost, loading } = useUpdate<Post>("posts");
  const userId = getUserId(user);
  const cleanLikedBy = Array.isArray(likedBy)
    ? Array.from(
        new Set(likedBy.filter((id): id is string => typeof id === "string" && id.trim() !== ""))
      )
    : [];
  const liked = !!userId && cleanLikedBy.includes(userId);

  async function toggle() {
    if (!userId || !postId) return;
    const nextLikedBy = liked
      ? cleanLikedBy.filter((id) => id !== userId)
      : Array.from(new Set([...cleanLikedBy, userId]));
    await updatePost(postId, { liked_by: nextLikedBy });
  }

  return { toggle, liked, likesCount: cleanLikedBy.length, loading };
}
