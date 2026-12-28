import request from "supertest";
import { beforeAll, describe, expect, it } from "vitest";
import { app } from "./app.js";
import { signToken } from "./lib/auth.js";

// None of these tests needs a database
beforeAll(() => {
  process.env["JWT_SECRET"] = "test-secret";
});

describe("categories", () => {
  it("needs a token to create a category", async () => {
    const response = await request(app).post("/api/categories").send({ name: "Food" });
    expect(response.status).toBe(401);
  });

  it("does not let a store owner create a category", async () => {
    const token = signToken({ id: 1, role: "STORE_OWNER" });
    const response = await request(app)
      .post("/api/categories")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Food" });
    expect(response.status).toBe(403);
  });

  it("rejects a category without a name", async () => {
    const token = signToken({ id: 1, role: "ADMIN" });
    const response = await request(app)
      .post("/api/categories")
      .set("Authorization", `Bearer ${token}`)
      .send({});
    expect(response.status).toBe(400);
  });

  it("rejects an invalid category filter", async () => {
    const response = await request(app).get("/api/products?category=abc");
    expect(response.status).toBe(400);
  });
});