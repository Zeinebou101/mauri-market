"use client";

import EditStore from "@/components/EditStore";
import MyStores from "@/components/MyStores";
import OwnerOnly from "@/components/OwnerOnly";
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
      {({ token, user }) => <EditStore key={id} id={id} token={token} ownerId={user.id} />}
    </OwnerOnly>
  );
}
