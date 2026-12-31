"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { StoreWithProducts } from "@repo/shared";
import { ApiError, apiFetch } from "@/lib/api";

type Props = {
  id: string;
  ownerId: number;
  children: (store: StoreWithProducts) => ReactNode;
};

// Loads a store with its products, and shows its content only to the person who owns it
export default function OwnStore({ id, ownerId, children }: Props) {
  const [store, setStore] = useState<StoreWithProducts | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    apiFetch<StoreWithProducts>(`/api/stores/${encodeURIComponent(id)}`)
      .then((result) => {
        if (!ignore) setStore(result);
      })
      .catch((err) => {
        if (ignore) return;
        setError(
          err instanceof ApiError && err.status === 404
            ? "Store not found."
            : "This store could not be loaded. Please refresh the page in a moment.",
        );
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  if (error) {
    return (
      <p role="alert" className="mt-8">
        {error}
      </p>
    );
  }
  if (!store) return <p className="mt-8 text-muted">Loading...</p>;
  if (store.ownerId !== ownerId) {
    return (
      <p role="alert" className="mt-8">
        This is not your store.
      </p>
    );
  }

  return children(store);
}
