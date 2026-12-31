"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import type { Category, Product } from "@repo/shared";
import { ApiError, apiFetch } from "@/lib/api";
import { clearSession } from "@/lib/auth";

const field = "mt-1 w-full rounded border border-border bg-background px-3 py-2";

type Props = { token: string; storeId: number; product?: Product };

// Adds a product to a store, or edits it when "product" is given
export default function ProductForm({ token, storeId, product }: Props) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const back = `/dashboard/stores/${storeId}/products`;

  useEffect(() => {
    let ignore = false;

    apiFetch<Category[]>("/api/categories")
      .then((result) => {
        if (!ignore) setCategories(result);
      })
      .catch((err) => {
        console.error("Could not load the categories:", err);
        if (!ignore) setFailed(true);
      });

    return () => {
      ignore = true;
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    // The API expects numbers for the stock and the category, and null for "no category"
    const body = JSON.stringify({
      ...values,
      stock: Number(values["stock"]),
      categoryId: values["categoryId"] ? Number(values["categoryId"]) : null,
      storeId,
    });
    setError("");
    setPending(true);
    try {
      await apiFetch<Product>(product ? `/api/products/${product.id}` : "/api/products", {
        method: product ? "PUT" : "POST",
        headers: { Authorization: `Bearer ${token}` },
        body,
      });
      router.push(back);
    } catch (err) {
      // An expired or invalid token: forget the session
      if (err instanceof ApiError && err.status === 401) clearSession();
      else setError(err instanceof ApiError ? err.message : "Could not reach the server. Please try again.");
      setPending(false);
    }
  }

  // Without the list, saving would remove the category of the product
  if (failed) {
    return (
      <p role="alert" className="mt-8">
        The categories could not be loaded. Please refresh the page in a moment.
      </p>
    );
  }
  if (!categories) return <p className="mt-8 text-muted">Loading...</p>;

  return (
    <form onSubmit={submit} className="mt-8 flex flex-col gap-4 text-left">
      <label>
        Product name
        <input name="name" required pattern=".*\S.*" defaultValue={product?.name} className={field} />
      </label>
      <label>
        Price (MRU)
        <input
          name="price"
          type="number"
          required
          min="0.01"
          max="99999999.99"
          step="0.01"
          defaultValue={product?.price}
          className={field}
        />
      </label>
      <label>
        Stock
        <input
          name="stock"
          type="number"
          required
          min="0"
          max="1000000"
          step="1"
          defaultValue={product?.stock ?? 0}
          className={field}
        />
      </label>
      <label>
        Category
        <select name="categoryId" defaultValue={product?.categoryId ?? ""} className={field}>
          <option value="">No category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Description (optional)
        <textarea name="description" rows={4} defaultValue={product?.description ?? ""} className={field} />
      </label>
      <label>
        Image link (optional)
        <input name="image" type="url" placeholder="https://..." defaultValue={product?.image ?? ""} className={field} />
      </label>

      {error && (
        <p role="alert" className="text-sm font-medium">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-full border border-accent px-5 py-2 font-semibold text-accent transition-colors duration-300 hover:bg-accent hover:text-white disabled:opacity-50"
      >
        {pending ? "Saving..." : product ? "Save changes" : "Add product"}
      </button>
      <Link href={back} className="text-center text-sm text-muted hover:underline">
        Cancel
      </Link>
    </form>
  );
}
