import Link from "next/link";
import type { Product } from "@repo/shared";

const priceFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

export default function ProductCard({ product, storeName }: { product: Product; storeName?: string }) {
  return (
    <article className="flex h-full flex-col">
      <Link href={`/products/${product.id}`} className="group block">
        <div className="flex aspect-square items-center justify-center overflow-hidden rounded-lg border border-border">
          {product.image ? (
            // Images can come from any website, so next/image is not used here
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.image} alt="" loading="lazy" className="h-full w-full object-cover" />
          ) : (
            <span className="text-sm text-muted">No image</span>
          )}
        </div>
        <h2 className="mt-3 font-medium break-words group-hover:underline">{product.name}</h2>
      </Link>
      <p className="mt-1 text-lg font-bold">{priceFormat.format(Number(product.price))} MRU</p>
      {storeName && (
        <Link href={`/stores/${product.storeId}`} className="text-sm text-accent hover:underline">
          {storeName}
        </Link>
      )}
      {product.stock === 0 && <p className="text-sm text-muted">Out of stock</p>}
    </article>
  );
}
