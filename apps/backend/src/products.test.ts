import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "./app.js";

// None of these tests needs a database
describe("product filters", () => {
  it("rejects an invalid store filter", async () => {
    const response = await request(app).get("/api/products?store=abc");
    expect(response.status).toBe(400);
  });

  it("rejects a repeated search parameter", async () => {
    const response = await request(app).get("/api/products?search=a&search=b");
    expect(response.status).toBe(400);
  });
});