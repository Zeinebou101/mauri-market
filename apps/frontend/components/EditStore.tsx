"use client";

import { useEffect, useState } from "react";
import type { StoreWithProducts } from "@repo/shared";
import StoreForm from "@/components/StoreForm";
import { ApiError, apiFetch } from "@/lib/api";

// Loads a store and shows its form, only to the person who owns it
export default function EditStore({ id, token, ownerId }: { id: string; token: string; ownerId: number }) {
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

  return <StoreForm token={token} store={store} />;
}
