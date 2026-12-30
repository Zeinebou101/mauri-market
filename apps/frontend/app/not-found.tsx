import Link from "next/link";

export default function NotFound() {
  return (
    <section className="py-12 text-center">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <Link href="/" className="mt-4 inline-block text-accent underline">
        Back to home
      </Link>
    </section>
  );
}