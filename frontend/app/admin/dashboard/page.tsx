"use client";

import { useEffect, useState } from "react";
import {
  TrendingUp, BookOpen, DollarSign, Home, Users, BedDouble,
  ArrowUpRight, Calendar,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar,
} from "recharts";
import { dashboardApi, type DashboardStats } from "@/lib/api";
import { formatCurrency, formatDateShort } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { StatSkeleton } from "@/components/ui/Skeletons";
import toast from "react-hot-toast";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi
      .stats()
      .then((r) => setStats(r.data ?? null))
      .catch(() => toast.error("ไม่สามารถโหลดข้อมูล Dashboard ได้"))
      .finally(() => setLoading(false));
  }, []);

  const statCards = stats
    ? [
        {
          label: "รายได้รวม",
          value: formatCurrency(stats.overview.totalRevenue),
          sub: `วันนี้: ${formatCurrency(stats.today.revenue)}`,
          icon: DollarSign,
          color: "text-emerald-400",
          bg: "bg-emerald-400/10",
        },
        {
          label: "การจองทั้งหมด",
          value: stats.overview.totalBookings.toLocaleString(),
          sub: `วันนี้: ${stats.today.bookings} รายการ`,
          icon: BookOpen,
          color: "text-brand-400",
          bg: "bg-brand-400/10",
        },
        {
          label: "ที่พัก",
          value: stats.overview.totalAccommodations.toLocaleString(),
          sub: `ห้องพักรวม: ${stats.overview.totalRooms}`,
          icon: Home,
          color: "text-purple-400",
          bg: "bg-purple-400/10",
        },
        {
          label: "ห้องว่าง",
          value: stats.overview.availableRooms.toLocaleString(),
          sub: `จากทั้งหมด ${stats.overview.totalRooms} ห้อง`,
          icon: BedDouble,
          color: "text-amber-400",
          bg: "bg-amber-400/10",
        },
      ]
    : [];

  return (
    <div>
      <div className="mb-8">
        <h1 className="section-title">แดชบอร์ด</h1>
        <p className="text-slate-500 mt-1">ภาพรวมระบบ TripStay</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <StatSkeleton key={i} />)
          : statCards.map(({ label, value, sub, icon: Icon, color, bg }) => (
              <div key={label} className="card p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{label}</p>
                    <p className="text-2xl font-bold text-white mt-1">{value}</p>
                    <p className="text-xs text-slate-500 mt-1">{sub}</p>
                  </div>
                  <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center`}>
                    <Icon className={`w-5 h-5 ${color}`} />
                  </div>
                </div>
              </div>
            ))}
      </div>

      {/* Charts */}
      {stats && stats.monthlyChart.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Revenue Chart */}
          <div className="card p-5">
            <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-brand-400" />
              รายได้รายเดือน
            </h2>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={stats.monthlyChart}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#27273f" />
                <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 11 }} />
                <YAxis tick={{ fill: "#64748b", fontSize: 11 }} tickFormatter={(v) => `฿${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{ background: "#151524", border: "1px solid #27273f", borderRadius: "0.5rem" }}
                  labelStyle={{ color: "#e2e8f0" }}
                  formatter={(v) => [formatCurrency(Number(v ?? 0)), "รายได้"]}
                />
                <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Bookings Chart */}
          <div className="card p-5">
            <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-purple-400" />
              การจองรายเดือน
            </h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={stats.monthlyChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27273f" />
                <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 11 }} />
                <YAxis tick={{ fill: "#64748b", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: "#151524", border: "1px solid #27273f", borderRadius: "0.5rem" }}
                  labelStyle={{ color: "#e2e8f0" }}
                  formatter={(v) => [Number(v ?? 0), "การจอง"]}
                />
                <Bar dataKey="bookings" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Recent Bookings */}
      <div className="card p-5">
        <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-brand-400" />
          การจองล่าสุด
        </h2>
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-12 rounded-lg" />)}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="text-left py-3 px-2">ลูกค้า</th>
                  <th className="text-left py-3 px-2">ที่พัก</th>
                  <th className="text-left py-3 px-2 hidden sm:table-cell">วันที่เข้า</th>
                  <th className="text-right py-3 px-2">ยอดรวม</th>
                  <th className="text-right py-3 px-2">สถานะ</th>
                </tr>
              </thead>
              <tbody>
                {stats?.recentBookings.map((b) => (
                  <tr key={b.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                    <td className="py-3 px-2">
                      <p className="text-white font-medium">{b.user?.name ?? "—"}</p>
                      <p className="text-slate-500 text-xs">{b.user?.email}</p>
                    </td>
                    <td className="py-3 px-2 text-slate-400 max-w-xs truncate">
                      {b.room?.accommodation?.name ?? "—"}
                    </td>
                    <td className="py-3 px-2 text-slate-400 hidden sm:table-cell">
                      {formatDateShort(b.checkIn)}
                    </td>
                    <td className="py-3 px-2 text-right font-medium text-brand-400">
                      {formatCurrency(Number(b.totalAmount))}
                    </td>
                    <td className="py-3 px-2 text-right">
                      <StatusBadge status={b.paymentStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
