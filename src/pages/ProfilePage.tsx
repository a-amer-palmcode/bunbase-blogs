import { useAuth, useBunBase, useUpload } from "@bunbase/react-sdk";
import { ImageUp } from "lucide-react";
import { useState } from "react";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Textarea } from "../components/ui/Textarea";

export function ProfilePage() {
  const user = useAuth((s) => s.user);
  const { client } = useBunBase();
  const { upload, loading: uploading, progress } = useUpload();
  const [displayNameDraft, setDisplayNameDraft] = useState<string | null>(null);
  const [bioDraft, setBioDraft] = useState<string | null>(null);
  const [websiteDraft, setWebsiteDraft] = useState<string | null>(null);
  const [avatarDraft, setAvatarDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const metadata = (user?.metadata as Record<string, unknown> | undefined) ?? {};
  const displayName =
    displayNameDraft ?? (typeof metadata.display_name === "string" ? metadata.display_name : "");
  const bio = bioDraft ?? (typeof metadata.bio === "string" ? metadata.bio : "");
  const website =
    websiteDraft ?? (typeof metadata.website === "string" ? metadata.website : "");
  const avatarUrl =
    avatarDraft ?? (typeof metadata.avatar_url === "string" ? metadata.avatar_url : "");

  async function handleAvatarChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !user) return;
    setError(null);
    const record = await upload(file, { bucket: "avatars", isPublic: true });
    const nextAvatarUrl = client.storage.downloadUrl(
      record.id,
      record.filename ?? undefined
    );
    await client.auth.updateMe({
      ...metadata,
      display_name: displayName,
      bio,
      website,
      avatar_url: nextAvatarUrl,
    });
    setAvatarDraft(nextAvatarUrl);
    event.target.value = "";
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      await client.auth.updateMe({
        ...metadata,
        display_name: displayName,
        bio,
        website,
        avatar_url: avatarUrl,
      });
      setSaved(true);
    } catch (submitError) {
      const message =
        submitError instanceof Error ? submitError.message : "Failed to save profile.";
      setError(message);
    } finally {
      setSaving(false);
    }
  }

  if (!user) {
    return (
      <section className="space-y-4 rounded-2xl border border-border-subtle bg-surface-2 p-6 shadow-xl shadow-black/20">
        <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
        <p className="text-sm text-foreground/70">Please log in to manage your profile.</p>
      </section>
    );
  }

  return (
    <section className="space-y-5 rounded-2xl border border-border-subtle bg-surface-2 p-6 shadow-xl shadow-black/20">
      <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
      <p className="text-sm leading-relaxed text-foreground/80">
        Account email: <span className="text-foreground">{user.email}</span>
      </p>

      <div className="space-y-2">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt="Profile avatar"
            className="h-20 w-20 rounded-full border border-border-subtle object-cover"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-full border border-border-subtle bg-surface-3 text-xs text-foreground/60">
            No avatar
          </div>
        )}
        <label
          htmlFor="avatar-upload"
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border-subtle bg-surface-3 px-3 py-2 text-sm text-foreground transition-colors hover:bg-surface-2"
        >
          <ImageUp size={16} />
          <span>
            {uploading ? `Uploading ${Math.round(progress * 100)}%` : "Change avatar"}
          </span>
        </label>
        <input
          id="avatar-upload"
          type="file"
          accept="image/*"
          aria-label="Upload profile avatar"
          className="hidden"
          onChange={handleAvatarChange}
        />
      </div>

      <form className="space-y-3" onSubmit={handleSubmit}>
        <Input
          id="display_name"
          label="Display name"
          aria-label="Display name"
          value={displayName}
          onChange={(event) => setDisplayNameDraft(event.target.value)}
        />
        <Textarea
          id="bio"
          label="Bio"
          aria-label="Bio"
          value={bio}
          onChange={(event) => setBioDraft(event.target.value)}
        />
        <Input
          id="website"
          label="Website"
          aria-label="Website"
          type="url"
          value={website}
          onChange={(event) => setWebsiteDraft(event.target.value)}
        />
        <Button aria-label="Save profile" type="submit" loading={saving}>
          Save profile
        </Button>
      </form>

      {saved ? <p className="text-sm text-green-400">Profile saved.</p> : null}
      {error ? <p className="text-sm text-red-400">{error}</p> : null}
      <p className="text-sm leading-relaxed text-foreground/60">User ID: {user.id}</p>
    </section>
  );
}
