"use client";

import { useEffect, useState } from "react";
import type { Category } from "@repo/shared";
import AdminOnly from "@/components/AdminOnly";
import CategoryForm from "@/components/CategoryForm";
import { ApiError, apiFetch } from "@/lib/api";
import { clearSession } from "@/lib/auth";

function CategoryManager({ token }: { token: string }) {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  // Load the list once, when the page opens
  useEffect(() => {
    apiFetch<Category[]>("/api/categories")
      .then(setCategories)
      .catch(() => setFailed(true));
  }, []);

  // Adds the new category, or replaces the edited one, then keeps the list sorted
  function save(saved: Category) {
    setCategories((current) =>
      [...(current ?? []).filter((item) => item.id !== saved.id), saved].sort((a, b) =>
        a.name.localeCompare(b.name),
      ),
    );
    setEditingId(null);
  }

  async function remove(category: Category) {
    const question = `Delete "${category.name}"? Its products are kept, without a category.`;
    if (!window.confirm(question)) return;
    setError("");
    setDeletingId(category.id);
    try {
      await apiFetch(`/api/categories/${category.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      setCategories((current) => (current ?? []).filter((item) => item.id !== category.id));
    } catch (err) {
      // An expired or invalid token: forget the session
      if (err instanceof ApiError && err.status === 401) clearSession();
      else setError(err instanceof ApiError ? err.message : "Could not reach the server. Please try again.");
    }
    setDeletingId(null);
  }

  if (failed) {
    return (
      <p role="alert" className="mt-8">
        Categories could not be loaded. Please refresh the page.
      </p>
    );
  }
  if (!categories) return <p className="mt-8 text-muted">Loading...</p>;

  return (
    <div className="mt-8">
      <CategoryForm token={token} onSaved={save} />

      {error && (
        <p role="alert" className="mt-4 text-sm font-medium">
          {error}
        </p>
      )}

      {categories.length === 0 ? (
        <p className="mt-8">No categories yet.</p>
      ) : (
        <ul className="mt-8 divide-y divide-border text-left">
          {categories.map((category) => (
            <li key={category.id} className="py-3">
              {editingId === category.id ? (
                <CategoryForm
                  token={token}
                  category={category}
                  onSaved={save}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <span className="min-w-0 break-words">{category.name}</span>
                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={() => setEditingId(category.id)}
                      className="text-accent hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(category)}
                      disabled={deletingId === category.id}
                      className="text-danger hover:underline disabled:opacity-50"
                    >
                      {deletingId === category.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function AdminCategories() {
  return <AdminOnly>{({ token }) => <CategoryManager token={token} />}</AdminOnly>;
}
