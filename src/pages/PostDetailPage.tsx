import { Link, useLocation, useParams } from "react-router-dom";
import { usePostBySlug } from "../hooks/usePostBySlug";
import { useAuthorLabel } from "../hooks/useAuthorLabel";
import { LikeButton } from "../components/likes/LikeButton";
import { CommentList } from "../components/comments/CommentList";
import { CommentForm } from "../components/comments/CommentForm";
import { Spinner } from "../components/ui/Spinner";
import { Button } from "../components/ui/Button";
import { useAuth, useDelete } from "@bunbase/react-sdk";
import { useNavigate } from "react-router-dom";

export function PostDetailPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { slug } = useParams();
  const { post, loading } = usePostBySlug(slug);
  const user = useAuth((s) => s.user);
  const { mutate: deletePost, loading: deleting } = useDelete("posts");

  if (loading) return <Spinner />;
  if (!post) return <p className="text-sm text-foreground/50">Post not found.</p>;
  const postId =
    (typeof post.id === "string" && post.id) ||
    (typeof post._id === "string" ? post._id : "");
  const userRecord = user as unknown as {
    id?: string;
    _id?: string;
    email?: string;
    metadata?: Record<string, unknown>;
  } | null;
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
  const authorLabel = useAuthorLabel(
    post.author_id,
    post.author_name ?? post.author_email ?? ownerFallbackLabel
  );
  const tags = Array.isArray(post.tags) ? post.tags : [];
  const detailImageUrl = post.image_url
    ? `${post.image_url}?w=1400&h=840&fit=cover&format=webp&q=85`
    : "";
  const isOwner = currentUserId !== "" && currentUserId === post.author_id;

  async function handleDeletePost() {
    if (!postId) return;
    const shouldDelete = confirm("Delete this post permanently?");
    if (!shouldDelete) return;
    await deletePost(postId);
    navigate("/");
  }

  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">{post.title}</h1>
        <p className="text-xs text-foreground/50">
          By {authorLabel} - {new Date(post._created_at).toLocaleDateString()}
        </p>
      </header>
      {detailImageUrl ? (
        <img
          src={detailImageUrl}
          alt={post.title}
          className="max-h-[420px] w-full rounded-xl border border-border-subtle object-cover"
        />
      ) : null}
      {tags.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span key={tag} className="rounded-full border border-border-subtle bg-surface-2 px-2 py-1 text-xs text-foreground/70">
              #{tag}
            </span>
          ))}
        </div>
      ) : null}
      <p className="text-sm leading-relaxed text-foreground/80 whitespace-pre-wrap">{post.content}</p>
      <div className="flex items-center gap-3">
        <LikeButton postId={postId} likedBy={Array.isArray(post.liked_by) ? post.liked_by : []} />
        {isOwner ? (
          <>
            <Link
              to={`/posts/${encodeURIComponent(post.slug || postId)}/edit`}
              state={{ backgroundLocation: location }}
              aria-label="Edit post"
              className="rounded-lg border border-border-subtle bg-surface-2 px-3 py-2 text-sm text-foreground transition-colors hover:bg-surface-3"
            >
              Edit Post
            </Link>
            <Button
              type="button"
              aria-label="Delete post"
              variant="danger"
              loading={deleting}
              onClick={handleDeletePost}
            >
              Delete Post
            </Button>
          </>
        ) : null}
      </div>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold tracking-tight">Comments</h2>
        <CommentForm postId={postId} commentsCount={post.comments_count} />
        <CommentList postId={postId} commentsCount={post.comments_count} />
      </section>
    </article>
  );
}
