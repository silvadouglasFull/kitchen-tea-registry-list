import { getAuthenticatedUser } from "@/lib/session";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LandingFeatures } from "../components/landing-features";
import { LandingHero } from "../components/landing-hero";
import { LandingSteps } from "../components/landing-steps";
import { inter, playfairDisplay } from "./r/[slug]/constants";
import { renderPlayfairWithItalicAmpersand } from "./r/[slug]/render-playfair-with-italic-ampersand";
import { RegistryBackground } from "./registry-background";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getAuthenticatedUser();
  if (user) redirect("/dashboard");

  return (
    <RegistryBackground className={inter.className}>
      {/* Top navigation bar */}
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 pt-6">
        <Link
          href="/"
          className={`${playfairDisplay.className} text-xl font-semibold tracking-tight text-white`}
        >
          {renderPlayfairWithItalicAmpersand("Kitchen Tea & Registry")}
        </Link>

        <Link
          href="/auth/sign-in"
          className={`${inter.className} inline-flex h-9 items-center justify-center rounded-full border border-[#ff96aa]/30 bg-[#862638]/45 px-5 text-xs font-semibold text-white backdrop-blur-xs transition hover:border-[#ff96aa] hover:bg-[#862638]/75`}
        >
          Sign In
        </Link>
      </header>

      <main>
        <LandingHero />
        <LandingFeatures />
        <LandingSteps />
      </main>

      <footer className="mx-auto mt-8 w-full max-w-5xl border-t border-[#ff96aa]/15 px-4 py-8 text-center text-xs text-[#c2949d]">
        Kitchen Tea Registry — Thoughtful wishlists made simple to share. | Developed by <Link href={'https://dswebdev.com.br/'}>DS Web Dev</Link>
      </footer>
    </RegistryBackground>
  );
}