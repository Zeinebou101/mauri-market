import { Router } from "express";
import { requireAuth, requireRole } from "../lib/auth.js";
import { signParams } from "../lib/cloudinary.js";

export const uploadsRouter = Router();

// Gives a store owner the right to send one kind of file straight to Cloudinary.
// The API secret stays on the server.
uploadsRouter.post("/signature", requireAuth, requireRole("STORE_OWNER"), (_req, res) => {
  const cloudName = process.env["CLOUDINARY_CLOUD_NAME"];
  const apiKey = process.env["CLOUDINARY_API_KEY"];
  const apiSecret = process.env["CLOUDINARY_API_SECRET"];
  if (!cloudName || !apiKey || !apiSecret) {
    res.status(503).json({ error: "Image upload is not set up on the server" });
    return;
  }

  // Cloudinary refuses the upload if any of these values is changed
  const params = {
    allowed_formats: "jpg,jpeg,png,webp",
    folder: "maurimarket",
    timestamp: String(Math.floor(Date.now() / 1000)),
  };

  res.json({
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    fields: { ...params, api_key: apiKey, signature: signParams(params, apiSecret) },
  });
});
