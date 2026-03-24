import { Link } from "react-router-dom";
import { useAuthorLabel } from "../../hooks/useAuthorLabel";
import { useAuth, useList } from "@bunbase/react-sdk";
import type { Comment, Post } from "../../types";

interface Props {
  post: Post;
}

function formatCreatedAt(raw: unknown): string {
  if (typeof raw === "number") {
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? "Recently" : d.toLocaleDateString();
  }
  if (typeof raw === "string" && raw.trim() !== "") {
    const numeric = Number(raw);
    const fromNumber = Number.isNaN(numeric) ? null : new Date(numeric);
    if (fromNumber && !Number.isNaN(fromNumber.getTime()))
      return fromNumber.toLocaleDateString();
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? "Recently" : d.toLocaleDateString();
  }
  return "Recently";
}

export function PostCard({ post }: Props) {
  const userRecord = useAuth((s) => s.user) as unknown as {
    id?: string;
    _id?: string;
    email?: string;
    metadata?: Record<string, unknown>;
  } | null;
  const likedBy = Array.isArray(post.liked_by) ? post.liked_by : [];
  const commentsCountFromPost =
    typeof post.comments_count === "number" ? post.comments_count : 0;
  const tags = Array.isArray(post.tags) ? post.tags : [];
  const slugSource =
    (typeof post.slug === "string" && post.slug) ||
    (typeof post.id === "string" && post.id) ||
    (typeof post._id === "string" ? post._id : "");
  const slug = encodeURIComponent(slugSource);
  const postId =
    (typeof post.id === "string" && post.id) ||
    (typeof post._id === "string" ? post._id : "");
  const currentUserId =
    (typeof userRecord?.id === "string" && userRecord.id) ||
    (typeof userRecord?._id === "string" ? userRecord._id : "");
  const currentUserDisplayName =
    userRecord?.metadata && typeof userRecord.metadata.display_name === "string"
      ? userRecord.metadata.display_name
      : undefined;
  const ownerFallbackLabel =
    currentUserId !== "" && currentUserId === post.author_id
      ? currentUserDisplayName || userRecord?.email
      : undefined;
  const title = post.title || "Untitled post";
  const author = useAuthorLabel(
    post.author_id,
    post.author_name ?? post.author_email ?? ownerFallbackLabel
  );
  const cardImageUrl = post.image_url
    ? `${post.image_url}?w=960&h=352&fit=cover&format=webp&q=75`
    : "";
  const { data: commentsData } = useList<Comment>(
    "comments",
    postId ? { filter: { post_id: postId }, limit: 1, count: true } : undefined,
    { enabled: !!postId, realtime: true }
  );
  const commentsCount = commentsData?.total ?? commentsCountFromPost;

  return (
    <article className="overflow-hidden rounded-2xl border border-border-subtle bg-surface-2 p-4 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/30">
      {cardImageUrl ? (
        <Link to={`/posts/${slug}`} aria-label={`Read post ${title}`}>
          <div className="relative mb-4 overflow-hidden rounded-xl border border-border-subtle">
            <img
              src={cardImageUrl}
              alt={title}
              className="h-52 w-full object-cover"
              loading="lazy"
            />
            <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/35 via-black/5 to-transparent" />
          </div>
        </Link>
      ) : null}
      <h2 className="text-2xl font-semibold tracking-tight">
        <Link
          to={`/posts/${slug}`}
          aria-label={`Read post ${title}`}
          className="transition-colors hover:text-brand"
        >
          {title}
        </Link>
      </h2>
      {tags.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-border-subtle bg-surface-3 px-2 py-1 text-xs text-foreground/70"
            >
              #{tag}
            </span>
          ))}
        </div>
      ) : null}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-foreground/55">
        <span>{author}</span>
        <span>{formatCreatedAt(post._created_at)}</span>
        <span>{likedBy.length} likes</span>
        <span>{commentsCount} comments</span>
      </div>
    </article>
  );
}
