import { useAuth } from "@bunbase/react-sdk";
import { Link, useLocation } from "react-router-dom";
import { PostList } from "../components/posts/PostList";

export function HomePage() {
  const location = useLocation();
  const isAuthenticated = useAuth((s) => s.isAuthenticated);
  const writePostHref = isAuthenticated ? "/posts/new" : "/login";

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-border-subtle bg-surface-2/65 p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-4xl font-bold tracking-tight">Latest Posts</h1>
          <p className="text-sm text-foreground/75">
            Explore recent updates from the community with realtime likes and comments.
          </p>
        </div>
          <Link
            to={writePostHref}
            aria-label="Write a post"
            state={{ backgroundLocation: location }}
            className="rounded-lg border border-border-subtle bg-surface-2 px-3 py-2 text-sm text-foreground transition-colors hover:bg-surface-3"
          >
            Write a post
          </Link>
        </div>
      </div>
      <PostList />
    </section>
  );
}
