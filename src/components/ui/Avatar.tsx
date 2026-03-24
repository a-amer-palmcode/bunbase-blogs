interface Props {
  name?: string;
}

export function Avatar({ name = "U" }: Props) {
  const parts = name.trim().split(" ").filter(Boolean);
  const initials = parts.slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "U";

  return (
    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-3 text-xs font-semibold text-foreground">
      {initials}
    </div>
  );
}
