import { Router } from "express";
import { db } from "../prisma/db.js";
import { requireAuth, requireRole } from "../lib/auth.js";
import { requiredText, toId } from "../lib/validation.js";

export const categoriesRouter = Router();
const onlyAdmin = requireRole("ADMIN");

categoriesRouter.get("/", async (_req, res) => {
  const categories = await db.orm.public.Category.orderBy((c) => c.name.asc()).all();
  res.json(categories);
});

categoriesRouter.get("/:id", async (req, res) => {
  const id = toId(req.params["id"]);
  const category = id
    ? await db.orm.public.Category.where({ id }).include("products").first()
    : null;
  if (!category) {
    res.status(404).json({ error: "Category not found" });
    return;
  }
  res.json(category);
});

categoriesRouter.post("/", requireAuth, onlyAdmin, async (req, res) => {
  const name = requiredText(req.body?.name);
  if (!name) {
    res.status(400).json({ error: "name is required" });
    return;
  }
  if (await db.orm.public.Category.where({ name }).first()) {
    res.status(409).json({ error: "This category already exists" });
    return;
  }
  res.status(201).json(await db.orm.public.Category.create({ name }));
});

categoriesRouter.put("/:id", requireAuth, onlyAdmin, async (req, res) => {
  const id = toId(req.params["id"]);
  const category = id ? await db.orm.public.Category.where({ id }).first() : null;
  if (!category) {
    res.status(404).json({ error: "Category not found" });
    return;
  }
  const name = requiredText(req.body?.name);
  if (!name) {
    res.status(400).json({ error: "name is required" });
    return;
  }
  const sameName = await db.orm.public.Category.where({ name }).first();
  if (sameName && sameName.id !== category.id) {
    res.status(409).json({ error: "This category already exists" });
    return;
  }
  res.json(await db.orm.public.Category.where({ id: category.id }).update({ name }));
});

// Deletes a category. Its products are kept, without a category
categoriesRouter.delete("/:id", requireAuth, onlyAdmin, async (req, res) => {
  const id = toId(req.params["id"]);
  const category = id ? await db.orm.public.Category.where({ id }).first() : null;
  if (!category) {
    res.status(404).json({ error: "Category not found" });
    return;
  }
  // Both changes succeed together, or neither does
  await db.transaction(async (tx) => {
    await tx.orm.public.Product.where({ categoryId: category.id }).updateAndCount({ categoryId: null });
    await tx.orm.public.Category.where({ id: category.id }).delete();
  });
  res.status(204).end();
});
