"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Store } from "@repo/shared";
import StoreLogo from "@/components/StoreLogo";
import { apiFetch } from "@/lib/api";

const button =
  "inline-block rounded-full border border-accent px-5 py-2 font-semibold text-accent transition-colors duration-300 hover:bg-accent hover:text-white";

// The stores of the logged-in owner
export default function MyStores({ ownerId }: { ownerId: number }) {
  const [stores, setStores] = useState<Store[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let ignore = false;

    apiFetch<Store[]>("/api/stores")
      .then((all) => {
        if (!ignore) setStores(all.filter((store) => store.ownerId === ownerId));
      })
      .catch((error) => {
        console.error("Could not load the stores:", error);
        if (!ignore) setFailed(true);
      });

    return () => {
      ignore = true;
    };
  }, [ownerId]);

  if (failed) {
    return (
      <p role="alert" className="mt-8">
        Your stores could not be loaded. Please refresh the page in a moment.
      </p>
    );
  }
  if (!stores) return <p className="mt-8 text-muted">Loading...</p>;

  return (
    <>
      {stores.length === 0 ? (
        <p className="mt-8">You have no store yet.</p>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stores.map((store) => (
            <li key={store.id} className="rounded-lg border border-border p-6">
              <StoreLogo store={store} />
              <h2 className="mt-3 text-lg font-semibold break-words">{store.name}</h2>
              <p className="mt-3 flex justify-center gap-6">
                <Link href={`/dashboard/stores/${store.id}/products`} className="text-accent hover:underline">
                  Products
                </Link>
                <Link href={`/dashboard/stores/${store.id}`} className="text-accent hover:underline">
                  Edit
                </Link>
                <Link href={`/stores/${store.id}`} className="text-accent hover:underline">
                  View
                </Link>
              </p>
            </li>
          ))}
        </ul>
      )}
      <Link href="/dashboard/stores/new" className={`mt-8 ${button}`}>
        Create a store
      </Link>
    </>
  );
}
