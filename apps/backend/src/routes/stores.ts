import { Router } from "express";
import { db } from "../prisma/db.js";
import { requireAuth, requireRole, type AuthUser } from "../lib/auth.js";
import { optionalText, requiredText, toId } from "../lib/validation.js";

export const storesRouter = Router();
const onlyOwner = requireRole("STORE_OWNER");

// Reads the store fields present in the body. Returns an error message if one is invalid
function readStore(body: Record<string, unknown>) {
  const data: {
    name?: string;
    email?: string;
    number?: string | null;
    description?: string | null;
    logo?: string | null;
  } = {};

  for (const field of ["name", "email"] as const) {
    if (body[field] === undefined) continue;
    const value = requiredText(body[field]);
    if (!value) return { error: `${field} cannot be empty` };
    data[field] = value;
  }
  for (const field of ["number", "description", "logo"] as const) {
    if (body[field] === undefined) continue;
    const value = optionalText(body[field]);
    if (value === undefined) return { error: `${field} must be a text` };
    data[field] = value;
  }
  return { data };
}

storesRouter.get("/", async (_req, res) => {
  const stores = await db.orm.public.Store.orderBy((s) => s.id.asc()).all();
  res.json(stores);
});

storesRouter.get("/:id", async (req, res) => {
  const id = toId(req.params["id"]);
  const store = id ? await db.orm.public.Store.where({ id }).include("products").first() : null;
  if (!store) {
    res.status(404).json({ error: "Store not found" });
    return;
  }
  res.json(store);
});

storesRouter.post("/", requireAuth, onlyOwner, async (req, res) => {
  const { data, error } = readStore(req.body ?? {});
  if (!data?.name || !data.email) {
    res.status(400).json({ error: error ?? "name and email are required" });
    return;
  }

  const user = res.locals["user"] as AuthUser;
  const store = await db.orm.public.Store.create({
    ...data,
    name: data.name,
    email: data.email,
    ownerId: user.id,
  });
  res.status(201).json(store);
});

storesRouter.put("/:id", requireAuth, onlyOwner, async (req, res) => {
  const id = toId(req.params["id"]);
  const store = id ? await db.orm.public.Store.where({ id }).first() : null;
  if (!store) {
    res.status(404).json({ error: "Store not found" });
    return;
  }
  if (store.ownerId !== (res.locals["user"] as AuthUser).id) {
    res.status(403).json({ error: "This is not your store" });
    return;
  }

  const { data, error } = readStore(req.body ?? {});
  if (!data || Object.keys(data).length === 0) {
    res.status(400).json({ error: error ?? "Nothing to update" });
    return;
  }
  res.json(await db.orm.public.Store.where({ id: store.id }).update(data));
});