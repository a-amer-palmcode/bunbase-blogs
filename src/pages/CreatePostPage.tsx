import { useAuth, useBunBase, useCreate, useUpload } from "@bunbase/react-sdk";
import { ImageUp } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Textarea } from "../components/ui/Textarea";
import type { Post } from "../types";

export function CreatePostPage() {
  const { client } = useBunBase();
  const user = useAuth((s) => s.user);
  const { mutate: createPost, loading, error } = useCreate<Post>("posts");
  const {
    upload,
    loading: uploading,
    progress,
    error: uploadError,
    reset,
  } = useUpload();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [content, setContent] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [imageUrl, setImageUrl] = useState<string>("");
  const isDirty =
    title.trim() !== "" ||
    content.trim() !== "" ||
    tagsInput.trim() !== "" ||
    imageUrl.trim() !== "";

  const autoSlug = title.toLowerCase().replace(/\s+/g, "-");
  const slugValue = slugEdited ? slug : autoSlug;

  async function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const record = await upload(file, { bucket: "posts", isPublic: true });
    setImageUrl(client.storage.downloadUrl(record.id, record.filename));
    event.target.value = "";
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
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
    await createPost({
      title,
      slug: slugValue,
      content,
      image_url: imageUrl || undefined,
      tags: tagsInput.split(",").map((tag) => tag.trim().toLowerCase()),
      author_id: userId,
      author_name: authorName,
      author_email: userRecord.email,
      liked_by: [],
      comments_count: 0,
    });
    navigate("/");
  }

  function handleClose() {
    if (isDirty && !confirm("Discard this draft? Your changes will be lost."))
      return;
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate("/");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <section className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border-subtle bg-surface-2 p-5 shadow-xl shadow-black/30">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">Create Post</h1>
          <button
            type="button"
            aria-label="Close create post modal"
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
            aria-label="Post title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <Input
            id="slug"
            label="Slug (auto from title)"
            aria-label="Post slug"
            value={slugValue}
            onChange={(e) => {
              setSlugEdited(true);
              setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"));
            }}
            required
          />
          <Input
            id="tags"
            label="Tags (comma-separated)"
            aria-label="Post tags"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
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
            aria-label="Post content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
          <div className="flex items-center gap-2">
            <Button
              aria-label="Create post"
              type="submit"
              loading={loading || uploading}
            >
              Create
            </Button>
            <Button
              aria-label="Cancel create post"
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
