import Link from "next/link";
import type { Category } from "@repo/shared";

export default function CategoryList({ categories }: { categories: Category[] }) {
  return (
    <ul className="mt-8 flex flex-wrap justify-center gap-3">
      {categories.map((category) => (
        <li key={category.id}>
          <Link
            href={`/categories/${category.id}`}
            className="block rounded-full border border-border px-5 py-2 font-medium break-all transition-colors duration-300 hover:border-accent hover:text-accent"
          >
            {category.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
