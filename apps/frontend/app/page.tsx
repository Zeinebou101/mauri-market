"use client";

import { useEffect, useState } from "react";
import type { User } from "@repo/shared";

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

  useEffect(() => {
    fetch("http://localhost:4000/api/health")
      .then((res) => res.json())
      .then((data) => setUser(data.user));

    fetch(`${API_URL}/api/health`)
  }, []);

  return (
    <main className="p-8 text-center">
      <h1 className="text-4xl font-bold text-blue-600">
        Frontend + Backend + Shared!
      </h1>
      {user ? (
        <p className="mt-4 text-xl">
          Hello, {user.name} ({user.email})
        </p>
      ) : (
        <p className="mt-4 text-gray-500">Loading user...</p>
      )}
    </main>
  );
}