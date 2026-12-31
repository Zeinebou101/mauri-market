"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Store } from "@repo/shared";
import { ApiError, apiFetch } from "@/lib/api";
import { clearSession } from "@/lib/auth";

const field = "mt-1 w-full rounded border border-border bg-background px-3 py-2";

// Creates a store, or edits it when "store" is given
export default function StoreForm({ token, store }: { token: string; store?: Store }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)));
    setError("");
    setPending(true);
    try {
      await apiFetch<Store>(store ? `/api/stores/${store.id}` : "/api/stores", {
        method: store ? "PUT" : "POST",
        headers: { Authorization: `Bearer ${token}` },
        body,
      });
      router.push("/dashboard");
    } catch (err) {
      // An expired or invalid token: forget the session
      if (err instanceof ApiError && err.status === 401) clearSession();
      else setError(err instanceof ApiError ? err.message : "Could not reach the server. Please try again.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-8 flex flex-col gap-4 text-left">
      <label>
        Store name
        <input name="name" required pattern=".*\S.*" defaultValue={store?.name} className={field} />
      </label>
      <label>
        Store email
        <input name="email" type="email" required defaultValue={store?.email} className={field} />
      </label>
      <label>
        Phone number (optional)
        <input name="number" type="tel" defaultValue={store?.number ?? ""} className={field} />
      </label>
      <label>
        Description (optional)
        <textarea name="description" rows={4} defaultValue={store?.description ?? ""} className={field} />
      </label>
      <label>
        Logo link (optional)
        <input name="logo" type="url" placeholder="https://..." defaultValue={store?.logo ?? ""} className={field} />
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
        {pending ? "Saving..." : store ? "Save changes" : "Create store"}
      </button>
      <Link href="/dashboard" className="text-center text-sm text-muted hover:underline">
        Cancel
      </Link>
    </form>
  );
}
