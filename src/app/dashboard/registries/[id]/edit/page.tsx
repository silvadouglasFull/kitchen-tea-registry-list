import { notFound, redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/session";
import { registryService } from "@/modules/registry/application/services/registry-service";
import { RegistryForm } from "@/modules/registry/presentation/components/registry-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit Registry — Kitchen Tea Registry" };

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditRegistryPage({ params }: PageProps) {
  const { id } = await params;
  const user = await getAuthenticatedUser();
  if (!user) redirect("/auth/sign-in");

  const registries = await registryService.listByUserId(user.id);
  const registry = registries.find((r) => r.id === id);
  if (!registry) notFound();

  return (
    <section className="mx-auto w-full max-w-lg px-4 py-10">
      <h1 className="mb-6 text-xl font-semibold">Edit registry</h1>
      <RegistryForm
        mode="edit"
        registryId={id}
        defaultValues={{
          title: registry.title,
          description: registry.description ?? undefined,
          expirationAt: registry.expirationAt ?? undefined,
        }}
      />
    </section>
  );
}
