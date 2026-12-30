import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CategoryWithProducts, Store } from "@repo/shared";
import ProductCard from "@/components/ProductCard";
import { ApiError, apiFetch } from "@/lib/api";

// cache(): generateMetadata and the page share one API call per request
const getCategory = cache(async (id: string) => {
  try {
    return await apiFetch<CategoryWithProducts>(`/api/categories/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    console.error("Could not load the category:", error);
    return null;
  }
});

export async function generateMetadata({ params }: PageProps<"/categories/[id]">): Promise<Metadata> {
  const { id } = await params;
  const category = await getCategory(id);
  return { title: category?.name ?? "Category" };
}

export default async function CategoryPage({ params }: PageProps<"/categories/[id]">) {
  const { id } = await params;
  const [category, stores] = await Promise.all([
    getCategory(id),
    // Store names are a bonus: the products are still shown if this call fails
    apiFetch<Store[]>("/api/stores").catch(() => []),
  ]);

  if (!category) {
    return (
      <p role="alert" className="py-12 text-center">
        This category could not be loaded. Please refresh the page in a moment.
      </p>
    );
  }

  const storeNames = new Map(stores.map((store) => [store.id, store.name]));

  return (
    <section className="py-12 text-center">
      <Link href="/categories" className="text-sm text-accent hover:underline">
        All categories
      </Link>
      <h1 className="mt-2 text-3xl font-bold break-words">{category.name}</h1>

      {category.products.length === 0 ? (
        <p className="mt-8">No products in this category yet.</p>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
          {category.products.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} storeName={storeNames.get(product.storeId)} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
