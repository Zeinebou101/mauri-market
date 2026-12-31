import type { Metadata } from "next";
import { NewStore } from "@/components/DashboardViews";

export const metadata: Metadata = { title: "Create a store" };

export default function NewStorePage() {
  return (
    <section className="mx-auto w-full max-w-md py-8 text-center">
      <h1 className="text-3xl font-bold">Create a store</h1>
      <NewStore />
    </section>
  );
}
