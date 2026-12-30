export default function Footer() {
  return (
    <footer className="border-t border-border">
      <p className="mx-auto max-w-6xl px-4 py-6 text-center text-sm text-muted">
        © {new Date().getFullYear()} mauriMarket. All stores in one place.
      </p>
    </footer>
  );
}
