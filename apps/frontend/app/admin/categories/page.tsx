import type { Metadata } from "next";
import AdminCategories from "@/components/AdminCategories";

export const metadata: Metadata = {
  title: "Manage categories",
  robots: { index: false, follow: false },
};

export default function AdminCategoriesPage() {
  return (
    <section className="mx-auto w-full max-w-md py-12 text-center">
      <h1 className="text-3xl font-bold">Manage categories</h1>
      <AdminCategories />
    </section>
  );
}
