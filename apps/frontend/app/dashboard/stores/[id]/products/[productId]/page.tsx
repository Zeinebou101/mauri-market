import type { Metadata } from "next";
import { ProductEditor } from "@/components/DashboardViews";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: PageProps<"/dashboard/stores/[id]/products/[productId]">) {
  const { id, productId } = await params;

  return (
    <section className="mx-auto w-full max-w-md py-8 text-center">
      <h1 className="text-3xl font-bold">Edit product</h1>
      <ProductEditor id={id} productId={productId} />
    </section>
  );
}
