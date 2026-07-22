"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, Users, CreditCard, CheckCircle, BedDouble } from "lucide-react";
import { roomsApi, bookingsApi, accommodationsApi, type Room, type Accommodation } from "@/lib/api";
import { formatCurrency, formatDate, calcNights, toInputDate } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import toast from "react-hot-toast";

function BookingForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();

  const roomId = searchParams.get("roomId") ?? "";
  const accommodationId = searchParams.get("accommodationId") ?? "";

  const [room, setRoom] = useState<Room | null>(null);
  const [acc, setAcc] = useState<Accommodation | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [bookingRef, setBookingRef] = useState("");

  const today = toInputDate(new Date());
  const tomorrow = toInputDate(new Date(Date.now() + 86400000));
  const [checkIn, setCheckIn] = useState(today);
  const [checkOut, setCheckOut] = useState(tomorrow);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!user) {
      router.push("/login?redirect=/bookings/new?roomId=" + roomId);
      return;
    }
    if (!roomId) { router.push("/"); return; }

    Promise.all([
      // Use public available endpoint to get room info - fallback to accommodations
      accommodationsApi.get(accommodationId),
    ])
      .then(([accRes]) => {
        const foundAcc = accRes.data;
        const foundRoom = foundAcc?.rooms?.find((r) => r.id === roomId);
        setAcc(foundAcc ?? null);
        setRoom(foundRoom ?? null);
      })
      .catch(() => toast.error("ไม่สามารถโหลดข้อมูลห้องพักได้"))
      .finally(() => setLoading(false));
  }, [roomId, accommodationId, user, router]);

  const nights = calcNights(checkIn, checkOut);
  const totalAmount = room ? Number(room.pricePerNight) * nights : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!room || nights < 1) {
      toast.error("กรุณาเลือกวันที่ที่ถูกต้อง");
      return;
    }
    setSubmitting(true);
    try {
      const res = await bookingsApi.create({ roomId, checkIn, checkOut, notes: notes || undefined });
      setBookingRef(res.data?.transactionRef ?? "");
      setSuccess(true);
      toast.success("จองสำเร็จ! 🎉");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "การจองล้มเหลว");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-4">
        <div className="skeleton h-6 w-32" />
        <div className="skeleton h-64 rounded-2xl" />
        <div className="skeleton h-48 rounded-2xl" />
      </div>
    );
  }

  if (success) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center animate-fade-in-up">
        <div className="w-20 h-20 rounded-full bg-emerald-500/15 flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10 text-emerald-400" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">จองสำเร็จแล้ว!</h1>
        <p className="text-slate-400 mb-2">การจองของคุณได้รับการยืนยันแล้ว</p>
        <p className="text-sm text-slate-500 mb-8">
          หมายเลขอ้างอิง: <span className="text-brand-400 font-mono font-semibold">{bookingRef}</span>
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/bookings/history" className="btn-primary">ดูประวัติการจอง</Link>
          <Link href="/" className="btn-secondary">กลับหน้าหลัก</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <Link href={`/accommodations/${accommodationId}`} className="inline-flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        กลับที่พัก
      </Link>

      <h1 className="section-title mb-6">ยืนยันการจอง</h1>

      <div className="grid grid-cols-1 gap-6">
        {/* Room summary */}
        <div className="card p-5">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <BedDouble className="w-4 h-4 text-brand-400" />
            รายละเอียดห้องพัก
          </h2>
          {room && acc ? (
            <div className="flex items-start gap-4">
              {room.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={room.imageUrl} alt={room.roomType} className="w-24 h-18 rounded-lg object-cover flex-shrink-0" />
              )}
              <div>
                <p className="font-semibold text-white">{acc.name}</p>
                <p className="text-sm text-slate-400">{room.roomType}</p>
                <p className="text-sm text-slate-500">รองรับ {room.capacity} คน</p>
                <p className="text-brand-400 font-bold mt-1">{formatCurrency(Number(room.pricePerNight))}/คืน</p>
              </div>
            </div>
          ) : (
            <p className="text-slate-500 text-sm">ไม่พบข้อมูลห้องพัก</p>
          )}
        </div>

        {/* Booking form */}
        <form onSubmit={handleSubmit} className="card p-5 space-y-4">
          <h2 className="font-semibold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-brand-400" />
            เลือกวันที่เข้าพัก
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="book-checkin">เช็คอิน</label>
              <input
                id="book-checkin"
                type="date"
                min={today}
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="book-checkout">เช็คเอาท์</label>
              <input
                id="book-checkout"
                type="date"
                min={checkIn}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                required
              />
            </div>
          </div>
          <div>
            <label htmlFor="book-notes">หมายเหตุ (ไม่บังคับ)</label>
            <textarea
              id="book-notes"
              rows={2}
              placeholder="ต้องการอะไรเพิ่มเติม?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="resize-none"
            />
          </div>

          {/* Price summary */}
          <div className="rounded-xl bg-surface-700 p-4 space-y-2 text-sm">
            <div className="flex justify-between text-slate-400">
              <span>{formatCurrency(Number(room?.pricePerNight ?? 0))} × {nights} คืน</span>
              <span>{formatCurrency(totalAmount)}</span>
            </div>
            <div className="border-t border-white/10 pt-2 flex justify-between text-white font-semibold text-base">
              <span>ยอดรวม</span>
              <span className="text-brand-400">{formatCurrency(totalAmount)}</span>
            </div>
          </div>

          {/* Mock payment notice */}
          <div className="flex items-start gap-2 text-xs text-slate-500 bg-surface-700 rounded-lg p-3">
            <CreditCard className="w-4 h-4 mt-0.5 flex-shrink-0 text-brand-400" />
            <span>ระบบนี้ใช้การชำระเงินจำลอง — ไม่มีการเก็บข้อมูลบัตรจริง ระบบจะสร้าง Transaction Reference อัตโนมัติ</span>
          </div>

          <button
            id="btn-confirm-booking"
            type="submit"
            className="btn-primary w-full"
            disabled={submitting || nights < 1 || !room}
          >
            {submitting ? "กำลังดำเนินการ..." : `ยืนยันจอง & ชำระ ${formatCurrency(totalAmount)}`}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function BookingNewPage() {
  return (
    <Suspense fallback={<div className="max-w-2xl mx-auto px-4 py-8"><div className="skeleton h-96 rounded-2xl" /></div>}>
      <BookingForm />
    </Suspense>
  );
}
