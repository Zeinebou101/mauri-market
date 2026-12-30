import Form from "next/form";
import Link from "next/link";
import type { Category, Store } from "@repo/shared";

type Props = {
  stores: Store[];
  categories: Category[];
  search: string;
  store: string;
  category: string;
};

const field = "search-field rounded border border-border bg-background px-3 py-2";

export default function SearchBar({ stores, categories, search, store, category }: Props) {
  const filtered = Boolean(search || store || category);

  return (
    // Submitting puts the values in the URL, e.g. /?search=rice&store=1&category=2
    // key: resets the fields when the URL changes (Clear, Back button)
    <Form
      key={`${search}|${store}|${category}`}
      action="/"
      scroll={false}
      role="search"
      className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center"
    >
      <input
        type="search"
        name="search"
        defaultValue={search}
        placeholder="Search products..."
        aria-label="Search products by name"
        className={`${field} min-w-0 sm:flex-1`}
      />
      <select name="store" defaultValue={store} aria-label="Filter by store" className={field}>
        <option value="">All stores</option>
        {stores.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
      <select name="category" defaultValue={category} aria-label="Filter by category" className={field}>
        <option value="">All categories</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      <button type="submit" className="block rounded-full border border-border px-5 py-2 font-medium break-all transition-colors duration-300 hover:border-accent hover:text-accent">
        Search
      </button>
      {filtered && (
        <Link href="/" scroll={false} className="text-sm text-accent block rounded-full border border-border px-5 py-2 font-medium">
          Clear
        </Link>
      )}
    </Form>
  );
}
