import request from "supertest";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { app } from "./app.js";
import { signToken } from "./lib/auth.js";
import { signParams } from "./lib/cloudinary.js";

// None of these tests needs a database or a Cloudinary account
beforeAll(() => {
  process.env["JWT_SECRET"] = "test-secret";
});

afterEach(() => {
  vi.unstubAllEnvs();
});

const ask = (role: "CUSTOMER" | "STORE_OWNER") =>
  request(app)
    .post("/api/uploads/signature")
    .set("Authorization", `Bearer ${signToken({ id: 1, role })}`);

function configure(value: string) {
  vi.stubEnv("CLOUDINARY_CLOUD_NAME", value);
  vi.stubEnv("CLOUDINARY_API_KEY", value);
  vi.stubEnv("CLOUDINARY_API_SECRET", value);
}

describe("image upload signature", () => {
  it("signs the parameters sorted by name", () => {
    // The example of the Cloudinary documentation: secret "abcd"
    expect(signParams({ timestamp: "1315060510" }, "abcd")).toBe("a21ad0f63beb4de2e5575204b79ab90bffb02c10");
    // Given unsorted, signed as "public_id=sample&timestamp=1315060510"
    expect(signParams({ timestamp: "1315060510", public_id: "sample" }, "abcd")).toBe(
      signParams({ public_id: "sample", timestamp: "1315060510" }, "abcd"),
    );
  });

  it("returns 401 without a token", async () => {
    const response = await request(app).post("/api/uploads/signature");
    expect(response.status).toBe(401);
  });

  it("refuses a customer", async () => {
    expect((await ask("CUSTOMER")).status).toBe(403);
  });

  it("returns 503 when Cloudinary is not configured", async () => {
    configure("");
    expect((await ask("STORE_OWNER")).status).toBe(503);
  });

  it("never sends the API secret", async () => {
    configure("demo");
    vi.stubEnv("CLOUDINARY_API_SECRET", "top-secret");
    const response = await ask("STORE_OWNER");
    expect(response.status).toBe(200);
    expect(response.body.fields.signature).toMatch(/^[0-9a-f]{40}$/);
    expect(response.text).not.toContain("top-secret");
  });
});
