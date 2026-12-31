"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useHydrated, useSession, type AuthResponse } from "@/lib/auth";

// Shows its content only to a logged-in store owner.
// This is for the interface only: the API checks the token and the role on every change.
export default function OwnerOnly({ children }: { children: (session: AuthResponse) => ReactNode }) {
  const hydrated = useHydrated();
  const session = useSession();

  if (!hydrated) return <p className="py-12 text-center text-muted">Loading...</p>;

  if (!session) {
    return (
      <p className="py-12 text-center">
        <Link href="/login" className="text-accent underline">
          Log in
        </Link>{" "}
        with a store owner account to manage your stores.
      </p>
    );
  }

  if (session.user.role !== "STORE_OWNER") {
    return <p className="py-12 text-center">Only store owners can use the dashboard.</p>;
  }

  return children(session);
}
