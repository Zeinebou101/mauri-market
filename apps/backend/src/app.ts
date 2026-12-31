import express from "express";
import type { ErrorRequestHandler } from "express";
import cors from "cors";
import { APP_NAME } from "@repo/shared";
import type { User } from "@repo/shared";
import { authRouter } from "./routes/auth.js";
import { productsRouter } from "./routes/products.js";
import { storesRouter } from "./routes/stores.js";
import { categoriesRouter } from "./routes/categories.js";
import { uploadsRouter } from "./routes/uploads.js";


export const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRouter);
app.use("/api/stores", storesRouter);
app.use("/api/products", productsRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/uploads", uploadsRouter);

app.get("/api/health", (_req, res) => {
  const user: User = {
    id: "1",
    name: "John",
    email: "john@example.com",
  };
  res.json({ status: "ok", app: APP_NAME, user });
});

// Must stay after all routes: answers errors in JSON instead of an HTML page
const handleError: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  const status = typeof error?.status === "number" ? error.status : 500;
  if (status >= 500) console.error(error);
  res.status(status).json({ error: status >= 500 ? "Internal server error" : "Invalid request" });
};
app.use(handleError);
