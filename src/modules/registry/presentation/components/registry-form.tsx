"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createRegistrySchema,
  type CreateRegistryInput,
} from "../../application/schemas/create-registry.schema";
import {
  updateRegistrySchema,
  type UpdateRegistryInput,
} from "../../application/schemas/update-registry.schema";
import { createRegistryAction } from "../../application/actions/create-registry-action";
import { updateRegistryAction } from "../../application/actions/update-registry-action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Converts a full ISO string (e.g. from the database) to the
 * "YYYY-MM-DDTHH:mm" format required by <input type="datetime-local">.
 */
function isoToDatetimeLocal(iso?: string): string {
  if (!iso) return "";
  // ISO strings from the DB may include seconds/ms and a timezone offset.
  // datetime-local only accepts "YYYY-MM-DDTHH:mm", so we slice to 16 chars.
  return iso.slice(0, 16);
}

/**
 * Converts the raw "YYYY-MM-DDTHH:mm" value from a datetime-local input
 * to a full ISO 8601 string suitable for the Server Action / database.
 * Returns undefined when the value is empty.
 */
function datetimeLocalToIso(value: string): string | undefined {
  if (!value) return undefined;
  return new Date(value).toISOString();
}

// ── Public API ────────────────────────────────────────────────────────────────

interface CreateProps {
  mode: "create";
}

interface EditProps {
  mode: "edit";
  registryId: string;
  defaultValues: { title: string; description?: string; expirationAt?: string };
}

export type RegistryFormProps = CreateProps | EditProps;

export function RegistryForm(props: RegistryFormProps) {
  if (props.mode === "edit") return <EditRegistryForm {...props} />;
  return <CreateRegistryForm />;
}

// ── Create form ───────────────────────────────────────────────────────────────

function CreateRegistryForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<CreateRegistryInput>({
    resolver: zodResolver(createRegistrySchema),
    defaultValues: { title: "", description: "", expirationAt: "" },
  });

  async function onSubmit(values: CreateRegistryInput) {
    setServerError(null);
    const result = await createRegistryAction({
      title: values.title,
      description: values.description || undefined,
      // The form stores "YYYY-MM-DDTHH:mm"; convert to full ISO for the action.
      expirationAt: datetimeLocalToIso(values.expirationAt ?? ""),
    });
    if (!result.success) {
      setServerError(result.error ?? "Something went wrong.");
      return;
    }
    router.push(`/dashboard/registries/${result.data!.id}`);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <FieldGroup>
        <Controller
          name="title"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="reg-title">Registry title *</FieldLabel>
              <Input
                id="reg-title"
                placeholder="e.g. Ana & João's Kitchen Tea"
                {...field}
                value={field.value ?? ""}
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="description"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="reg-desc">Welcome message (optional)</FieldLabel>
              <textarea
                id="reg-desc"
                rows={3}
                placeholder="A short message for your guests…"
                className="w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
                {...field}
                value={field.value ?? ""}
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="expirationAt"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="reg-exp">Wedding / event date (optional)</FieldLabel>
              <Input
                id="reg-exp"
                type="datetime-local"
                value={field.value ?? ""}
                onChange={(e) => field.onChange(e.target.value)}
                onBlur={field.onBlur}
                name={field.name}
                ref={field.ref}
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
      </FieldGroup>

      {serverError && (
        <p role="alert" className="text-sm text-destructive">
          {serverError}
        </p>
      )}

      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Create registry"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

// ── Edit form ─────────────────────────────────────────────────────────────────

function EditRegistryForm({ registryId, defaultValues }: EditProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<UpdateRegistryInput>({
    resolver: zodResolver(updateRegistrySchema),
    defaultValues: {
      title: defaultValues.title,
      description: defaultValues.description ?? "",
      // Convert the stored ISO string to datetime-local format for the input.
      expirationAt: isoToDatetimeLocal(defaultValues.expirationAt),
    },
  });

  async function onSubmit(values: UpdateRegistryInput) {
    setServerError(null);
    const result = await updateRegistryAction(registryId, {
      title: values.title,
      description: values.description || undefined,
      expirationAt: datetimeLocalToIso(values.expirationAt ?? ""),
    });
    if (!result.success) {
      setServerError(result.error ?? "Something went wrong.");
      return;
    }
    router.push(`/dashboard/registries/${registryId}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <FieldGroup>
        <Controller
          name="title"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="reg-title">Registry title</FieldLabel>
              <Input
                id="reg-title"
                placeholder="e.g. Ana & João's Kitchen Tea"
                {...field}
                value={field.value ?? ""}
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="description"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="reg-desc">Welcome message (optional)</FieldLabel>
              <textarea
                id="reg-desc"
                rows={3}
                placeholder="A short message for your guests…"
                className="w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
                {...field}
                value={field.value ?? ""}
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="expirationAt"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="reg-exp">Wedding / event date (optional)</FieldLabel>
              <Input
                id="reg-exp"
                type="datetime-local"
                value={field.value ?? ""}
                onChange={(e) => field.onChange(e.target.value)}
                onBlur={field.onBlur}
                name={field.name}
                ref={field.ref}
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
      </FieldGroup>

      {serverError && (
        <p role="alert" className="text-sm text-destructive">
          {serverError}
        </p>
      )}

      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save changes"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
