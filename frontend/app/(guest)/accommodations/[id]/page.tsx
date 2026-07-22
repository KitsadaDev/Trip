"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  MapPin, Wifi, Car, Waves, Coffee, Wind, Dumbbell, Sparkles, Umbrella,
  ArrowLeft, Users, Star, ChevronRight, BedDouble,
} from "lucide-react";
import { accommodationsApi, type Accommodation, type Room } from "@/lib/api";
import { formatCurrency, facilityLabels } from "@/lib/utils";
import { CardSkeleton } from "@/components/ui/Skeletons";
import toast from "react-hot-toast";
import type { Metadata } from "next";

const facilityIcons: Record<string, React.ElementType> = {
  wifi: Wifi,
  parking: Car,
  pool: Waves,
  breakfast: Coffee,
  ac: Wind,
  gym: Dumbbell,
  spa: Sparkles,
  beachAccess: Umbrella,
};

export default function AccommodationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [acc, setAcc] = useState<Accommodation | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  useEffect(() => {
    accommodationsApi
      .get(id)
      .then((r) => setAcc(r.data ?? null))
      .catch(() => toast.error("ไม่พบที่พัก"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="skeleton h-6 w-32 mb-6" />
        <div className="skeleton h-72 rounded-2xl mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="skeleton h-8 w-2/3" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-3/4" />
          </div>
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (!acc) {
    return (
      <div className="text-center py-32 text-slate-500">
        <p>ไม่พบที่พักที่ต้องการ</p>
        <Link href="/" className="btn-primary mt-4 inline-flex">กลับหน้าหลัก</Link>
      </div>
    );
  }

  const facilities = acc.facilities as Record<string, boolean> | null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Back */}
      <Link href="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        กลับไปค้นหา
      </Link>

      {/* Hero Image */}
      <div className="relative h-64 sm:h-80 rounded-2xl overflow-hidden mb-8 bg-surface-700">
        {acc.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={acc.imageUrl}
            alt={acc.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800";
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <MapPin className="w-16 h-16 text-slate-600" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        <div className="absolute bottom-6 left-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">{acc.name}</h1>
          {acc.attraction && (
            <p className="text-slate-300 flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              {acc.attraction.name} · {acc.attraction.province}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          {acc.description && (
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-white mb-3">เกี่ยวกับที่พัก</h2>
              <p className="text-slate-400 leading-relaxed">{acc.description}</p>
            </div>
          )}

          {/* Address */}
          {acc.address && (
            <div className="flex items-start gap-3 text-slate-400 text-sm">
              <MapPin className="w-4 h-4 mt-0.5 text-brand-400 flex-shrink-0" />
              <span>{acc.address}</span>
            </div>
          )}

          {/* Facilities */}
          {facilities && Object.keys(facilities).length > 0 && (
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-white mb-4">สิ่งอำนวยความสะดวก</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {Object.entries(facilities)
                  .filter(([, v]) => v)
                  .map(([key]) => {
                    const Icon = facilityIcons[key] ?? Star;
                    return (
                      <div key={key} className="flex items-center gap-2 text-sm text-slate-300">
                        <Icon className="w-4 h-4 text-brand-400" />
                        {facilityLabels[key] ?? key}
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Rooms */}
          <div>
            <h2 className="text-lg font-semibold text-white mb-4">ประเภทห้องพัก</h2>
            <div className="space-y-3">
              {acc.rooms?.map((room) => (
                <RoomCard
                  key={room.id}
                  room={room}
                  selected={selectedRoom?.id === room.id}
                  onSelect={() => setSelectedRoom(room)}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right: Book Panel */}
        <div className="lg:col-span-1">
          <div className="card p-5 sticky top-20">
            <h3 className="font-semibold text-white mb-4">เลือกห้องพักและจอง</h3>
            {selectedRoom ? (
              <div className="space-y-4">
                <div className="p-3 rounded-xl bg-brand-500/10 border border-brand-500/20">
                  <p className="text-sm font-medium text-brand-300">{selectedRoom.roomType}</p>
                  <p className="text-2xl font-bold text-white mt-1">
                    {formatCurrency(Number(selectedRoom.pricePerNight))}
                    <span className="text-sm text-slate-400 font-normal">/คืน</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <Users className="w-3 h-3" /> รองรับ {selectedRoom.capacity} คน
                  </p>
                </div>
                <Link
                  id="btn-book-now"
                  href={`/bookings/new?roomId=${selectedRoom.id}&accommodationId=${acc.id}`}
                  className="btn-primary w-full"
                >
                  จองห้องนี้ <ChevronRight className="w-4 h-4" />
                </Link>
                <button
                  className="btn-secondary w-full text-sm"
                  onClick={() => setSelectedRoom(null)}
                >
                  เลือกห้องอื่น
                </button>
              </div>
            ) : (
              <div className="text-center text-slate-500 py-8">
                <BedDouble className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">เลือกห้องพักจากด้านซ้ายเพื่อดำเนินการจอง</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function RoomCard({
  room, selected, onSelect,
}: {
  room: Room;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      id={`btn-room-${room.id}`}
      onClick={onSelect}
      className={`w-full text-left card p-4 transition-all hover:border-brand-500/50 ${
        selected ? "border-brand-500 bg-brand-500/5" : ""
      }`}
    >
      <div className="flex items-start gap-4">
        {room.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={room.imageUrl}
            alt={room.roomType}
            className="w-20 h-16 rounded-lg object-cover flex-shrink-0"
          />
        ) : (
          <div className="w-20 h-16 rounded-lg bg-surface-700 flex items-center justify-center flex-shrink-0">
            <BedDouble className="w-6 h-6 text-slate-600" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="font-semibold text-white text-sm">{room.roomType}</h4>
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                <Users className="w-3 h-3" /> รองรับ {room.capacity} คน
              </p>
              {room.description && (
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">{room.description}</p>
              )}
            </div>
            <div className="text-right flex-shrink-0">
              <p className="font-bold text-brand-400 text-base">{formatCurrency(Number(room.pricePerNight))}</p>
              <p className="text-xs text-slate-500">/คืน</p>
            </div>
          </div>
        </div>
      </div>
      {selected && (
        <div className="mt-2 text-xs text-brand-400 font-medium text-right">✓ เลือกแล้ว</div>
      )}
    </button>
  );
}
