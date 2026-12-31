import { createHash } from "node:crypto";

// What Cloudinary expects: the parameters sorted by name, "a=1&b=2", followed by the API secret
export function signParams(params: Record<string, string>, secret: string): string {
  const text = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1").update(text + secret).digest("hex");
}
