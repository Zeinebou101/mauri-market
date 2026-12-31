import type { Metadata } from "next";
import { ProductEditor } from "@/components/DashboardViews";

export const metadata: Metadata = { title: "Add a product" };

export default async function NewProductPage({ params }: PageProps<"/dashboard/stores/[id]/products/new">) {
  const { id } = await params;

  return (
    <section className="mx-auto w-full max-w-md py-8 text-center">
      <h1 className="text-3xl font-bold">Add a product</h1>
      <ProductEditor id={id} />
    </section>
  );
}
