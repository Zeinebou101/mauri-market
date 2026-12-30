import type { Store } from "@repo/shared";

// The logo of a store, or its first letter when it has none
export default function StoreLogo({ store }: { store: Store }) {
  return (
    <div className="mx-auto flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-border">
      {store.logo ? (
        // Logos can come from any website, so next/image is not used here
        // eslint-disable-next-line @next/next/no-img-element
        <img src={store.logo} alt="" className="h-full w-full object-cover" />
      ) : (
        <span aria-hidden="true" className="text-2xl font-bold text-accent">
          {store.name.charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
}
