import { useList } from "@bunbase/react-sdk";
import type { Post } from "../types";

function looksLikeRecordId(value: string) {
  return /^[a-zA-Z0-9_-]{8,}$/.test(value);
}

export function usePostBySlug(slug?: string) {
  const decoded = slug ? decodeURIComponent(slug) : undefined;
  const bySlug = useList<Post>(
    "posts",
    decoded ? { filter: { slug: decoded }, limit: 1 } : undefined
  );
  const byId = useList<Post>(
    "posts",
    decoded && looksLikeRecordId(decoded)
      ? { filter: { _id: decoded }, limit: 1 }
      : undefined,
    { enabled: !!decoded && looksLikeRecordId(decoded) }
  );

  const post = bySlug.data?.items?.[0] ?? byId.data?.items?.[0];
  const loading = bySlug.loading || byId.loading;
  const error = bySlug.error ?? byId.error;
  const refetch = async () => {
    await bySlug.refetch();
    await byId.refetch();
  };

  return { post, loading, error, refetch };
}
