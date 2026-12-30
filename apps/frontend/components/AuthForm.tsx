"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ApiError, apiFetch } from "@/lib/api";
import { saveSession, type AuthResponse } from "@/lib/auth";

const field = "mt-1 w-full rounded border border-border bg-background px-3 py-2";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const isRegister = mode === "register";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)));
    setError("");
    setPending(true);
    try {
      saveSession(await apiFetch<AuthResponse>(`/api/auth/${mode}`, { method: "POST", body }));
      router.push("/");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not reach the server. Please try again.");
      setPending(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-sm py-8">
      <h1 className="text-center text-3xl font-bold">{isRegister ? "Create an account" : "Log in"}</h1>

      <form onSubmit={submit} className="mt-8 flex flex-col gap-4">
        {isRegister && (
          <label>
            Name
            <input name="name" required autoComplete="name" className={field} />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" required autoComplete="email" className={field} />
        </label>
        {isRegister && (
          <label>
            Phone number (optional)
            <input name="number" type="tel" autoComplete="tel" className={field} />
          </label>
        )}
        <label>
          Password
          <input
            name="password"
            type="password"
            required
            minLength={isRegister ? 8 : undefined}
            maxLength={isRegister ? 72 : undefined}
            autoComplete={isRegister ? "new-password" : "current-password"}
            className={field}
          />
        </label>
        {isRegister && (
          <label>
            Account type
            <select name="role" defaultValue="CUSTOMER" className={field}>
              <option value="CUSTOMER">Customer</option>
              <option value="STORE_OWNER">Store owner</option>
            </select>
          </label>
        )}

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
          {pending ? "Please wait..." : isRegister ? "Create account" : "Log in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        {isRegister ? "Already have an account?" : "No account yet?"}{" "}
        <Link href={isRegister ? "/login" : "/register"} className="text-accent underline">
          {isRegister ? "Log in" : "Create one"}
        </Link>
      </p>
    </section>
  );
}
