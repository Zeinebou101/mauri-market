"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Store } from "@repo/shared";
import { ApiError, apiFetch } from "@/lib/api";
import { clearSession, useSession, type AuthResponse } from "@/lib/auth";

type Me = AuthResponse["user"] & { number: string | null };

const roles = { CUSTOMER: "Customer", STORE_OWNER: "Store owner", ADMIN: "Admin" };

// The person icon and the side panel it opens
export default function ProfileMenu() {
  const token = useSession()?.token;
  const panel = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [me, setMe] = useState<Me | null>(null);
  const [stores, setStores] = useState<Store[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!token || !open) return;
    let ignore = false;

    apiFetch<Me>("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } })
      .then(async (user) => {
        if (ignore) return;
        setFailed(false);
        setMe(user);
        const all = user.role === "STORE_OWNER" ? await apiFetch<Store[]>("/api/stores") : [];
        if (!ignore) setStores(all.filter((store) => store.ownerId === user.id));
      })
      .catch((error) => {
        // An expired or invalid token: forget the session
        if (error instanceof ApiError && error.status === 401) clearSession();
        else if (!ignore) setFailed(true);
      });

    return () => {
      ignore = true;
    };
  }, [token, open]);

  if (!token) return null;

  const close = () => panel.current?.close();

  return (
    <>
      <button
        type="button"
        aria-label="My profile"
        className="order-last ml-12 rounded-full border border-border p-1 hover:text-accent"
        onClick={() => {
          panel.current?.showModal();
          setOpen(true);
        }}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" />
        </svg>
      </button>

      {/* A dialog closes with the Escape key; a click outside the panel closes it too */}
      <dialog
        ref={panel}
        aria-label="My profile"
        onClose={() => setOpen(false)}
        onClick={(event) => event.target === event.currentTarget && close()}
        className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-72 max-w-full border-l border-border bg-background p-0 text-foreground backdrop:bg-black/40"
      >
        <div className="flex min-h-full flex-col p-6">
          <button type="button" aria-label="Close" className="self-end text-2xl" onClick={close}>
            &times;
          </button>

          {failed ? (
            <p role="alert">Your profile could not be loaded. Please try again.</p>
          ) : !me ? (
            <p className="text-muted">Loading...</p>
          ) : (
            <>
              <p className="text-xl font-bold text-accent">{roles[me.role]}</p>
              <dl className="mt-4 space-y-3">
                <div>
                  <dt className="text-sm text-muted">Name</dt>
                  <dd className="break-words">{me.name}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted">Phone number</dt>
                  <dd>{me.number ?? "Not provided"}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted">Email</dt>
                  <dd className="break-all">{me.email}</dd>
                </div>
              </dl>
              {stores.length > 0 && (
                <>
                  <h2 className="mt-6 font-semibold">My stores</h2>
                  <ul>
                    {stores.map((store) => (
                      <li key={store.id}>
                        <Link href={`/stores/${store.id}`} className="text-accent hover:underline" onClick={close}>
                          {store.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </>
          )}

          <button
            type="button"
            className="mt-auto rounded-full border border-accent px-5 py-2 font-semibold text-accent hover:bg-accent hover:text-white"
            onClick={() => {
              close();
              setMe(null);
              setStores([]);
              clearSession();
            }}
          >
            Log out
          </button>
        </div>
      </dialog>
    </>
  );
}
