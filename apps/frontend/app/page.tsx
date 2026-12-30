import Link from "next/link";

export default function Home() {
  return (
    <section className="py-12 text-center">
      <h1 className="text-4xl font-bold">Welcome to mauriMarket</h1>
      <p className="mt-4 text-lg text-muted">Products from several stores, in one place.</p>
      <Link href="/stores" className="mt-8 inline-block rounded border border-accent px-5 py-2 font-semibold text-accent">
        Browse stores
      </Link>
    </section>
  );
}