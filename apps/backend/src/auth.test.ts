import express from "express";
import request from "supertest";
import { beforeAll, describe, expect, it } from "vitest";
import { app } from "./app.js";
import { requireAuth, requireRole, signToken } from "./lib/auth.js";

// None of these tests needs a database
beforeAll(() => {
  process.env["JWT_SECRET"] = "test-secret";
});

const protectedApp = express();
protectedApp.get("/owner", requireAuth, requireRole("STORE_OWNER"), (_req, res) => {
  res.json({ ok: true });
});

describe("authentication", () => {
  it("rejects a registration with a short password", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({ name: "A", email: "a@example.com", password: "123" });
    expect(response.status).toBe(400);
  });

  it("returns 401 without a token", async () => {
    const response = await request(protectedApp).get("/owner");
    expect(response.status).toBe(401);
  });

  it("returns 403 for the wrong role", async () => {
    const token = signToken({ id: 1, role: "CUSTOMER" });
    const response = await request(protectedApp)
      .get("/owner")
      .set("Authorization", `Bearer ${token}`);
    expect(response.status).toBe(403);
  });

  it("lets the right role in", async () => {
    const token = signToken({ id: 1, role: "STORE_OWNER" });
    const response = await request(protectedApp)
      .get("/owner")
      .set("Authorization", `Bearer ${token}`);
    expect(response.status).toBe(200);
  });
});