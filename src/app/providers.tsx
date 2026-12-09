"use client";

import { SessionProvider } from "next-auth/react";

/**
 * Client-side providers wrapper.
 * SessionProvider is required for useSession() in client components.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
