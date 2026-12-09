"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { RegistryOrganizerView } from "@/modules/registry/domain/schemas/registry.schema";
import { deleteRegistryAction } from "@/modules/registry/application/actions/delete-registry-action";
import { getRegistryShareSlugAction } from "@/modules/registry/application/actions/get-registry-share-slug-action";

interface RegistryCardProps {
  registry: RegistryOrganizerView;
}

export function RegistryCard({ registry }: RegistryCardProps) {
  const router = useRouter();
  const [shareSlug, setShareSlug] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const createdAt = new Date(registry.createdAt).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const expiresAt = registry.expirationAt
    ? new Date(registry.expirationAt).toLocaleDateString("en-AU", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  async function handleShare() {
    if (shareSlug) {
      await copyLink(shareSlug);
      return;
    }
    const result = await getRegistryShareSlugAction(registry.id);
    if (result.success && result.data) {
      setShareSlug(result.data.slug);
      await copyLink(result.data.slug);
    }
  }

  async function copyLink(slug: string) {
    const url = `${window.location.origin}/r/${slug}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleDelete() {
    if (!confirm("Delete this registry? This cannot be undone.")) return;
    setDeleting(true);
    const result = await deleteRegistryAction(registry.id);
    if (result.success) {
      router.refresh();
    } else {
      alert(result.error ?? "Failed to delete registry.");
      setDeleting(false);
    }
  }

  return (
    <li className="flex flex-col rounded-xl border border-border bg-card p-4 shadow-sm">
      <Link
        href={`/dashboard/registries/${registry.id}`}
        className="mb-1 font-medium leading-snug hover:underline"
      >
        {registry.title}
      </Link>
      {registry.description && (
        <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">
          {registry.description}
        </p>
      )}
      <div className="mt-auto flex flex-col gap-1 text-xs text-muted-foreground">
        <span>Created {createdAt}</span>
        {expiresAt && <span>Expires {expiresAt}</span>}
      </div>
      <div className="mt-4 flex items-center gap-2">
        <Link
          href={`/dashboard/registries/${registry.id}`}
          className="flex-1 rounded-lg border border-border py-1 text-center text-xs font-medium transition-colors hover:bg-muted"
        >
          Manage
        </Link>
        <button
          onClick={handleShare}
          className="flex-1 rounded-lg border border-border py-1 text-xs font-medium transition-colors hover:bg-muted"
        >
          {copied ? "Link copied!" : "Share"}
        </button>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="rounded-lg border border-border px-2 py-1 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
        >
          {deleting ? "…" : "Delete"}
        </button>
      </div>
    </li>
  );
}
