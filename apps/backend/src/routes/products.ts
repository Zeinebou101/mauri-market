import { Router } from "express";
import { db } from "../prisma/db.js";
import { requireAuth, requireRole, type AuthUser } from "../lib/auth.js";
import { optionalText, requiredText, toId, toPrice, toStock } from "../lib/validation.js";

export const productsRouter = Router();
const onlyOwner = requireRole("STORE_OWNER");

// Reads the product fields present in the body. Returns an error message if one is invalid
async function readProduct(body: Record<string, unknown>) {
  const data: {
    name?: string;
    price?: string;
    stock?: number;
    description?: string | null;
    image?: string | null;
    categoryId?: number | null;
  } = {};

  if (body["name"] !== undefined) {
    const name = requiredText(body["name"]);
    if (!name) return { error: "name cannot be empty" };
    data.name = name;
  }
  if (body["price"] !== undefined) {
    const price = toPrice(body["price"]);
    if (!price) return { error: "price must be above 0, with at most 2 decimals" };
    data.price = price;
  }
  if (body["stock"] !== undefined) {
    const stock = toStock(body["stock"]);
    if (stock === null) return { error: "stock must be a whole number, 0 or more" };
    data.stock = stock;
  }
  for (const field of ["description", "image"] as const) {
    if (body[field] === undefined) continue;
    const value = optionalText(body[field]);
    if (value === undefined) return { error: `${field} must be a text` };
    data[field] = value;
  }
  if (body["categoryId"] === null) {
    data.categoryId = null;
  } else if (body["categoryId"] !== undefined) {
    const categoryId = toId(body["categoryId"]);
    if (!categoryId || !(await db.orm.public.Category.where({ id: categoryId }).first())) {
      return { error: "Category not found" };
    }
    data.categoryId = categoryId;
  }
  return { data };
}

// True if the store of this product belongs to the logged-in user
async function ownsStore(storeId: number, user: AuthUser) {
  const store = await db.orm.public.Store.where({ id: storeId }).first();
  return store?.ownerId === user.id;
}


// GET /api/products?search=rice&store=1&category=2 (all filters are optional)
productsRouter.get("/", async (req, res) => {
  const { search, store, category } = req.query;
  let query = db.orm.public.Product.orderBy((p) => p.id.asc());

  if (store !== undefined) {
    const storeId = toId(store);
    if (!storeId) {
      res.status(400).json({ error: "store must be a valid id" });
      return;
    }
    query = query.where({ storeId });
  }

  if (category !== undefined) {
    const categoryId = toId(category);
    if (!categoryId) {
      res.status(400).json({ error: "category must be a valid id" });
      return;
    }
    query = query.where({ categoryId });
  }

  if (search !== undefined) {
    if (typeof search !== "string") {
      res.status(400).json({ error: "search must be a single text" });
      return;
    }
    // In a LIKE pattern, % and _ are wildcards: escape them so they are searched as typed
    const text = search.trim().replace(/[\\%_]/g, "\\$&");
    if (text) query = query.where((p) => p.name.ilike(`%${text}%`));
  }

  res.json(await query.all());
});

productsRouter.get("/:id", async (req, res) => {
  const id = toId(req.params["id"]);
  const product = id ? await db.orm.public.Product.where({ id }).first() : null;
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json(product);
});

productsRouter.post("/", requireAuth, onlyOwner, async (req, res) => {
  const storeId = toId(req.body?.storeId);
  if (!storeId || req.body.name === undefined || req.body.price === undefined) {
    res.status(400).json({ error: "name, price and storeId are required" });
    return;
  }
  if (!(await ownsStore(storeId, res.locals["user"] as AuthUser))) {
    res.status(403).json({ error: "This is not your store" });
    return;
  }

  const { data, error } = await readProduct(req.body);
  if (!data?.name || !data.price) {
    res.status(400).json({ error });
    return;
  }
  const product = await db.orm.public.Product.create({
    ...data,
    name: data.name,
    price: data.price,
    storeId,
  });
  res.status(201).json(product);
});

productsRouter.put("/:id", requireAuth, onlyOwner, async (req, res) => {
  const id = toId(req.params["id"]);
  const product = id ? await db.orm.public.Product.where({ id }).first() : null;
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  if (!(await ownsStore(product.storeId, res.locals["user"] as AuthUser))) {
    res.status(403).json({ error: "This is not your store" });
    return;
  }

  const { data, error } = await readProduct(req.body ?? {});
  if (!data || Object.keys(data).length === 0) {
    res.status(400).json({ error: error ?? "Nothing to update" });
    return;
  }
  res.json(await db.orm.public.Product.where({ id: product.id }).update(data));
});

productsRouter.delete("/:id", requireAuth, onlyOwner, async (req, res) => {
  const id = toId(req.params["id"]);
  const product = id ? await db.orm.public.Product.where({ id }).first() : null;
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  if (!(await ownsStore(product.storeId, res.locals["user"] as AuthUser))) {
    res.status(403).json({ error: "This is not your store" });
    return;
  }

  await db.orm.public.Product.where({ id: product.id }).delete();
  res.status(204).end();
});
