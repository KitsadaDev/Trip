import { Hono } from "hono";
import { Prisma } from "@prisma/client";
import { randomUUID } from "crypto";
import prisma from "../lib/prisma";
import { requireAuth, requireAdmin } from "../middleware/auth";

const Decimal = Prisma.Decimal;

const bookings = new Hono();

// POST /api/bookings — guest: create booking + mock payment
bookings.post("/", requireAuth, async (c) => {
  const user = c.get("user");
  const body = await c.req.json<{
    roomId: string;
    checkIn: string;
    checkOut: string;
    notes?: string;
  }>();
  const { roomId, checkIn, checkOut, notes } = body;

  if (!roomId || !checkIn || !checkOut) {
    return c.json({ success: false, message: "roomId, checkIn and checkOut are required" }, 400);
  }

  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);

  if (checkInDate >= checkOutDate) {
    return c.json({ success: false, message: "checkOut must be after checkIn" }, 400);
  }

  // Check room exists
  const room = await prisma.room.findUnique({ where: { id: roomId } });
  if (!room) return c.json({ success: false, message: "Room not found" }, 404);
  if (room.status !== "available") {
    return c.json({ success: false, message: "Room is not available" }, 409);
  }

  // Check overlapping bookings
  const overlap = await prisma.booking.findFirst({
    where: {
      roomId,
      paymentStatus: { in: ["pending", "completed"] },
      AND: [
        { checkIn: { lt: checkOutDate } },
        { checkOut: { gt: checkInDate } },
      ],
    },
  });
  if (overlap) {
    return c.json({ success: false, message: "Room is already booked for these dates" }, 409);
  }

  // Calculate total
  const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));
  const totalAmount = new Decimal(room.pricePerNight).mul(nights);

  // Mock payment — generate transactionRef
  const transactionRef = `TXN-${randomUUID().slice(0, 8).toUpperCase()}`;

  const booking = await prisma.booking.create({
    data: {
      userId: user.userId,
      roomId,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      totalAmount,
      paymentStatus: "completed",
      transactionRef,
      notes,
    },
    include: {
      room: { include: { accommodation: { include: { attraction: true } } } },
    },
  });

  return c.json({ success: true, data: booking }, 201);
});

// GET /api/bookings/me — guest: own booking history
bookings.get("/me", requireAuth, async (c) => {
  const user = c.get("user");
  const items = await prisma.booking.findMany({
    where: { userId: user.userId },
    include: {
      room: {
        include: {
          accommodation: { include: { attraction: { select: { name: true, province: true } } } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  return c.json({ success: true, data: items });
});

// GET /api/bookings — admin: all bookings
bookings.get("/", requireAdmin, async (c) => {
  const { status, userId } = c.req.query();
  const items = await prisma.booking.findMany({
    where: {
      ...(status && { paymentStatus: status }),
      ...(userId && { userId }),
    },
    include: {
      user: { select: { id: true, name: true, email: true } },
      room: {
        include: {
          accommodation: { include: { attraction: { select: { name: true, province: true } } } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  return c.json({ success: true, data: items });
});

// GET /api/bookings/:id — guest (own) or admin
bookings.get("/:id", requireAuth, async (c) => {
  const user = c.get("user");
  const { id } = c.req.param();

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true } },
      room: { include: { accommodation: { include: { attraction: true } } } },
    },
  });

  if (!booking) return c.json({ success: false, message: "Booking not found" }, 404);
  if (user.role !== "admin" && booking.userId !== user.userId) {
    return c.json({ success: false, message: "Forbidden" }, 403);
  }

  return c.json({ success: true, data: booking });
});

// PUT /api/bookings/:id/cancel — guest (own) or admin
bookings.put("/:id/cancel", requireAuth, async (c) => {
  const user = c.get("user");
  const { id } = c.req.param();

  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!booking) return c.json({ success: false, message: "Booking not found" }, 404);

  if (user.role !== "admin" && booking.userId !== user.userId) {
    return c.json({ success: false, message: "Forbidden" }, 403);
  }

  if (booking.paymentStatus === "cancelled") {
    return c.json({ success: false, message: "Booking is already cancelled" }, 400);
  }

  const updated = await prisma.booking.update({
    where: { id },
    data: { paymentStatus: "cancelled" },
  });

  return c.json({ success: true, data: updated });
});

export default bookings;
