"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useHydrated, useSession, type AuthResponse } from "@/lib/auth";

// Shows its content only to a logged-in admin.
// This is for the interface only: the API checks the token and the role on every change.
export default function AdminOnly({ children }: { children: (session: AuthResponse) => ReactNode }) {
  const hydrated = useHydrated();
  const session = useSession();

  if (!hydrated) return <p className="py-12 text-center text-muted">Loading...</p>;

  if (!session) {
    return (
      <p className="py-12 text-center">
        <Link href="/login" className="text-accent underline">
          Log in
        </Link>{" "}
        with an admin account to manage categories.
      </p>
    );
  }

  if (session.user.role !== "ADMIN") {
    return <p className="py-12 text-center">Only admins can manage categories.</p>;
  }

  return children(session);
}
