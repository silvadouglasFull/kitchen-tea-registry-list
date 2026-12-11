"use client";

import { deleteRegistryItemAction } from "@/modules/registry-item/application/actions/delete-registry-item-action";
import type { RegistryItemInternal } from "@/modules/registry-item/domain/schemas/registry-item.schema";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ItemEditForm } from "./item-edit-form";

interface ItemListProps {
  items: RegistryItemInternal[]
}

export function ItemList({ items }: ItemListProps) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No items yet. Add your first gift above.
      </p>
    );
  }
  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <ItemRow key={item.id} item={item} />
      ))}
    </ul>
  );
}

function ItemRow({ item }: { item: RegistryItemInternal }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!confirm(`Remove "${item.name}" from the registry?`)) return;
    setDeleting(true);
    if ('id' in item) {
      const result = await deleteRegistryItemAction(item.id);
      if (result.success) {
        router.refresh();
      } else {
        alert(result.error ?? "Failed to remove item.");
        setDeleting(false);
      }
    }
    alert('You cannot remove this item; please contact support.')
  }

  if (editing) {
    return (
      <li className="rounded-xl border border-border bg-card p-4">
        <ItemEditForm
          item={item}
          onCancel={() => setEditing(false)}
          onSaved={() => { setEditing(false); router.refresh(); }}
        />
      </li>
    );
  }

  return (
    <li className="flex gap-4 rounded-xl border border-border bg-card p-4">
      {item.imageUrl && (
        <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
          <Image
            src={item.imageUrl}
            alt={item.name}
            fill
            className="object-cover"
            unoptimized
          />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-1 overflow-hidden">
        <span className="font-medium leading-snug">{item.name}</span>
        {item.notes && (
          <span className="text-sm text-muted-foreground">{item.notes}</span>
        )}
        {item.shopUrl && (
          <a
            href={item.shopUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="truncate text-xs text-primary underline-offset-4 hover:underline"
          >
            View in store
          </a>
        )}
        <span className="mt-auto text-xs text-muted-foreground">
          Added{" "}
          {new Date(item.createdAt).toLocaleDateString("en-AU", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </span>
      </div>
      <div className="flex shrink-0 flex-col gap-2">
        <button
          onClick={() => setEditing(true)}
          className="rounded-md border border-border px-2.5 py-1 text-xs font-medium transition-colors hover:bg-muted"
        >
          Edit
        </button>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="rounded-md border border-border px-2.5 py-1 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
        >
          {deleting ? "…" : "Delete"}
        </button>
      </div>
    </li>
  );
}
