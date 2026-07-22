import { createMiddleware } from "hono/factory";
import { verify } from "jsonwebtoken";

export interface JwtPayload {
  userId: string;
  email: string;
  role: "guest" | "admin";
  iat?: number;
  exp?: number;
}

declare module "hono" {
  interface ContextVariableMap {
    user: JwtPayload;
  }
}

const JWT_SECRET = process.env.JWT_SECRET ?? "tripstay-secret";

// Middleware: require any authenticated user
export const requireAuth = createMiddleware(async (c, next) => {
  const authHeader = c.req.header("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return c.json({ success: false, message: "Unauthorized: No token provided" }, 401);
  }

  const token = authHeader.slice(7);
  try {
    const payload = verify(token, JWT_SECRET) as JwtPayload;
    c.set("user", payload);
    await next();
  } catch {
    return c.json({ success: false, message: "Unauthorized: Invalid or expired token" }, 401);
  }
});

// Middleware: require admin role
export const requireAdmin = createMiddleware(async (c, next) => {
  const authHeader = c.req.header("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return c.json({ success: false, message: "Unauthorized: No token provided" }, 401);
  }

  const token = authHeader.slice(7);
  try {
    const payload = verify(token, JWT_SECRET) as JwtPayload;
    if (payload.role !== "admin") {
      return c.json({ success: false, message: "Forbidden: Admin access required" }, 403);
    }
    c.set("user", payload);
    await next();
  } catch {
    return c.json({ success: false, message: "Unauthorized: Invalid or expired token" }, 401);
  }
});
