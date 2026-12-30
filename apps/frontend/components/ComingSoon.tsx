export default function ComingSoon({ title }: { title: string }) {
  return (
    <section className="py-12 text-center">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-3 text-muted">This page is coming soon.</p>
    </section>
  );
}