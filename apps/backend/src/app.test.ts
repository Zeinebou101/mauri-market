import { describe, expect, it } from "vitest";
import request from "supertest";
import { APP_NAME } from "@repo/shared";
import { app } from "./app.js";

describe("GET /api/health", () => {
  it("returns status ok with the app name and a user", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toMatch(/json/);
    expect(response.body).toEqual({
      status: "ok",
      app: APP_NAME,
      user: { id: "1", name: "John", email: "john@example.com" },
    });
  });

  it("returns 404 for an unknown route", async () => {
    const response = await request(app).get("/api/does-not-exist");

    expect(response.status).toBe(404);
  });
});