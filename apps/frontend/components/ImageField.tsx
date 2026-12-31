"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { ApiError, apiFetch } from "@/lib/api";
import { clearSession } from "@/lib/auth";

const field = "mt-1 w-full rounded border border-border bg-background px-3 py-2";
const MAX_SIZE = 5 * 1024 * 1024;

type Signature = { uploadUrl: string; fields: Record<string, string> };

type Props = { token: string; name: string; label: string; defaultValue?: string | null };

// Sends the chosen file to Cloudinary and keeps its link in the "name" field of the form
export default function ImageField({ token, name, label, defaultValue }: Props) {
  const link = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(defaultValue ?? "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setError("");
    if (file.size > MAX_SIZE) {
      setError("The image must be 5 MB or less.");
      input.value = "";
      return;
    }

    setUploading(true);
    // Stops the form from being saved before the upload ends
    link.current?.setCustomValidity("Please wait for the image to finish uploading.");
    try {
      const { uploadUrl, fields } = await apiFetch<Signature>("/api/uploads/signature", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const body = new FormData();
      for (const [key, value] of Object.entries(fields)) body.append(key, value);
      body.append("file", file);

      const res = await fetch(uploadUrl, { method: "POST", body });
      if (!res.ok) {
        const details = await res.json().catch(() => null);
        console.error("Cloudinary upload failed:", res.status, details?.error?.message);
        throw new Error(`Upload failed (${res.status})`);
      }
      const { secure_url } = (await res.json()) as { secure_url: string };
      // Asks for a smaller, compressed copy: this uses less of the free monthly credits
      setUrl(secure_url.replace("/image/upload/", "/image/upload/c_limit,w_1200,q_auto,f_auto/"));
    } catch (err) {
      // An expired or invalid token: forget the session
      if (err instanceof ApiError && err.status === 401) clearSession();
      else setError(err instanceof ApiError ? err.message : "The image could not be uploaded. Please try again.");
      input.value = "";
    }
    link.current?.setCustomValidity("");
    setUploading(false);
  }

  return (
    <fieldset>
      <legend>{label} (optional)</legend>
      {url && (
        // Images can come from any website, so next/image is not used here
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" className="mt-2 h-32 w-32 rounded-lg border border-border object-cover" />
      )}
      <label
            className={`mt-2 block w-fit rounded border border-border text-accent px-4 py-2 text-sm font-medium focus-within:ring-2 ${
                uploading ? "cursor-wait opacity-50" : "cursor-pointer hover:underline"
            }`}
            >
            Choose an image
            <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                aria-label={`Upload: ${label}`}
                disabled={uploading}
                onChange={upload}
                className="sr-only"
            />
      </label>
      <input
        ref={link}
        name={name}
        type="url"
        aria-label={`Link: ${label}`}
        placeholder="or paste a link: https://..."
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        className={field}
      />
      {uploading && <p className="mt-1 text-sm text-muted">Uploading...</p>}
      {error && (
        <p role="alert" className="mt-1 text-sm font-medium">
          {error}
        </p>
      )}
    </fieldset>
  );
}
