"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { updateUserProfilePhotoAction } from "@/modules/user-profile/application/actions/update-user-profile-photo-action";
import { deleteUserProfilePhotoAction } from "@/modules/user-profile/application/actions/delete-user-profile-photo-action";
import { Button } from "@/components/ui/button";

export function ProfilePhotoForm({ hasPhoto }: { hasPhoto: boolean }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file) { setError("Please select a photo."); return; }
    setError(null); setSuccess(null); setUploading(true);

    const fd = new FormData();
    fd.append("photo", file);
    const result = await updateUserProfilePhotoAction(fd);

    setUploading(false);
    if (!result.success) { setError(result.error ?? "Upload failed."); return; }
    setSuccess("Photo updated!");
    if (fileRef.current) fileRef.current.value = "";
    router.refresh();
  }

  async function handleDelete() {
    if (!confirm("Remove your profile photo?")) return;
    setError(null); setSuccess(null); setDeleting(true);
    const result = await deleteUserProfilePhotoAction();
    setDeleting(false);
    if (!result.success) { setError(result.error ?? "Failed to remove photo."); return; }
    setSuccess("Photo removed.");
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleUpload} className="flex flex-col gap-3">
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          ref={fileRef}
          className="text-sm text-muted-foreground file:mr-3 file:rounded-md file:border file:border-border file:bg-transparent file:px-3 file:py-1 file:text-xs file:font-medium"
        />
        <Button type="submit" disabled={uploading} size="sm">
          {uploading ? "Uploading…" : hasPhoto ? "Replace photo" : "Upload photo"}
        </Button>
      </form>

      {hasPhoto && (
        <Button
          type="button"
          variant="destructive"
          size="sm"
          disabled={deleting}
          onClick={handleDelete}
        >
          {deleting ? "Removing…" : "Remove photo"}
        </Button>
      )}

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {success && <p className="text-sm text-green-600">{success}</p>}
    </div>
  );
}
