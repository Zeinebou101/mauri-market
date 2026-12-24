import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";

export type Role = "CUSTOMER" | "STORE_OWNER" | "ADMIN";

export interface AuthUser {
  id: number;
  role: Role;
}

function getSecret(): string {
  const secret = process.env["JWT_SECRET"];
  if (!secret) throw new Error("JWT_SECRET is not set");
  return secret;
}

export function signToken(user: AuthUser): string {
  return jwt.sign({ role: user.role }, getSecret(), {
    subject: String(user.id),
    expiresIn: "1d",
  });
}

// Requires a valid "Authorization: Bearer <token>" header
export const requireAuth: RequestHandler = (req, res, next) => {
  const [scheme, token] = req.headers.authorization?.split(" ") ?? [];
  if (scheme !== "Bearer" || !token) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }

  const secret = getSecret();
  try {
    const payload = jwt.verify(token, secret, { algorithms: ["HS256"] }) as jwt.JwtPayload;
    res.locals["user"] = { id: Number(payload.sub), role: payload["role"] as Role };
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
    return;
  }
  next();
};

// Use after requireAuth, e.g. requireRole("STORE_OWNER")
export function requireRole(...roles: Role[]): RequestHandler {
  return (_req, res, next) => {
    const user = res.locals["user"] as AuthUser | undefined;
    if (!user || !roles.includes(user.role)) {
      res.status(403).json({ error: "You are not allowed to do this" });
      return;
    }
    next();
  };
}