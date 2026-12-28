import request from "supertest";
import { beforeAll, describe, expect, it } from "vitest";
import { app } from "./app.js";
import { signToken } from "./lib/auth.js";

// None of these tests needs a database
beforeAll(() => {
  process.env["JWT_SECRET"] = "test-secret";
});

describe("stores and products protection", () => {
  it("needs a token to create a store", async () => {
    const response = await request(app).post("/api/stores").send({});
    expect(response.status).toBe(401);
  });

  it("does not let a customer add a product", async () => {
    const token = signToken({ id: 1, role: "CUSTOMER" });
    const response = await request(app)
      .post("/api/products")
      .set("Authorization", `Bearer ${token}`)
      .send({});
    expect(response.status).toBe(403);
  });

  it("rejects a store without name and email", async () => {
    const token = signToken({ id: 1, role: "STORE_OWNER" });
    const response = await request(app)
      .post("/api/stores")
      .set("Authorization", `Bearer ${token}`)
      .send({});
    expect(response.status).toBe(400);
  });
});