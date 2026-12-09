"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createRegistryItemSchema, type CreateRegistryItemInput } from "@/modules/registry-item/application/schemas/create-registry-item.schema";
import { createRegistryItemAction } from "@/modules/registry-item/application/actions/create-registry-item-action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";

export function AddItemForm({ registryId }: { registryId: string }) {
  const router = useRouter();
  const fileInputId = "add-item-photo";
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { control, handleSubmit, reset } = useForm<CreateRegistryItemInput>({
    resolver: zodResolver(createRegistryItemSchema),
    defaultValues: { name: "", notes: "", shopUrl: "" },
  });

  async function onSubmit(values: CreateRegistryItemInput) {
    setServerError(null);
    setSubmitting(true);

    const fd = new FormData();
    fd.append("registryId", registryId);
    fd.append("name", values.name);
    if (values.notes) fd.append("notes", values.notes);
    if (values.shopUrl) fd.append("shopUrl", values.shopUrl);

    // Read the file input directly from the DOM — not via ref during render
    const fileInput = document.getElementById(fileInputId) as HTMLInputElement | null;
    const file = fileInput?.files?.[0];
    if (file) fd.append("photo", file);

    const result = await createRegistryItemAction(fd);
    setSubmitting(false);

    if (!result.success) {
      setServerError(result.error ?? "Something went wrong.");
      return;
    }
    reset();
    if (fileInput) fileInput.value = "";
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <FieldGroup>
        <Controller
          name="name"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="item-name">Item name *</FieldLabel>
              <Input id="item-name" placeholder="e.g. Stand mixer" {...field} aria-invalid={fieldState.invalid} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="notes"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="item-notes">Notes (optional)</FieldLabel>
              <Input id="item-notes" placeholder="Color, size, model…" {...field} aria-invalid={fieldState.invalid} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="shopUrl"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="item-shopUrl">Shop link (optional)</FieldLabel>
              <Input id="item-shopUrl" type="url" placeholder="https://…" {...field} aria-invalid={fieldState.invalid} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Field>
          <FieldLabel htmlFor={fileInputId}>Photo (optional)</FieldLabel>
          <input
            id={fileInputId}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="text-sm text-muted-foreground file:mr-3 file:rounded-md file:border file:border-border file:bg-transparent file:px-3 file:py-1 file:text-xs file:font-medium"
          />
        </Field>
      </FieldGroup>

      {serverError && <p role="alert" className="text-sm text-destructive">{serverError}</p>}

      <Button type="submit" disabled={submitting}>
        {submitting ? "Adding…" : "Add item"}
      </Button>
    </form>
  );
}
