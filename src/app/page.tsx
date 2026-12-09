import { redirect } from "next/navigation";
import Link from "next/link";
import { getAuthenticatedUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getAuthenticatedUser();
  if (user) redirect("/dashboard");

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4 py-20 text-center">
      <div className="flex flex-col items-center gap-3">
        <h1 className="text-4xl font-bold tracking-tight">Kitchen Tea Registry</h1>
        <p className="max-w-md text-lg text-muted-foreground">
          Create a beautiful gift registry for your kitchen tea and share it with
          your guests.
        </p>
      </div>
      <Link
        href="/auth/sign-in"
        className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80"
      >
        Get started
      </Link>
    </main>
  );
}
