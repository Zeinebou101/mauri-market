import type { Metadata } from "next";
import { StoreEditor } from "@/components/DashboardViews";

export const metadata: Metadata = { title: "Edit store" };

export default async function EditStorePage({ params }: PageProps<"/dashboard/stores/[id]">) {
  const { id } = await params;

  return (
    <section className="mx-auto w-full max-w-md py-8 text-center">
      <h1 className="text-3xl font-bold">Edit store</h1>
      <StoreEditor id={id} />
    </section>
  );
}
