import type { Metadata } from "next";
import { StoreProducts } from "@/components/DashboardViews";

export const metadata: Metadata = { title: "Products" };

export default async function ProductsPage({ params }: PageProps<"/dashboard/stores/[id]/products">) {
  const { id } = await params;

  return (
    <section className="mx-auto w-full max-w-2xl py-8 text-center">
      <h1 className="text-3xl font-bold">Products</h1>
      <StoreProducts id={id} />
    </section>
  );
}
