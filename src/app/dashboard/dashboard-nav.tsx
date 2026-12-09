"use client";

import Link from "next/link";
import Image from "next/image";
import { signOut } from "next-auth/react";
import type { AuthenticatedUser } from "@/lib/session";

interface DashboardNavProps {
  user: AuthenticatedUser;
  avatarUrl: string | null;
}

export function DashboardNav({ user, avatarUrl }: DashboardNavProps) {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/dashboard" className="text-sm font-semibold tracking-tight">
          Kitchen Tea Registry
        </Link>
        <nav className="flex items-center gap-4">
          <Link
            href="/dashboard"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            My registries
          </Link>
          <Link href="/dashboard/profile" aria-label="Profile">
            {avatarUrl ? (
              <Image
                src={avatarUrl}
                alt={user.name}
                width={32}
                height={32}
                className="rounded-full object-cover"
                unoptimized
              />
            ) : (
              <span className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-medium uppercase">
                {user.name.charAt(0)}
              </span>
            )}
          </Link>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Sign out
          </button>
        </nav>
      </div>
    </header>
  );
}
