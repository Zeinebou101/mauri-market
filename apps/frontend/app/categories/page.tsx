import type { Metadata } from "next";
import { connection } from "next/server";
import type { Category } from "@repo/shared";
import CategoryList from "@/components/CategoryList";
import { apiFetch } from "@/lib/api";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  // Render on each request: the API is not running while the app is being built
  await connection();
  const categories = await apiFetch<Category[]>("/api/categories").catch((error) => {
    console.error("Could not load the categories:", error);
    return null;
  });

  return (
    <section className="py-12 text-center">
      <h1 className="text-3xl font-bold">Categories</h1>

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
  );
}
