import { Hono } from "hono";
import { Prisma } from "@prisma/client";
import prisma from "../lib/prisma";
import { requireAdmin } from "../middleware/auth";

const Decimal = Prisma.Decimal;

const rooms = new Hono();

// GET /api/rooms/available — public, filter by date + capacity
rooms.get("/available", async (c) => {
  const { accommodationId, checkIn, checkOut, capacity } = c.req.query();

  if (!accommodationId || !checkIn || !checkOut) {
    return c.json({ success: false, message: "accommodationId, checkIn and checkOut are required" }, 400);
  }

  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);

  // Find rooms that have NO overlapping confirmed bookings
  const availableRooms = await prisma.room.findMany({
    where: {
      accommodationId,
      status: "available",
      ...(capacity && { capacity: { gte: parseInt(capacity) } }),
      bookings: {
        none: {
          paymentStatus: { in: ["pending", "completed"] },
          AND: [
            { checkIn: { lt: checkOutDate } },
            { checkOut: { gt: checkInDate } },
          ],
        },
      },
    },
    include: {
      accommodation: { select: { id: true, name: true } },
    },
    orderBy: { pricePerNight: "asc" },
  });

  return c.json({ success: true, data: availableRooms });
});

// GET /api/rooms — admin: list all rooms for an accommodation
rooms.get("/", requireAdmin, async (c) => {
  const { accommodationId } = c.req.query();
  const items = await prisma.room.findMany({
    where: accommodationId ? { accommodationId } : undefined,
    include: { accommodation: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });
  return c.json({ success: true, data: items });
});

// GET /api/rooms/:id — admin
rooms.get("/:id", requireAdmin, async (c) => {
  const { id } = c.req.param();
  const item = await prisma.room.findUnique({
    where: { id },
    include: { accommodation: true },
  });
  if (!item) return c.json({ success: false, message: "Room not found" }, 404);
  return c.json({ success: true, data: item });
});

// POST /api/rooms — admin only
rooms.post("/", requireAdmin, async (c) => {
  const body = await c.req.json<{
    accommodationId: string;
    roomType: string;
    pricePerNight: number;
    capacity: number;
    description?: string;
    imageUrl?: string;
    status?: string;
  }>();
  const { accommodationId, roomType, pricePerNight, capacity, description, imageUrl, status } = body;

  if (!accommodationId || !roomType || pricePerNight == null || !capacity) {
    return c.json({ success: false, message: "accommodationId, roomType, pricePerNight and capacity are required" }, 400);
  }

  const item = await prisma.room.create({
    data: {
      accommodationId,
      roomType,
      pricePerNight: new Decimal(pricePerNight),
      capacity,
      description,
      imageUrl,
      status: status ?? "available",
    },
  });
  return c.json({ success: true, data: item }, 201);
});

// PUT /api/rooms/:id — admin only
rooms.put("/:id", requireAdmin, async (c) => {
  const { id } = c.req.param();
  const body = await c.req.json<{
    roomType?: string;
    pricePerNight?: number;
    capacity?: number;
    description?: string;
    imageUrl?: string;
    status?: string;
  }>();

  const { pricePerNight, ...rest } = body;
  const item = await prisma.room.update({
    where: { id },
    data: {
      ...rest,
      ...(pricePerNight != null && { pricePerNight: new Decimal(pricePerNight) }),
    },
  });
  return c.json({ success: true, data: item });
});

// DELETE /api/rooms/:id — admin only
rooms.delete("/:id", requireAdmin, async (c) => {
  const { id } = c.req.param();
  await prisma.room.delete({ where: { id } });
  return c.json({ success: true, message: "Room deleted" });
});

export default rooms;
