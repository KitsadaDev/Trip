import { Hono } from "hono";
import prisma from "../lib/prisma";
import { requireAdmin } from "../middleware/auth";

const accommodations = new Hono();

// GET /api/accommodations — public with filters
accommodations.get("/", async (c) => {
  const { attractionId, search } = c.req.query();

  const items = await prisma.accommodation.findMany({
    where: {
      ...(attractionId && { attractionId }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { address: { contains: search, mode: "insensitive" } },
        ],
      }),
    },
    include: {
      attraction: { select: { id: true, name: true, province: true } },
      _count: { select: { rooms: true } },
      rooms: {
        where: { status: "available" },
        select: { pricePerNight: true },
        orderBy: { pricePerNight: "asc" },
        take: 1,
      },
    },
    orderBy: { name: "asc" },
  });

  return c.json({ success: true, data: items });
});

// GET /api/accommodations/:id — public
accommodations.get("/:id", async (c) => {
  const { id } = c.req.param();
  const item = await prisma.accommodation.findUnique({
    where: { id },
    include: {
      attraction: true,
      rooms: { orderBy: { pricePerNight: "asc" } },
    },
  });
  if (!item) return c.json({ success: false, message: "Accommodation not found" }, 404);
  return c.json({ success: true, data: item });
});

// POST /api/accommodations — admin only
accommodations.post("/", requireAdmin, async (c) => {
  const body = await c.req.json<{
    attractionId: string;
    name: string;
    address?: string;
    description?: string;
    imageUrl?: string;
    facilities?: object;
  }>();
  const { attractionId, name, address, description, imageUrl, facilities } = body;
  if (!attractionId || !name) {
    return c.json({ success: false, message: "attractionId and name are required" }, 400);
  }
  const item = await prisma.accommodation.create({
    data: { attractionId, name, address, description, imageUrl, facilities },
    include: { attraction: true },
  });
  return c.json({ success: true, data: item }, 201);
});

// PUT /api/accommodations/:id — admin only
accommodations.put("/:id", requireAdmin, async (c) => {
  const { id } = c.req.param();
  const body = await c.req.json<{
    name?: string;
    address?: string;
    description?: string;
    imageUrl?: string;
    facilities?: object;
  }>();
  const item = await prisma.accommodation.update({
    where: { id },
    data: body,
    include: { attraction: true },
  });
  return c.json({ success: true, data: item });
});

// DELETE /api/accommodations/:id — admin only
accommodations.delete("/:id", requireAdmin, async (c) => {
  const { id } = c.req.param();
  await prisma.accommodation.delete({ where: { id } });
  return c.json({ success: true, message: "Accommodation deleted" });
});

export default accommodations;
