"use client";

import MyProducts from "@/components/MyProducts";
import MyStores from "@/components/MyStores";
import OwnerOnly from "@/components/OwnerOnly";
import OwnStore from "@/components/OwnStore";
import ProductForm from "@/components/ProductForm";
import StoreForm from "@/components/StoreForm";

// The pages are server components (for their titles): these pass them the session

export function Dashboard() {
  return <OwnerOnly>{({ user }) => <MyStores key={user.id} ownerId={user.id} />}</OwnerOnly>;
}

export function NewStore() {
  return <OwnerOnly>{({ token }) => <StoreForm token={token} />}</OwnerOnly>;
}

export function StoreEditor({ id }: { id: string }) {
  return (
    <OwnerOnly>
      {({ token, user }) => (
        <OwnStore key={id} id={id} ownerId={user.id}>
          {(store) => <StoreForm token={token} store={store} />}
        </OwnStore>
      )}
    </OwnerOnly>
  );
}

export function StoreProducts({ id }: { id: string }) {
  return (
    <OwnerOnly>
      {({ token, user }) => (
        <OwnStore key={id} id={id} ownerId={user.id}>
          {(store) => <MyProducts store={store} token={token} />}
        </OwnStore>
      )}
    </OwnerOnly>
  );
}

// Adds a product, or edits it when "productId" is given
export function ProductEditor({ id, productId }: { id: string; productId?: string }) {
  return (
    <OwnerOnly>
      {({ token, user }) => (
        <OwnStore key={`${id}/${productId}`} id={id} ownerId={user.id}>
          {(store) => {
            const product = store.products.find((item) => String(item.id) === productId);
            if (productId !== undefined && !product) {
              return (
                <p role="alert" className="mt-8">
                  Product not found.
                </p>
              );
            }
            return <ProductForm token={token} storeId={store.id} product={product} />;
          }}
        </OwnStore>
      )}
    </OwnerOnly>
  );
}
