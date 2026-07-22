"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, MapPin, Clock, X, AlertTriangle } from "lucide-react";
import { bookingsApi, type Booking } from "@/lib/api";
import { formatCurrency, formatDate, calcNights } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TableSkeleton } from "@/components/ui/Skeletons";
import { useAuth } from "@/contexts/AuthContext";
import toast from "react-hot-toast";
import type { Metadata } from "next";

export default function BookingHistoryPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    bookingsApi
      .myBookings()
      .then((r) => setBookings(r.data ?? []))
      .catch(() => toast.error("ไม่สามารถโหลดประวัติการจองได้"))
      .finally(() => setLoading(false));
  }, [user]);

  const handleCancel = async (bookingId: string) => {
    if (!confirm("ต้องการยกเลิกการจองนี้ใช่ไหม?")) return;
    setCancelling(bookingId);
    try {
      await bookingsApi.cancel(bookingId);
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, paymentStatus: "cancelled" } : b))
      );
      toast.success("ยกเลิกการจองแล้ว");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "ไม่สามารถยกเลิกได้");
    } finally {
      setCancelling(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="section-title">การจองของฉัน</h1>
        <p className="text-slate-500 mt-1">ประวัติและสถานะการจองทั้งหมด</p>
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : bookings.length === 0 ? (
        <div className="text-center py-24">
          <Calendar className="w-16 h-16 mx-auto mb-4 text-slate-600" />
          <h2 className="text-xl font-semibold text-white mb-2">ยังไม่มีการจอง</h2>
          <p className="text-slate-500 mb-6">เริ่มค้นหาที่พักและจองเพื่อดูประวัติที่นี่</p>
          <Link href="/" className="btn-primary">ค้นหาที่พัก</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking, idx) => {
            const room = booking.room;
            const acc = room?.accommodation;
            const nights = calcNights(booking.checkIn, booking.checkOut);

            return (
              <div
                key={booking.id}
                className="card p-5 animate-fade-in-up"
                style={{ animationDelay: `${idx * 0.05}s` }}
              >
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  {/* Image */}
                  {room?.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={room.imageUrl}
                      alt={room.roomType}
                      className="w-full sm:w-28 h-20 rounded-lg object-cover flex-shrink-0"
                    />
                  ) : (
                    <div className="hidden sm:flex w-28 h-20 rounded-lg bg-surface-700 items-center justify-center flex-shrink-0">
                      <MapPin className="w-8 h-8 text-slate-600" />
                    </div>
                  )}

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div>
                        <h3 className="font-semibold text-white text-base">{acc?.name ?? "ที่พัก"}</h3>
                        <p className="text-sm text-slate-400">{room?.roomType ?? ""}</p>
                      </div>
                      <StatusBadge status={booking.paymentStatus} />
                    </div>

                    <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <Calendar className="w-3.5 h-3.5 text-brand-400" />
                        <span>{formatDate(booking.checkIn)}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        <span>{formatDate(booking.checkOut)}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <Clock className="w-3.5 h-3.5 text-brand-400" />
                        <span>{nights} คืน</span>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between flex-wrap gap-3">
                      <div>
                        <span className="text-xs text-slate-500">ยอดรวม </span>
                        <span className="font-bold text-brand-400 text-base">{formatCurrency(Number(booking.totalAmount))}</span>
                      </div>
                      {booking.transactionRef && (
                        <span className="text-xs text-slate-500 font-mono">Ref: {booking.transactionRef}</span>
                      )}
                      {booking.paymentStatus !== "cancelled" && (
                        <button
                          id={`btn-cancel-${booking.id}`}
                          onClick={() => handleCancel(booking.id)}
                          disabled={cancelling === booking.id}
                          className="btn-danger !py-1.5 !px-3 !text-xs flex items-center gap-1"
                        >
                          <X className="w-3.5 h-3.5" />
                          {cancelling === booking.id ? "กำลังยกเลิก..." : "ยกเลิก"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
