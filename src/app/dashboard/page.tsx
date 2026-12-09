import Link from "next/link";
import { getAuthenticatedUser } from "@/lib/session";
import { registryService } from "@/modules/registry/application/services/registry-service";
import { RegistryCard } from "./registry-card";

export const dynamic = "force-dynamic";
export const metadata = { title: "My Registries — Kitchen Tea Registry" };

export default async function DashboardPage() {
  const user = await getAuthenticatedUser();
  if (!user) return null; // layout already redirects

  const registries = await registryService.listByUserId(user.id);

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold">My registries</h1>
        <Link
          href="/dashboard/registries/new"
          className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80"
        >
          + New registry
        </Link>
      </div>

      {registries.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-16 text-center text-muted-foreground">
          <p className="mb-3 text-sm">You have no registries yet.</p>
          <Link
            href="/dashboard/registries/new"
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            Create your first registry
          </Link>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {registries.map((registry) => (
            <RegistryCard key={registry.id} registry={registry} />
          ))}
        </ul>
      )}
    </section>
  );
}
