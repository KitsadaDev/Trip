import { Hono } from "hono";
import { hash, compare } from "bcryptjs";
import { sign } from "jsonwebtoken";
import prisma from "../lib/prisma";

const auth = new Hono();

const JWT_SECRET = process.env.JWT_SECRET ?? "tripstay-secret";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? "7d";

// Types
interface RegisterBody {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

interface LoginBody {
  email: string;
  password: string;
}

// POST /api/auth/register
auth.post("/register", async (c) => {
  const body = await c.req.json<RegisterBody>();
  const { name, email, password, phone } = body;

  if (!name || !email || !password) {
    return c.json({ success: false, message: "Name, email and password are required" }, 400);
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return c.json({ success: false, message: "Email already in use" }, 409);
  }

  const passwordHash = await hash(password, 12);
  const user = await prisma.user.create({
    data: { name, email, passwordHash, phone },
    select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true },
  });

  const token = sign(
    { userId: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN } as object
  );

  return c.json({ success: true, data: { user, token } }, 201);
});

// POST /api/auth/login
auth.post("/login", async (c) => {
  const body = await c.req.json<LoginBody>();
  const { email, password } = body;

  if (!email || !password) {
    return c.json({ success: false, message: "Email and password are required" }, 400);
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return c.json({ success: false, message: "Invalid credentials" }, 401);
  }

  const isValid = await compare(password, user.passwordHash);
  if (!isValid) {
    return c.json({ success: false, message: "Invalid credentials" }, 401);
  }

  const token = sign(
    { userId: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN } as object
  );

  const { passwordHash: _, ...safeUser } = user;
  return c.json({ success: true, data: { user: safeUser, token } });
});

export default auth;
