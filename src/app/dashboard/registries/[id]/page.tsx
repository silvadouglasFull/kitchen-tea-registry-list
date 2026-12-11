import { getAuthenticatedUser } from "@/lib/session";
import { RegistryItemInternal } from "@/modules/registry-item/domain/schemas/registry-item.schema";
import { registryService } from "@/modules/registry/application/services/registry-service";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getItemsByRegistryId } from "./action";
import { AddItemForm } from "./add-item-form";
import { ItemList } from "./item-list";

export const dynamic = "force-dynamic";
export const metadata = { title: "Registry — Kitchen Tea Registry" };

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function RegistryDetailPage({ params }: PageProps) {
  const { id } = await params;
  const user = await getAuthenticatedUser();
  if (!user) redirect("/auth/sign-in");

  const registries = await registryService.listByUserId(user.id);
  const registry = registries.find((r) => r.id === id);
  if (!registry) notFound();

  const items = await getItemsByRegistryId(registry.id, user.id) as RegistryItemInternal[]

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-1">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold">{registry.title}</h1>
            {registry.description && (
              <p className="mt-1 text-sm text-muted-foreground">{registry.description}</p>
            )}
          </div>
          <Link
            href={`/dashboard/registries/${id}/edit`}
            className="shrink-0 rounded-lg border border-border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
          >
            Edit
          </Link>
        </div>
        {registry.expirationAt && (
          <p className="text-xs text-muted-foreground">
            Event date:{" "}
            {new Date(registry.expirationAt).toLocaleDateString("en-AU", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        )}
      </div>

      <div className="mb-8 rounded-xl border border-border bg-card p-4">
        <h2 className="mb-4 text-sm font-semibold">Add an item</h2>
        <AddItemForm registryId={id} />
      </div>

      <h2 className="mb-4 text-sm font-semibold">
        Gift items {items.length > 0 && `(${items.length})`}
      </h2>
      <ItemList items={items} />
    </section>
  );
}
