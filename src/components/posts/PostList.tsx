import { useList } from "@bunbase/react-sdk";
import { PostCard } from "./PostCard";
import { SkeletonCard } from "../ui/SkeletonCard";
import type { Post } from "../../types";

export function PostList() {
  const { data, loading, isRefetching, error } = useList<Post>(
    "posts",
    { sort: "-_created_at" },
    { realtime: true }
  );

  if (loading) {
    return (
      <div className="space-y-4">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (error) {
    return (
      <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
        {error.message}
      </p>
    );
  }

  const items = data?.items ?? [];

  return (
    <section className="space-y-5">
      {isRefetching ? <div className="h-1 w-full animate-pulse rounded bg-brand/60" /> : null}
      {items.length === 0 ? (
        <div className="rounded-xl border border-border-subtle bg-surface-2 p-6 text-center">
          <p className="text-sm text-foreground/70">No posts yet. Be the first to publish one.</p>
        </div>
      ) : null}
      {items.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {items.map((post, index) => {
            const fallbackId = (post as Post & { _id?: string })._id;
            const key = post.id || fallbackId || post.slug || `post-${index}`;
            return <PostCard key={key} post={post} />;
          })}
        </div>
      ) : null}
    </section>
  );
}
