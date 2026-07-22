import { Hono } from "hono";
import prisma from "../lib/prisma";
import { requireAdmin } from "../middleware/auth";

const attractions = new Hono();

// GET /api/attractions — public
attractions.get("/", async (c) => {
  const province = c.req.query("province");
  const search = c.req.query("search");

  const items = await prisma.attraction.findMany({
    where: {
      ...(province && { province: { equals: province, mode: "insensitive" } }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { province: { contains: search, mode: "insensitive" } },
        ],
      }),
    },
    include: {
      _count: { select: { accommodations: true } },
    },
    orderBy: { name: "asc" },
  });

  return c.json({ success: true, data: items });
});

// GET /api/attractions/:id — public
attractions.get("/:id", async (c) => {
  const { id } = c.req.param();
  const item = await prisma.attraction.findUnique({
    where: { id },
    include: { accommodations: { include: { _count: { select: { rooms: true } } } } },
  });
  if (!item) return c.json({ success: false, message: "Attraction not found" }, 404);
  return c.json({ success: true, data: item });
});

// POST /api/attractions — admin only
attractions.post("/", requireAdmin, async (c) => {
  const body = await c.req.json<{ name: string; province: string; description?: string; imageUrl?: string }>();
  const { name, province, description, imageUrl } = body;
  if (!name || !province) {
    return c.json({ success: false, message: "Name and province are required" }, 400);
  }
  const item = await prisma.attraction.create({ data: { name, province, description, imageUrl } });
  return c.json({ success: true, data: item }, 201);
});

// PUT /api/attractions/:id — admin only
attractions.put("/:id", requireAdmin, async (c) => {
  const { id } = c.req.param();
  const body = await c.req.json<{ name?: string; province?: string; description?: string; imageUrl?: string }>();
  const item = await prisma.attraction.update({ where: { id }, data: body });
  return c.json({ success: true, data: item });
});

// DELETE /api/attractions/:id — admin only
attractions.delete("/:id", requireAdmin, async (c) => {
  const { id } = c.req.param();
  await prisma.attraction.delete({ where: { id } });
  return c.json({ success: true, message: "Attraction deleted" });
});

export default attractions;
