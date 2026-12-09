import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/session";
import { SignInButton } from "./sign-in-button";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in — Kitchen Tea Registry" };

export default async function SignInPage() {
  const user = await getAuthenticatedUser();
  if (user) redirect("/dashboard");

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4 py-20">
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-2xl font-bold tracking-tight">Sign in</h1>
        <p className="text-sm text-muted-foreground">
          Use your Google account to access your kitchen tea registry.
        </p>
      </div>
      <div className="w-full max-w-xs rounded-xl border border-border bg-card p-6 shadow-sm">
        <SignInButton />
      </div>
    </main>
  );
}
