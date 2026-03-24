import { useAuth, useBunBase, useUpdate, useUpload } from "@bunbase/react-sdk";
import { ImageUp } from "lucide-react";
import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Textarea } from "../components/ui/Textarea";
import { usePostBySlug } from "../hooks/usePostBySlug";
import type { Post } from "../types";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function EditPostPage() {
  const { client } = useBunBase();
  const { slug } = useParams();
  const { post, loading } = usePostBySlug(slug);
  const user = useAuth((s) => s.user);
  const {
    mutate: updatePost,
    loading: saving,
    error,
  } = useUpdate<Post>("posts");
  const {
    upload,
    loading: uploading,
    progress,
    error: uploadError,
    reset,
  } = useUpload();
  const navigate = useNavigate();
  const [titleDraft, setTitleDraft] = useState<string | null>(null);
  const [slugDraft, setSlugDraft] = useState<string | null>(null);
  const [contentDraft, setContentDraft] = useState<string | null>(null);
  const [tagsInputDraft, setTagsInputDraft] = useState<string | null>(null);
  const [imageUrlDraft, setImageUrlDraft] = useState<string | null>(null);

  const title = titleDraft ?? post?.title ?? "";
  const baseSlug = slugify(title);
  const slugValue = slugDraft ?? post?.slug ?? baseSlug;
  const content = contentDraft ?? post?.content ?? "";
  const tagsInput =
    tagsInputDraft ?? (Array.isArray(post?.tags) ? post.tags.join(", ") : "");
  const imageUrl =
    imageUrlDraft ?? (typeof post?.image_url === "string" ? post.image_url : "");

  const originalTags = Array.isArray(post?.tags) ? post.tags.join(", ") : "";
  const originalImageUrl =
    typeof post?.image_url === "string" ? post.image_url : "";

  const isDirty =
    title !== (post?.title ?? "") ||
    slugValue !== (post?.slug ?? "") ||
    content !== (post?.content ?? "") ||
    tagsInput !== originalTags ||
    imageUrl !== originalImageUrl;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!post) return;
    const postId =
      (typeof post.id === "string" && post.id) ||
      (typeof post._id === "string" ? post._id : "");
    if (!postId) return;
    const nextSlug = slugify(slugValue || title);
    await updatePost(postId, {
      title,
      slug: nextSlug,
      content,
      image_url: imageUrl || undefined,
      tags: tagsInput.split(",").map((tag) => tag.trim().toLowerCase()),
    });
    navigate(`/posts/${nextSlug}`);
  }

  async function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const record = await upload(file, { bucket: "posts", isPublic: true });
    setImageUrlDraft(client.storage.downloadUrl(record.id, record.filename));
    event.target.value = "";
  }

  if (!loading && post && user?.id !== post.author_id) {
    return <Navigate to="/" replace />;
  }

  function handleClose() {
    if (isDirty && !confirm("Discard your changes?")) return;
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate(post ? `/posts/${post.slug}` : "/");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <section className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border-subtle bg-surface-2 p-5 shadow-xl shadow-black/30">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">Edit Post</h1>
          <button
            type="button"
            aria-label="Close edit post modal"
            className="rounded-md border border-border-subtle px-3 py-1 text-sm text-foreground/80 transition-colors hover:bg-surface-3 hover:text-foreground"
            onClick={handleClose}
          >
            Close
          </button>
        </div>
        <form className="space-y-3" onSubmit={handleSubmit}>
          <Input
            id="title"
            label="Title"
            aria-label="Edit title"
            value={title}
            onChange={(e) => setTitleDraft(e.target.value)}
            required
          />
          <Input
            id="slug"
            label="Slug (auto from title)"
            aria-label="Edit slug"
            value={slugValue}
            onChange={(e) => {
              setSlugDraft(slugify(e.target.value));
            }}
            required
          />

          <Input
            id="tags"
            label="Tags (comma-separated)"
            aria-label="Edit tags"
            value={tagsInput}
            onChange={(e) => setTagsInputDraft(e.target.value)}
            placeholder="react, bunbase, vite"
          />
          <div className="space-y-2">
            <label htmlFor="image" className="text-sm text-foreground/80">
              Cover image
            </label>
            <label
              htmlFor="image"
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border-subtle bg-surface-2 px-3 py-2 text-sm text-foreground transition-colors hover:bg-surface-3"
            >
              <ImageUp size={16} />
              <span>
                {uploading
                  ? `Uploading ${Math.round(progress * 100)}%`
                  : "Upload image"}
              </span>
            </label>
            <input
              id="image"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
            {uploading ? (
              <div className="space-y-1 text-sm text-foreground/80">
                <progress value={progress} max={1} className="w-full" />
                <span>{Math.round(progress * 100)}%</span>
              </div>
            ) : null}
            {imageUrl ? (
              <img
                src={imageUrl}
                alt="Cover preview"
                className="max-h-56 w-full rounded-lg border border-border-subtle object-cover"
              />
            ) : null}
            {uploadError ? (
              <p className="text-xs text-red-400">
                {uploadError.message}{" "}
                <button
                  type="button"
                  className="underline underline-offset-2"
                  onClick={reset}
                  aria-label="Retry image upload"
                >
                  Try again
                </button>
              </p>
            ) : null}
          </div>
          <Textarea
            id="content"
            label="Content"
            aria-label="Edit content"
            value={content}
            onChange={(e) => setContentDraft(e.target.value)}
            required
          />
          <div className="flex items-center gap-2">
            <Button
              aria-label="Save post changes"
              type="submit"
              loading={saving || uploading}
            >
              Save
            </Button>
            <Button
              aria-label="Cancel edit post"
              type="button"
              variant="ghost"
              onClick={handleClose}
            >
              Cancel
            </Button>
          </div>
          {error ? (
            <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error.message}
            </p>
          ) : null}
        </form>
      </section>
    </div>
  );
}
