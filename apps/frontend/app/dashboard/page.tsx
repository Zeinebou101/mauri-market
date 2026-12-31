import type { Metadata } from "next";
import { Dashboard } from "@/components/DashboardViews";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <section className="py-12 text-center">
      <h1 className="text-3xl font-bold">My stores</h1>
      <Dashboard />
    </section>
  );
}
