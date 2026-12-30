import Link from "next/link";
import type { Category, Product, Store } from "@repo/shared";
import ProductCard from "@/components/ProductCard";
import { apiFetch } from "@/lib/api";
import CategoryList from "@/components/CategoryList";
import SearchBar from "@/components/SearchBar";

async function getCatalog(query: string) {
  try {
    const [products, stores] = await Promise.all([
      apiFetch<Product[]>(`/api/products?${query}`),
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

// A URL value can be missing or repeated: keep only a single text
const text = (value: string | string[] | undefined) => (typeof value === "string" ? value.trim() : "");

// The API rejects ids that are not positive whole numbers
const id = (value: string | string[] | undefined) => (/^[1-9]\d{0,8}$/.test(text(value)) ? text(value) : "");

export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  // Reading searchParams also makes the page render on each request
  const params = await searchParams;
  const search = text(params.search);
  const store = id(params.store);
  const category = id(params.category);

  const query = new URLSearchParams();
  if (search) query.set("search", search);
  if (store) query.set("store", store);
  if (category) query.set("category", category);

  const [catalog, categories] = await Promise.all([getCatalog(query.toString()), getCategories()]);
  const storeNames = new Map(
    catalog?.stores.map((store) => [store.id, store.name]) ?? []
  );

  return (
    <>
      <section className="py-12 text-center">
        <h1 className="text-4xl font-bold">Welcome to mauriMarket</h1>
        <p className="mt-4 text-lg text-muted">Products from several stores, in one place.</p>
        <Link href="/stores" className="mt-8 inline-block rounded-full border border-accent px-5 py-2 font-semibold text-accent transition-colors duration-300 hover:bg-accent hover:text-white">
          Browse stores
        </Link>
      </section>

      <section className="py-12 text-center">
        <h2 className="text-2xl font-bold">All products</h2>
        <p className="mt-1 text-muted">Products from every store, in one place.</p>

        <SearchBar
          stores={catalog?.stores ?? []}
          categories={categories ?? []}
          search={search}
          store={store}
          category={category}
        />

        {!catalog ? (
          <p role="alert" className="mt-8">
            Products could not be loaded. Please refresh the page in a moment.
          </p>
        ) : catalog.products.length === 0 ? (
          <p className="mt-8">{query.size > 0 ? "No products match your search." : "No products yet."}</p>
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
