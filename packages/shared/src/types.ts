export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Store {
  id: number;
  name: string;
  email: string;
  number: string | null;
  description: string | null;
  logo: string | null;
  ownerId: number;
}

export interface Product {
  id: number;
  name: string;
  price: string; // decimal, sent as text by the API
  stock: number;
  description: string | null;
  image: string | null;
  storeId: number;
  categoryId: number | null;
}

export interface Category {
  id: number;
  name: string;
}

// What GET /api/categories/:id returns
export interface CategoryWithProducts extends Category {
  products: Product[];
}

// What GET /api/stores/:id returns
export interface StoreWithProducts extends Store {
  products: Product[];
}
