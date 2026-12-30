import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Category, Product, Store } from "@repo/shared";
import { ApiError, apiFetch } from "@/lib/api";

const priceFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

// cache(): generateMetadata and the page share one API call per request
const getProduct = cache(async (id: string) => {
  try {
    return await apiFetch<Product>(`/api/products/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    console.error("Could not load the product:", error);
    return null;
  }
});

export async function generateMetadata({ params }: PageProps<"/products/[id]">): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);
  return { title: product?.name ?? "Product" };
}

export default async function ProductPage({ params }: PageProps<"/products/[id]">) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    return (
      <p role="alert" className="py-12 text-center">
        This product could not be loaded. Please refresh the page in a moment.
      </p>
    );
  }

  // Store and category names are a bonus: the product is still shown if these calls fail
  const [stores, categories] = await Promise.all([
    apiFetch<Store[]>("/api/stores").catch(() => []),
    apiFetch<Category[]>("/api/categories").catch(() => []),
  ]);
  const store = stores.find((s) => s.id === product.storeId);
  const category = categories.find((c) => c.id === product.categoryId);

  return (
    <article className="grid gap-8 py-8 md:grid-cols-2">
      <div className="flex aspect-square items-center justify-center overflow-hidden rounded-lg border border-border">
        {product.image ? (
          // Images can come from any website, so next/image is not used here
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image} alt={product.name} className="h-full w-full object-contain" />
        ) : (
          <span className="text-muted">No image</span>
        )}
      </div>

      <div>
        {category && (
          <Link href={`/categories/${category.id}`} className="text-sm text-accent hover:underline">
            {category.name}
          </Link>
        )}
        <h1 className="mt-1 text-3xl font-bold break-words">{product.name}</h1>
        <p className="mt-3 text-2xl font-bold">{priceFormat.format(Number(product.price))} MRU</p>
        <p className="mt-2 text-sm text-muted">
          {product.stock > 0 ? `In stock: ${product.stock}` : "Out of stock"}
        </p>
        {product.description && <p className="mt-6 whitespace-pre-line break-words">{product.description}</p>}
        {store && (
          <p className="mt-6">
            Sold by{" "}
            <Link href={`/stores/${store.id}`} className="text-accent hover:underline">
              {store.name}
            </Link>
          </p>
        )}
      </div>
    </article>
  );
}
