import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { StoreWithProducts } from "@repo/shared";
import ProductCard from "@/components/ProductCard";
import StoreLogo from "@/components/StoreLogo";
import { ApiError, apiFetch } from "@/lib/api";

// cache(): generateMetadata and the page share one API call per request
const getStore = cache(async (id: string) => {
  try {
    return await apiFetch<StoreWithProducts>(`/api/stores/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    console.error("Could not load the store:", error);
    return null;
  }
});

export async function generateMetadata({ params }: PageProps<"/stores/[id]">): Promise<Metadata> {
  const { id } = await params;
  const store = await getStore(id);
  return { title: store?.name ?? "Store" };
}

export default async function StorePage({ params }: PageProps<"/stores/[id]">) {
  const { id } = await params;
  const store = await getStore(id);

  if (!store) {
    return (
      <p role="alert" className="py-12 text-center">
        This store could not be loaded. Please refresh the page in a moment.
      </p>
    );
  }

  return (
    <section className="py-12 text-center">
      <Link href="/stores" className="text-sm text-accent hover:underline">
        All stores
      </Link>
      <div className="mt-4">
        <StoreLogo store={store} />
      </div>
      <h1 className="mt-3 text-3xl font-bold break-words">{store.name}</h1>
      {store.description && <p className="mx-auto mt-2 max-w-2xl text-muted">{store.description}</p>}
      <p className="mt-3 flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm">
        <a href={`mailto:${store.email}`} className="text-accent break-all hover:underline">
          {store.email}
        </a>
        {store.number && (
          <a href={`tel:${store.number}`} className="text-accent hover:underline">
            {store.number}
          </a>
        )}
      </p>

      <h2 className="mt-10 text-2xl font-bold">Products</h2>
      {store.products.length === 0 ? (
        <p className="mt-8">This store has no products yet.</p>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
          {store.products.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
