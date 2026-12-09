import { RegistryForm } from "@/modules/registry/presentation/components/registry-form";

export const metadata = { title: "New Registry — Kitchen Tea Registry" };

export default function NewRegistryPage() {
  return (
    <section className="mx-auto w-full max-w-lg px-4 py-10">
      <h1 className="mb-6 text-xl font-semibold">Create a new registry</h1>
      <RegistryForm mode="create" />
    </section>
  );
}
