import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import type { Store } from "@repo/shared";
import StoreLogo from "@/components/StoreLogo";
import { apiFetch } from "@/lib/api";

export const metadata: Metadata = { title: "Stores" };

export default async function StoresPage() {
  // Render on each request: the API is not running while the app is being built
  await connection();
  const stores = await apiFetch<Store[]>("/api/stores").catch((error) => {
    console.error("Could not load the stores:", error);
    return null;
  });

  return (
    <section className="py-12 text-center">
      <h1 className="text-3xl font-bold">Stores</h1>

      {!stores ? (
        <p role="alert" className="mt-8">
          Stores could not be loaded. Please refresh the page in a moment.
        </p>
      ) : stores.length === 0 ? (
        <p className="mt-8">No stores yet.</p>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stores.map((store) => (
            <li key={store.id}>
              <Link
                href={`/stores/${store.id}`}
                className="block h-full rounded-lg border border-border p-6 transition-colors duration-300 hover:border-accent"
              >
                <StoreLogo store={store} />
                <h2 className="mt-3 text-lg font-semibold break-words">{store.name}</h2>
                {store.description && (
                  <p className="mt-1 line-clamp-2 text-sm text-muted">{store.description}</p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
