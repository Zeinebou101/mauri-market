"use client";

import Link from "next/link";
import { useState } from "react";
import type { Product, StoreWithProducts } from "@repo/shared";
import { ApiError, apiFetch } from "@/lib/api";
import { clearSession } from "@/lib/auth";

const priceFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

// The products of one store, with the links and buttons to manage them
export default function MyProducts({ store, token }: { store: StoreWithProducts; token: string }) {
  const [products, setProducts] = useState(() => [...store.products].sort((a, b) => a.id - b.id));
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<number | null>(null);
  const base = `/dashboard/stores/${store.id}/products`;

  async function remove(product: Product) {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    setError("");
    setDeleting(product.id);
    try {
      await apiFetch(`/api/products/${product.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts((list) => list.filter((item) => item.id !== product.id));
    } catch (err) {
      // An expired or invalid token: forget the session
      if (err instanceof ApiError && err.status === 401) clearSession();
      else setError(err instanceof ApiError ? err.message : "Could not reach the server. Please try again.");
    }
    setDeleting(null);
  }

  return (
    <>
      <p className="mt-2 text-muted break-words">{store.name}</p>
      <Link
        href={`${base}/new`}
        className="mt-6 inline-block rounded-full border border-accent px-5 py-2 font-semibold text-accent transition-colors duration-300 hover:bg-accent hover:text-white"
      >
        Add a product
      </Link>

      {error && (
        <p role="alert" className="mt-4 text-sm font-medium">
          {error}
        </p>
      )}

      {products.length === 0 ? (
        <p className="mt-8">This store has no products yet.</p>
      ) : (
        <ul className="mt-8 divide-y divide-border text-left">
          {products.map((product) => (
            <li key={product.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div className="min-w-0">
                <h2 className="font-medium break-words">{product.name}</h2>
                <p className="text-sm text-muted">
                  {priceFormat.format(Number(product.price))} MRU ·{" "}
                  {product.stock === 0 ? "Out of stock" : `${product.stock} in stock`}
                </p>
              </div>
              <div className="flex gap-4">
                <Link href={`${base}/${product.id}`} className="text-accent hover:underline">
                  Edit
                </Link>
                <button
                  type="button"
                  disabled={deleting !== null}
                  className="text-red-600 hover:underline disabled:opacity-50"
                  onClick={() => remove(product)}
                >
                  {deleting === product.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Link href="/dashboard" className="mt-8 inline-block text-sm text-muted hover:underline">
        Back to my stores
      </Link>
    </>
  );
}
