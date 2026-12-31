import bcrypt from "bcryptjs";
import { Router } from "express";
import { db } from "../prisma/db.js";
import { requireAuth, signToken, type AuthUser } from "../lib/auth.js";

export const authRouter = Router();

// Reads a text field from the request body ("" if missing or not a string)
function text(body: unknown, field: string): string {
  const value = (body as Record<string, unknown> | undefined)?.[field];
  return typeof value === "string" ? value.trim() : "";
}

authRouter.post("/register", async (req, res) => {
  const name = text(req.body, "name");
  const email = text(req.body, "email").toLowerCase();
  const number = text(req.body, "number");
  const password: unknown = req.body?.password;

  if (!name || !/^\S+@\S+\.\S+$/.test(email)) {
    res.status(400).json({ error: "A name and a valid email are required" });
    return;
  }
  if (typeof password !== "string" || password.length < 8 || bcrypt.truncates(password)) {
    res.status(400).json({ error: "Password must be 8 to 72 characters" });
    return;
  }

  if (await db.orm.public.User.where({ email }).first()) {
    res.status(409).json({ error: "This email is already registered" });
    return;
  }

  // Nobody can register as ADMIN through the API
  const role = req.body?.role === "STORE_OWNER" ? "STORE_OWNER" : "CUSTOMER";

  const user = await db.orm.public.User.create({
    name,
    email,
    number: number || null,
    password: await bcrypt.hash(password, 12),
    role,
  });

  res.status(201).json({
    token: signToken({ id: user.id, role }),
    user: { id: user.id, name: user.name, email: user.email, role },
  });
});

authRouter.post("/login", async (req, res) => {
  const email = text(req.body, "email").toLowerCase();
  const password: unknown = req.body?.password;

  if (!email || typeof password !== "string") {
    res.status(400).json({ error: "Email and password are required" });
    return;
  }

  const user = await db.orm.public.User.where({ email }).first();
  if (!user || !(await bcrypt.compare(password, user.password))) {
    res.status(401).json({ error: "Wrong email or password" });
    return;
  }

  const role = user.role as AuthUser["role"];
  res.json({
    token: signToken({ id: user.id, role }),
    user: { id: user.id, name: user.name, email: user.email, role },
  });
});

authRouter.get("/me", requireAuth, async (_req, res) => {
  const { id } = res.locals["user"] as AuthUser;
  const user = await db.orm.public.User.where({ id }).first();
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    number: user.number,
    role: user.role,
  });
});