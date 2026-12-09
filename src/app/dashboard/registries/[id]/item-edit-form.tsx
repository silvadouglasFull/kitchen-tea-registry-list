"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateRegistryItemSchema, type UpdateRegistryItemInput } from "@/modules/registry-item/application/schemas/update-registry-item.schema";
import { updateRegistryItemAction } from "@/modules/registry-item/application/actions/update-registry-item-action";
import { deleteRegistryItemPhotoAction } from "@/modules/registry-item/application/actions/delete-registry-item-photo-action";
import type { RegistryItemInternal } from "@/modules/registry-item/domain/schemas/registry-item.schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import Image from "next/image";

interface ItemEditFormProps {
  item: RegistryItemInternal;
  onCancel: () => void;
  onSaved: () => void;
}

export function ItemEditForm({ item, onCancel, onSaved }: ItemEditFormProps) {
  const photoInputId = `edit-photo-${item.id}`;
  const [serverError, setServerError] = useState<string | null>(null);
  const [removingPhoto, setRemovingPhoto] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { control, handleSubmit } = useForm<UpdateRegistryItemInput>({
    resolver: zodResolver(updateRegistryItemSchema),
    defaultValues: {
      name: item.name,
      notes: item.notes ?? "",
      shopUrl: item.shopUrl ?? "",
    },
  });

  async function onSubmit(values: UpdateRegistryItemInput) {
    setServerError(null);
    setSubmitting(true);

    const fd = new FormData();
    fd.append("itemId", item.id);
    if (values.name) fd.append("name", values.name);
    if (values.notes) fd.append("notes", values.notes);
    if (values.shopUrl) fd.append("shopUrl", values.shopUrl);

    // Read file input from DOM — avoids ref-during-render lint error
    const fileInput = document.getElementById(photoInputId) as HTMLInputElement | null;
    const file = fileInput?.files?.[0];
    if (file) fd.append("photo", file);

    const result = await updateRegistryItemAction(fd);
    setSubmitting(false);
    if (!result.success) {
      setServerError(result.error ?? "Something went wrong.");
      return;
    }
    onSaved();
  }

  async function handleRemovePhoto() {
    if (!confirm("Remove the photo for this item?")) return;
    setRemovingPhoto(true);
    const result = await deleteRegistryItemPhotoAction(item.id);
    setRemovingPhoto(false);
    if (!result.success) {
      setServerError(result.error ?? "Failed to remove photo.");
      return;
    }
    onSaved();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Editing: {item.name}
      </p>
      <FieldGroup>
        <Controller
          name="name"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={`edit-name-${item.id}`}>Item name</FieldLabel>
              <Input id={`edit-name-${item.id}`} {...field} aria-invalid={fieldState.invalid} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="notes"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={`edit-notes-${item.id}`}>Notes</FieldLabel>
              <Input id={`edit-notes-${item.id}`} {...field} aria-invalid={fieldState.invalid} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="shopUrl"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={`edit-shopUrl-${item.id}`}>Shop link</FieldLabel>
              <Input id={`edit-shopUrl-${item.id}`} type="url" {...field} aria-invalid={fieldState.invalid} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Field>
          <FieldLabel htmlFor={photoInputId}>Replace photo</FieldLabel>
          {item.imageUrl && (
            <div className="mb-2 flex items-center gap-3">
              <div className="relative size-14 overflow-hidden rounded-md bg-muted">
                <Image src={item.imageUrl} alt={item.name} fill className="object-cover" unoptimized />
              </div>
              <button
                type="button"
                onClick={handleRemovePhoto}
                disabled={removingPhoto}
                className="text-xs text-destructive underline-offset-4 hover:underline disabled:opacity-50"
              >
                {removingPhoto ? "Removing…" : "Remove photo"}
              </button>
            </div>
          )}
          <input
            id={photoInputId}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="text-sm text-muted-foreground file:mr-3 file:rounded-md file:border file:border-border file:bg-transparent file:px-3 file:py-1 file:text-xs file:font-medium"
          />
        </Field>
      </FieldGroup>

      {serverError && <p role="alert" className="text-sm text-destructive">{serverError}</p>}

      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={submitting}>
          {submitting ? "Saving…" : "Save"}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
