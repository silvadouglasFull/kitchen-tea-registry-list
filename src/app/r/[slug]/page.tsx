import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { registryService } from "@/modules/registry/application/services/registry-service";
import { registryItemService } from "@/modules/registry-item/application/services/registry-item-service";
import { db, registries } from "@/shared/database";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const data = await registryService.getPublicBySlug(slug);
  if (!data) return { title: "Registry not found" };
  return { title: `${data.title} — Kitchen Tea Registry` };
}

export default async function PublicRegistryPage({ params }: PageProps) {
  const { slug } = await params;

  // Fetch the public registry view (title, description, createdAt, organizerName)
  const registry = await registryService.getPublicBySlug(slug);
  if (!registry) notFound();

  // Resolve the registry id from slug to fetch items (no ownership check needed)
  const [row] = await db
    .select({ id: registries.id })
    .from(registries)
    .where(eq(registries.slug, slug))
    .limit(1);

  const items = row
    ? await registryItemService.listPublicByRegistryId(row.id)
    : [];

  const createdAt = new Date(registry.createdAt).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-12">
      {/* Registry header */}
      <header className="mb-8 flex flex-col gap-2 text-center">
        <p className="text-sm text-muted-foreground">
          Created by{" "}
          <span className="font-medium text-foreground">{registry.organizerName}</span>
        </p>
        <h1 className="text-3xl font-bold tracking-tight">{registry.title}</h1>
        {registry.description && (
          <p className="mx-auto max-w-md text-muted-foreground">{registry.description}</p>
        )}
        <p className="text-xs text-muted-foreground">Registry created {createdAt}</p>
      </header>

      {/* Items */}
      {items.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground">
          No gifts have been added to this registry yet.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {items.map((item, i) => (
            <li
              key={i}
              className="flex flex-col rounded-xl border border-border bg-card shadow-sm overflow-hidden"
            >
              {item.imageUrl && (
                <div className="relative aspect-video w-full overflow-hidden bg-muted">
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col gap-1 p-4">
                <span className="font-medium leading-snug">{item.name}</span>
                {item.notes && (
                  <span className="text-sm text-muted-foreground">{item.notes}</span>
                )}
                {item.shopUrl && (
                  <a
                    href={item.shopUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
                  >
                    View in store →
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <footer className="mt-12 text-center text-xs text-muted-foreground">
        <Link href="/" className="hover:underline">
          Kitchen Tea Registry
        </Link>
      </footer>
    </main>
  );
}
