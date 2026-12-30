import Link from "next/link";
import { connection } from "next/server";
import type { Category, Product, Store } from "@repo/shared";
import ProductCard from "@/components/ProductCard";
import { apiFetch } from "@/lib/api";
import CategoryList from "@/components/CategoryList";

async function getCatalog() {
  try {
    const [products, stores] = await Promise.all([
      apiFetch<Product[]>("/api/products"),
      apiFetch<Store[]>("/api/stores"),
    ]);
    return { products, stores };
  } catch (error) {
    console.error("Could not load the catalog:", error);
    return null;
  }
}

async function getCategories() {
  try {
    return await apiFetch<Category[]>("/api/categories");
  } catch (error) {
    console.error("Could not load the categories:", error);
    return null;
  }
}

export default async function Home() {

   // Render on each request: the API is not running while the app is being built
  await connection();
  const [catalog, categories] = await Promise.all([getCatalog(), getCategories()]);
  const storeNames = new Map(
    catalog?.stores.map((store) => [store.id, store.name]) ?? []
  );

  return (
    <>
      <section className="py-12 text-center">
        <h1 className="text-4xl font-bold">Welcome to mauriMarket</h1>
        <p className="mt-4 text-lg text-muted">Products from several stores, in one place.</p>
        <Link href="/stores" className="mt-8 inline-block rounded border border-accent px-5 py-2 font-semibold text-accent transition-colors duration-300 hover:bg-accent hover:text-white">
          Browse stores
        </Link>
      </section>

      <section className="py-12 text-center">
        <h2 className="text-2xl font-bold">All products</h2>
        <p className="mt-1 text-muted">Products from every store, in one place.</p>

        {!catalog ? (
          <p role="alert" className="mt-8">
            Products could not be loaded. Please refresh the page in a moment.
          </p>
        ) : catalog.products.length === 0 ? (
          <p className="mt-8">No products yet.</p>
        ) : (
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
            {catalog.products.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} storeName={storeNames.get(product.storeId)} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="py-12 text-center">
        <h2 className="text-2xl font-bold">Categories</h2>

        {!categories ? (
          <p role="alert" className="mt-8">
            Categories could not be loaded. Please refresh the page in a moment.
          </p>
        ) : categories.length === 0 ? (
          <p className="mt-8">No categories yet.</p>
        ) : (
          <CategoryList categories={categories} />
        )}
      </section>
    </>

  );
}
