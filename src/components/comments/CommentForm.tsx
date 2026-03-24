import { useAuth, useCreate, useUpdate } from "@bunbase/react-sdk";
import { useState } from "react";
import { Button } from "../ui/Button";
import { Textarea } from "../ui/Textarea";
import type { Comment, Post } from "../../types";

interface Props {
  postId: string;
  commentsCount: number;
  parentCommentId?: string;
  replyToLabel?: string;
  onSubmitted?: () => void;
  compact?: boolean;
}

export function CommentForm({
  postId,
  commentsCount,
  parentCommentId,
  replyToLabel,
  onSubmitted,
  compact = false,
}: Props) {
  const user = useAuth((s) => s.user);
  const isAuthenticated = useAuth((s) => s.isAuthenticated);
  const { mutate: createComment, loading, error } = useCreate<Comment>("comments");
  const { mutate: updatePost } = useUpdate<Post>("posts");
  const [body, setBody] = useState("");
  const [syncError, setSyncError] = useState<string | null>(null);

  if (!isAuthenticated) {
    return <p className="text-sm text-foreground/50">Log in to comment.</p>;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!body.trim() || !user) return;
    const userRecord = user as unknown as {
      id?: string;
      _id?: string;
      email?: string;
      name?: string;
      username?: string;
      display_name?: string;
    };
    const userId =
      (typeof userRecord.id === "string" && userRecord.id) ||
      (typeof userRecord._id === "string" ? userRecord._id : "");
    if (!userId) return;
    const authorName =
      (typeof userRecord.display_name === "string" && userRecord.display_name) ||
      (typeof userRecord.name === "string" && userRecord.name) ||
      (typeof userRecord.username === "string" ? userRecord.username : undefined);
    setSyncError(null);
    const nextBody = body.trim();
    await createComment({
      post_id: postId,
      parent_comment_id: parentCommentId,
      author_id: userId,
      author_name: authorName,
      author_email: userRecord.email,
      body: nextBody,
    });
    setBody("");
    onSubmitted?.();
    try {
      await updatePost(postId, { comments_count: commentsCount + 1 });
    } catch (updateError) {
      const message =
        updateError instanceof Error
          ? updateError.message
          : "Comment created but counter sync failed.";
      setSyncError(message);
    }
  }

  return (
    <form className={compact ? "space-y-2" : "space-y-3"} onSubmit={handleSubmit}>
      {parentCommentId ? (
        <p className="text-[11px] text-foreground/60">
          Replying to{" "}
          <span className="font-medium text-foreground/80">
            @{replyToLabel || "user"}
          </span>
        </p>
      ) : null}
      <Textarea
        id="comment"
        label={parentCommentId ? "Reply" : "Comment"}
        aria-label={parentCommentId ? "Write a reply" : "Write a comment"}
        value={body}
        onChange={(event) => setBody(event.target.value)}
      />
      <Button aria-label="Post comment" type="submit" loading={loading}>
        {parentCommentId ? "Post Reply" : "Post Comment"}
      </Button>
      {error ? <p className="text-sm text-red-400">{error.message}</p> : null}
      {syncError ? <p className="text-xs text-foreground/60">{syncError}</p> : null}
    </form>
  );
}
