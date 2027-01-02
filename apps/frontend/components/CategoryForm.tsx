"use client";

import { useState, type FormEvent } from "react";
import type { Category } from "@repo/shared";
import { ApiError, apiFetch } from "@/lib/api";
import { clearSession } from "@/lib/auth";

const button =
  "rounded-full border border-accent px-5 py-2 font-semibold text-accent transition-colors duration-300 hover:bg-accent hover:text-white disabled:opacity-50";

type Props = {
  token: string;
  category?: Category;
  onSaved: (category: Category) => void;
  onCancel?: () => void;
};

// Creates a category, or edits it when "category" is given
export default function CategoryForm({ token, category, onSaved, onCancel }: Props) {
  const [name, setName] = useState(category?.name ?? "");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const saved = await apiFetch<Category>(category ? `/api/categories/${category.id}` : "/api/categories", {
        method: category ? "PUT" : "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name }),
      });
      if (!category) setName(""); // empty the field for the next one
      onSaved(saved);
    } catch (err) {
      // An expired or invalid token: forget the session
      if (err instanceof ApiError && err.status === 401) clearSession();
      else setError(err instanceof ApiError ? err.message : "Could not reach the server. Please try again.");
    }
    setPending(false);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 text-left">
      <div className="flex flex-wrap gap-2">
        <input
          aria-label="Category name"
          placeholder="Category name"
          required
          pattern=".*\S.*"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="min-w-0 flex-1 rounded border border-border bg-background px-3 py-2"
        />
        <button type="submit" disabled={pending} className={button}>
          {pending ? "Saving..." : category ? "Save" : "Add"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="text-sm text-muted hover:underline">
            Cancel
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm font-medium">
          {error}
        </p>
      )}
    </form>
  );
}
