import { useList } from "@bunbase/react-sdk";
import { useState } from "react";
import { CommentItem } from "./CommentItem";
import { CommentForm } from "./CommentForm";
import { SkeletonCard } from "../ui/SkeletonCard";
import type { Comment } from "../../types";

interface Props {
  postId: string;
  commentsCount: number;
}

const MAX_REPLY_DEPTH = 2; // 0=root, 1=reply, 2=reply-to-reply

export function CommentList({ postId, commentsCount }: Props) {
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const { data, loading } = useList<Comment>(
    "comments",
    { filter: { post_id: postId }, sort: "_created_at" },
    { realtime: true }
  );

  if (loading) {
    return (
      <div className="space-y-3">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  const comments = data?.items ?? [];
  const rootComments = comments.filter((comment) => !comment.parent_comment_id);
  const repliesByParent = comments.reduce<Record<string, Comment[]>>((acc, comment) => {
    if (!comment.parent_comment_id) return acc;
    acc[comment.parent_comment_id] ||= [];
    acc[comment.parent_comment_id].push(comment);
    return acc;
  }, {});

  function renderThread(comment: Comment, depth = 0) {
    const commentId =
      (typeof comment.id === "string" && comment.id) ||
      (typeof comment._id === "string" ? comment._id : "");
    const replies = commentId ? repliesByParent[commentId] ?? [] : [];

    const canReply = depth < MAX_REPLY_DEPTH;
    const nestingClasses =
      depth === 0 ? "" : "ml-2 border-l border-border-subtle pl-2 sm:ml-4 sm:pl-3";
    const replyToLabel =
      comment.author_name ||
      comment.author_email ||
      comment.author_id ||
      "user";

    return (
      <li key={commentId || `${comment.post_id}-${depth}-${comment.body.slice(0, 20)}`}>
        <CommentItem
          comment={comment}
          commentsCount={commentsCount}
          replying={replyTo === commentId}
          canReply={canReply}
          hasReplies={replies.length > 0}
          depth={depth}
          onReply={(id) => setReplyTo((current) => (current === id ? null : id))}
        />
        {replyTo === commentId && canReply ? (
          <div className="mt-3 ml-6 max-w-md border-l border-border-subtle pl-2 sm:ml-10 sm:pl-3">
            <CommentForm
              postId={postId}
              commentsCount={commentsCount}
              parentCommentId={commentId}
              replyToLabel={replyToLabel}
              compact
              onSubmitted={() => setReplyTo(null)}
            />
          </div>
        ) : null}
        {replies.length > 0 ? (
          <ul className={`mt-3 space-y-3 ${nestingClasses}`}>
            {replies.map((child) =>
              renderThread(child, depth < MAX_REPLY_DEPTH ? depth + 1 : MAX_REPLY_DEPTH)
            )}
          </ul>
        ) : null}
      </li>
    );
  }

  return <ul className="space-y-3">{rootComments.map((comment) => renderThread(comment))}</ul>;
}
