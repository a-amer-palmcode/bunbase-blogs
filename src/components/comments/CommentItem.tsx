import { useAuth, useDelete, useUpdate } from "@bunbase/react-sdk";
import { useAuthorLabel } from "../../hooks/useAuthorLabel";
import { Button } from "../ui/Button";
import type { Comment, Post } from "../../types";

interface Props {
  comment: Comment;
  commentsCount: number;
  onReply?: (commentId: string) => void;
  replying?: boolean;
  canReply?: boolean;
  hasReplies?: boolean;
  depth?: number;
}

export function CommentItem({
  comment,
  commentsCount,
  onReply,
  replying,
  canReply = true,
  hasReplies = false,
  depth = 0,
}: Props) {
  const user = useAuth((s) => s.user);
  const isAuthenticated = useAuth((s) => s.isAuthenticated);
  const userRecord = user as unknown as {
    id?: string;
    _id?: string;
    email?: string;
    username?: string;
  } | null;
  const { mutate: deleteComment, loading } = useDelete("comments");
  const { mutate: updatePost } = useUpdate<Post>("posts");
  const currentUserId =
    (typeof userRecord?.id === "string" && userRecord.id) ||
    (typeof userRecord?._id === "string" ? userRecord._id : "");
  const currentUserEmail =
    (typeof userRecord?.email === "string" && userRecord.email) ||
    (typeof userRecord?.username === "string" ? userRecord.username : undefined);
  const isOwner = currentUserId !== "" && currentUserId === comment.author_id;
  const authorLabel = useAuthorLabel(
    comment.author_id,
    comment.author_name ??
      comment.author_email ??
      (isOwner ? currentUserEmail : undefined)
  );
  const commentId =
    (typeof comment.id === "string" && comment.id) ||
    (typeof comment._id === "string" ? comment._id : "");

  async function handleDelete() {
    if (!commentId || !comment.post_id) return;
    if (hasReplies) return;
    await deleteComment(commentId);
    await updatePost(comment.post_id, { comments_count: Math.max(0, commentsCount - 1) });
  }

  const isNested = depth > 0;

  return (
    <article
      className={`rounded-lg border border-border-subtle p-3 ${
        isNested ? "bg-surface-3/70" : "bg-surface-2"
      }`}
    >
      {isNested ? (
        <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-foreground/45">
          Reply
        </p>
      ) : null}
      <p className="text-sm leading-relaxed text-foreground/80">{comment.body}</p>
      <div className="mt-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <p className="text-xs text-foreground/50">{authorLabel}</p>
          {hasReplies ? (
            <span className="text-[11px] text-foreground/45">
              {replying ? "Replying..." : "Has replies"}
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          {isAuthenticated && commentId && canReply ? (
            <Button
              type="button"
              aria-label="Reply to comment"
              variant="ghost"
              size="sm"
              onClick={() => onReply?.(commentId)}
            >
              {replying ? "Cancel" : "Reply"}
            </Button>
          ) : null}
          {isOwner ? (
            <div className="space-y-1">
              <Button
                aria-label="Delete comment"
                variant="danger"
                loading={loading}
                onClick={handleDelete}
                disabled={hasReplies}
              >
                Delete
              </Button>
              {hasReplies ? (
                <p className="text-[11px] text-foreground/55">
                  Delete replies first.
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}
