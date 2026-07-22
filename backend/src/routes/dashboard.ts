import { Hono } from "hono";
import prisma from "../lib/prisma";
import { requireAdmin } from "../middleware/auth";

const dashboard = new Hono();

// GET /api/dashboard/stats — admin only
dashboard.get("/stats", requireAdmin, async (c) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Total bookings
  const totalBookings = await prisma.booking.count();
  const totalCompleted = await prisma.booking.count({ where: { paymentStatus: "completed" } });
  const totalCancelled = await prisma.booking.count({ where: { paymentStatus: "cancelled" } });

  // Revenue (completed only)
  const revenueResult = await prisma.booking.aggregate({
    where: { paymentStatus: "completed" },
    _sum: { totalAmount: true },
  });
  const totalRevenue = revenueResult._sum.totalAmount ?? 0;

  // Monthly stats
  const monthlyBookings = await prisma.booking.count({
    where: { createdAt: { gte: startOfMonth } },
  });
  const monthlyRevenueResult = await prisma.booking.aggregate({
    where: { paymentStatus: "completed", createdAt: { gte: startOfMonth } },
    _sum: { totalAmount: true },
  });
  const monthlyRevenue = monthlyRevenueResult._sum.totalAmount ?? 0;

  // Today's stats
  const todayBookings = await prisma.booking.count({
    where: { createdAt: { gte: startOfToday } },
  });
  const todayRevenueResult = await prisma.booking.aggregate({
    where: { paymentStatus: "completed", createdAt: { gte: startOfToday } },
    _sum: { totalAmount: true },
  });
  const todayRevenue = todayRevenueResult._sum.totalAmount ?? 0;

  // Recent bookings
  const recentBookings = await prisma.booking.findMany({
    take: 10,
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { id: true, name: true, email: true } },
      room: { include: { accommodation: { select: { id: true, name: true } } } },
    },
  });

  // Monthly revenue chart (last 6 months)
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const monthlyChart = await prisma.$queryRaw<{ month: string; revenue: number; bookings: bigint }[]>`
    SELECT 
      TO_CHAR(DATE_TRUNC('month', "created_at"), 'YYYY-MM') as month,
      COALESCE(SUM(CASE WHEN "payment_status" = 'completed' THEN "total_amount" ELSE 0 END), 0) as revenue,
      COUNT(*) as bookings
    FROM bookings
    WHERE created_at >= ${sixMonthsAgo}
    GROUP BY DATE_TRUNC('month', "created_at")
    ORDER BY month ASC
  `;

  // Total accommodations and rooms
  const totalAccommodations = await prisma.accommodation.count();
  const totalRooms = await prisma.room.count();
  const availableRooms = await prisma.room.count({ where: { status: "available" } });

  return c.json({
    success: true,
    data: {
      overview: {
        totalBookings,
        totalCompleted,
        totalCancelled,
        totalRevenue: Number(totalRevenue),
        totalAccommodations,
        totalRooms,
        availableRooms,
      },
      monthly: {
        bookings: monthlyBookings,
        revenue: Number(monthlyRevenue),
      },
      today: {
        bookings: todayBookings,
        revenue: Number(todayRevenue),
      },
      recentBookings,
      monthlyChart: monthlyChart.map((r) => ({
        month: r.month,
        revenue: Number(r.revenue),
        bookings: Number(r.bookings),
      })),
    },
  });
});

export default dashboard;
