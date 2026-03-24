export function useAuthorLabel(authorId?: string, fallbackLabel?: string) {
  const resolvedId =
    typeof authorId === "string" && authorId.trim() !== ""
      ? authorId
      : "Unknown user";
  const resolvedLabel =
    typeof fallbackLabel === "string" && fallbackLabel.trim() !== ""
      ? fallbackLabel
      : resolvedId;
  return resolvedLabel;
}
