"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, BedDouble, X, Check } from "lucide-react";
import { roomsApi, accommodationsApi, type Room, type Accommodation } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TableSkeleton } from "@/components/ui/Skeletons";
import toast from "react-hot-toast";

interface RoomForm {
  id?: string;
  accommodationId: string;
  roomType: string;
  pricePerNight: string;
  capacity: string;
  description: string;
  imageUrl: string;
  status: "available" | "maintenance";
}

const defaultForm: RoomForm = {
  accommodationId: "",
  roomType: "",
  pricePerNight: "",
  capacity: "2",
  description: "",
  imageUrl: "",
  status: "available",
};

export default function AdminRoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [accommodations, setAccommodations] = useState<Accommodation[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<RoomForm>(defaultForm);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filterAccom, setFilterAccom] = useState("");

  const load = () => {
    setLoading(true);
    Promise.all([
      roomsApi.list(filterAccom ? { accommodationId: filterAccom } : undefined),
      accommodationsApi.list(),
    ])
      .then(([rRes, aRes]) => {
        setRooms(rRes.data ?? []);
        setAccommodations(aRes.data ?? []);
      })
      .catch(() => toast.error("ไม่สามารถโหลดข้อมูลได้"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filterAccom]);

  const openCreate = () => { setForm(defaultForm); setShowForm(true); };
  const openEdit = (r: Room) => {
    setForm({
      id: r.id,
      accommodationId: r.accommodationId,
      roomType: r.roomType,
      pricePerNight: String(r.pricePerNight),
      capacity: String(r.capacity),
      description: r.description ?? "",
      imageUrl: r.imageUrl ?? "",
      status: r.status,
    });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        accommodationId: form.accommodationId,
        roomType: form.roomType,
        pricePerNight: Number(form.pricePerNight),
        capacity: Number(form.capacity),
        description: form.description || undefined,
        imageUrl: form.imageUrl || undefined,
        status: form.status,
      };
      if (form.id) {
        await roomsApi.update(form.id, payload);
        toast.success("อัปเดตห้องพักแล้ว");
      } else {
        await roomsApi.create(payload);
        toast.success("เพิ่มห้องพักแล้ว");
      }
      setShowForm(false);
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "บันทึกไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, type: string) => {
    if (!confirm(`ต้องการลบห้อง "${type}" ใช่ไหม?`)) return;
    try {
      await roomsApi.delete(id);
      toast.success("ลบห้องพักแล้ว");
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "ลบไม่สำเร็จ");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="section-title">จัดการห้องพัก</h1>
          <p className="text-slate-500 mt-1">{rooms.length} ห้องในระบบ</p>
        </div>
        <button id="btn-add-room" onClick={openCreate} className="btn-primary">
          <Plus className="w-4 h-4" /> เพิ่มห้องพัก
        </button>
      </div>

      {/* Filter */}
      <div className="mb-4">
        <select
          value={filterAccom}
          onChange={(e) => setFilterAccom(e.target.value)}
          className="max-w-xs"
        >
          <option value="">ทุกที่พัก</option>
          {accommodations.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto animate-fade-in-up">
            <div className="flex items-center justify-between p-5 border-b border-white/5">
              <h2 className="font-semibold text-white">{form.id ? "แก้ไขห้องพัก" : "เพิ่มห้องพักใหม่"}</h2>
              <button onClick={() => setShowForm(false)} className="text-slate-500 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div>
                <label htmlFor="room-accommodation">ที่พัก *</label>
                <select id="room-accommodation" value={form.accommodationId} onChange={(e) => setForm({ ...form, accommodationId: e.target.value })} required>
                  <option value="">-- เลือก --</option>
                  {accommodations.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="room-type">ประเภทห้อง *</label>
                <input id="room-type" type="text" placeholder="Standard, Deluxe, Suite..." value={form.roomType} onChange={(e) => setForm({ ...form, roomType: e.target.value })} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="room-price">ราคา/คืน (บาท) *</label>
                  <input id="room-price" type="number" min="0" step="0.01" value={form.pricePerNight} onChange={(e) => setForm({ ...form, pricePerNight: e.target.value })} required />
                </div>
                <div>
                  <label htmlFor="room-capacity">รองรับ (คน) *</label>
                  <input id="room-capacity" type="number" min="1" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} required />
                </div>
              </div>
              <div>
                <label htmlFor="room-desc">คำอธิบาย</label>
                <textarea id="room-desc" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="resize-none" />
              </div>
              <div>
                <label htmlFor="room-img">URL รูปภาพ</label>
                <input id="room-img" type="url" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
              </div>
              <div>
                <label htmlFor="room-status">สถานะ</label>
                <select id="room-status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as "available" | "maintenance" })}>
                  <option value="available">ว่าง</option>
                  <option value="maintenance">ปรับปรุง</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1" disabled={saving}>
                  <Check className="w-4 h-4" />
                  {saving ? "กำลังบันทึก..." : "บันทึก"}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">ยกเลิก</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table */}
      {loading ? <TableSkeleton rows={6} /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="text-left py-3 px-4">ห้องพัก</th>
                  <th className="text-left py-3 px-4 hidden sm:table-cell">ที่พัก</th>
                  <th className="text-right py-3 px-4 hidden md:table-cell">รองรับ</th>
                  <th className="text-right py-3 px-4">ราคา/คืน</th>
                  <th className="text-center py-3 px-4">สถานะ</th>
                  <th className="text-right py-3 px-4">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {rooms.map((r) => (
                  <tr key={r.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        {r.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={r.imageUrl} alt={r.roomType} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-surface-700 flex items-center justify-center flex-shrink-0">
                            <BedDouble className="w-5 h-5 text-slate-600" />
                          </div>
                        )}
                        <span className="text-white font-medium">{r.roomType}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-400 hidden sm:table-cell">{r.accommodation?.name ?? "—"}</td>
                    <td className="py-3 px-4 text-slate-400 text-right hidden md:table-cell">{r.capacity} คน</td>
                    <td className="py-3 px-4 text-right font-semibold text-brand-400">{formatCurrency(Number(r.pricePerNight))}</td>
                    <td className="py-3 px-4 text-center"><StatusBadge status={r.status} /></td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <button id={`btn-edit-room-${r.id}`} onClick={() => openEdit(r)} className="btn-secondary !py-1.5 !px-3 !text-xs">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button id={`btn-del-room-${r.id}`} onClick={() => handleDelete(r.id, r.roomType)} className="btn-danger !py-1.5 !px-3 !text-xs">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rooms.length === 0 && (
              <div className="text-center py-12 text-slate-500">
                <BedDouble className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>ยังไม่มีห้องพักในระบบ</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
