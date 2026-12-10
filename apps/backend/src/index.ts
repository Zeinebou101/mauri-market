import express from "express";
import cors from "cors";
import { APP_NAME } from "@repo/shared";
import type { User } from "@repo/shared";

const app = express();
app.use(cors());

app.get("/api/health", (_req, res) => {
  const user: User = {
    id: "1",
    name: "John",
    email: "john@example.com",
  };
  res.json({ status: "ok", app: APP_NAME, user });
});

app.listen(4000, () => {
  console.log("Backend running at http://localhost:4000");
});