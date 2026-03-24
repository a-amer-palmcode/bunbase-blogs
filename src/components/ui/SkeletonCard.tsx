export function SkeletonCard() {
  return (
    <div className="rounded-xl border border-border-subtle bg-surface-2 p-4">
      <div className="h-6 w-3/4 animate-pulse rounded bg-foreground/10" />
      <div className="mt-3 h-4 w-full animate-pulse rounded bg-foreground/10" />
      <div className="mt-2 h-4 w-5/6 animate-pulse rounded bg-foreground/10" />
    </div>
  );
}
