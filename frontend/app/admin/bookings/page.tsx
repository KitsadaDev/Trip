"use client";

import { useEffect, useState } from "react";
import { BookOpen, X, Filter } from "lucide-react";
import { bookingsApi, type Booking } from "@/lib/api";
import { formatCurrency, formatDate, calcNights } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TableSkeleton } from "@/components/ui/Skeletons";
import toast from "react-hot-toast";

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("");
  const [cancelling, setCancelling] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    bookingsApi
      .list(filterStatus ? { status: filterStatus } : undefined)
      .then((r) => setBookings(r.data ?? []))
      .catch(() => toast.error("ไม่สามารถโหลดข้อมูลการจองได้"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filterStatus]);

  const handleCancel = async (id: string) => {
    if (!confirm("ต้องการยกเลิกการจองนี้ใช่ไหม?")) return;
    setCancelling(id);
    try {
      await bookingsApi.cancel(id);
      toast.success("ยกเลิกการจองแล้ว");
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "ไม่สามารถยกเลิกได้");
    } finally {
      setCancelling(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="section-title">จัดการการจอง</h1>
          <p className="text-slate-500 mt-1">{bookings.length} รายการ</p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-3 mb-5">
        <Filter className="w-4 h-4 text-slate-500" />
        <div className="flex gap-2 flex-wrap">
          {["", "completed", "pending", "cancelled"].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                filterStatus === s
                  ? "bg-brand-500/20 text-brand-300 border border-brand-500/30"
                  : "text-slate-400 bg-white/5 border border-transparent hover:bg-white/8"
              }`}
            >
              {s === "" ? "ทั้งหมด" : s === "completed" ? "ชำระแล้ว" : s === "pending" ? "รอชำระ" : "ยกเลิกแล้ว"}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={8} />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="text-left py-3 px-4">ลูกค้า</th>
                  <th className="text-left py-3 px-4 hidden sm:table-cell">ที่พัก / ห้อง</th>
                  <th className="text-left py-3 px-4 hidden lg:table-cell">วันที่</th>
                  <th className="text-center py-3 px-4 hidden md:table-cell">คืน</th>
                  <th className="text-right py-3 px-4">ยอดรวม</th>
                  <th className="text-center py-3 px-4">สถานะ</th>
                  <th className="text-right py-3 px-4">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => {
                  const nights = calcNights(b.checkIn, b.checkOut);
                  return (
                    <tr key={b.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                      <td className="py-3 px-4">
                        <p className="text-white font-medium">{b.user?.name ?? "—"}</p>
                        <p className="text-slate-500 text-xs">{b.user?.email}</p>
                      </td>
                      <td className="py-3 px-4 hidden sm:table-cell">
                        <p className="text-slate-300">{b.room?.accommodation?.name ?? "—"}</p>
                        <p className="text-slate-500 text-xs">{b.room?.roomType}</p>
                      </td>
                      <td className="py-3 px-4 hidden lg:table-cell text-slate-400 text-xs">
                        <p>{formatDate(b.checkIn)}</p>
                        <p>{formatDate(b.checkOut)}</p>
                      </td>
                      <td className="py-3 px-4 text-center text-slate-400 hidden md:table-cell">{nights}</td>
                      <td className="py-3 px-4 text-right font-semibold text-brand-400">
                        {formatCurrency(Number(b.totalAmount))}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <StatusBadge status={b.paymentStatus} />
                      </td>
                      <td className="py-3 px-4 text-right">
                        {b.paymentStatus !== "cancelled" && (
                          <button
                            id={`btn-admin-cancel-${b.id}`}
                            onClick={() => handleCancel(b.id)}
                            disabled={cancelling === b.id}
                            className="btn-danger !py-1.5 !px-3 !text-xs"
                          >
                            <X className="w-3.5 h-3.5" />
                            {cancelling === b.id ? "..." : "ยกเลิก"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {bookings.length === 0 && (
              <div className="text-center py-12 text-slate-500">
                <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>ไม่มีการจองในระบบ</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
