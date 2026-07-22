"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Home, X, Check } from "lucide-react";
import { accommodationsApi, attractionsApi, type Accommodation, type Attraction } from "@/lib/api";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TableSkeleton } from "@/components/ui/Skeletons";
import toast from "react-hot-toast";

interface AccomForm {
  id?: string;
  attractionId: string;
  name: string;
  address: string;
  description: string;
  imageUrl: string;
  facilities: Record<string, boolean>;
}

const defaultForm: AccomForm = {
  attractionId: "",
  name: "",
  address: "",
  description: "",
  imageUrl: "",
  facilities: { wifi: false, parking: false, pool: false, breakfast: false, ac: false, gym: false, spa: false, beachAccess: false },
};

const facilityLabels: Record<string, string> = {
  wifi: "Wi-Fi", parking: "ที่จอดรถ", pool: "สระว่ายน้ำ",
  breakfast: "อาหารเช้า", ac: "แอร์", gym: "ฟิตเนส", spa: "สปา", beachAccess: "ชายหาด",
};

export default function AdminAccommodationsPage() {
  const [items, setItems] = useState<Accommodation[]>([]);
  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<AccomForm>(defaultForm);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([accommodationsApi.list(), attractionsApi.list()])
      .then(([aRes, atRes]) => {
        setItems(aRes.data ?? []);
        setAttractions(atRes.data ?? []);
      })
      .catch(() => toast.error("ไม่สามารถโหลดข้อมูลได้"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(defaultForm); setShowForm(true); };
  const openEdit = (item: Accommodation) => {
    setForm({
      id: item.id,
      attractionId: item.attractionId,
      name: item.name,
      address: item.address ?? "",
      description: item.description ?? "",
      imageUrl: item.imageUrl ?? "",
      facilities: (item.facilities as Record<string, boolean>) ?? defaultForm.facilities,
    });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        attractionId: form.attractionId,
        name: form.name,
        address: form.address || undefined,
        description: form.description || undefined,
        imageUrl: form.imageUrl || undefined,
        facilities: form.facilities,
      };
      if (form.id) {
        await accommodationsApi.update(form.id, payload);
        toast.success("อัปเดตที่พักแล้ว");
      } else {
        await accommodationsApi.create(payload);
        toast.success("เพิ่มที่พักแล้ว");
      }
      setShowForm(false);
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "บันทึกไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`ต้องการลบ "${name}" ใช่ไหม?`)) return;
    try {
      await accommodationsApi.delete(id);
      toast.success("ลบที่พักแล้ว");
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "ลบไม่สำเร็จ");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="section-title">จัดการที่พัก</h1>
          <p className="text-slate-500 mt-1">{items.length} ที่พักในระบบ</p>
        </div>
        <button id="btn-add-accommodation" onClick={openCreate} className="btn-primary">
          <Plus className="w-4 h-4" /> เพิ่มที่พัก
        </button>
      </div>

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="card w-full max-w-xl max-h-[90vh] overflow-y-auto animate-fade-in-up">
            <div className="flex items-center justify-between p-5 border-b border-white/5">
              <h2 className="font-semibold text-white">{form.id ? "แก้ไขที่พัก" : "เพิ่มที่พักใหม่"}</h2>
              <button onClick={() => setShowForm(false)} className="text-slate-500 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div>
                <label htmlFor="form-attraction">สถานที่ท่องเที่ยว *</label>
                <select
                  id="form-attraction"
                  value={form.attractionId}
                  onChange={(e) => setForm({ ...form, attractionId: e.target.value })}
                  required
                >
                  <option value="">-- เลือก --</option>
                  {attractions.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="form-name">ชื่อที่พัก *</label>
                <input id="form-name" type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <label htmlFor="form-address">ที่อยู่</label>
                <input id="form-address" type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </div>
              <div>
                <label htmlFor="form-desc">คำอธิบาย</label>
                <textarea id="form-desc" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="resize-none" />
              </div>
              <div>
                <label htmlFor="form-img">URL รูปภาพ</label>
                <input id="form-img" type="url" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
              </div>
              <div>
                <label className="mb-2 block">สิ่งอำนวยความสะดวก</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {Object.keys(facilityLabels).map((key) => (
                    <label key={key} className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        className="!w-4 !h-4 !p-0 rounded"
                        checked={form.facilities[key] ?? false}
                        onChange={(e) => setForm({ ...form, facilities: { ...form.facilities, [key]: e.target.checked } })}
                      />
                      {facilityLabels[key]}
                    </label>
                  ))}
                </div>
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
                  <th className="text-left py-3 px-4">ที่พัก</th>
                  <th className="text-left py-3 px-4 hidden sm:table-cell">สถานที่</th>
                  <th className="text-left py-3 px-4 hidden md:table-cell">ที่อยู่</th>
                  <th className="text-right py-3 px-4">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        {item.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.imageUrl} alt={item.name} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-surface-700 flex items-center justify-center flex-shrink-0">
                            <Home className="w-5 h-5 text-slate-600" />
                          </div>
                        )}
                        <span className="text-white font-medium">{item.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-400 hidden sm:table-cell">{item.attraction?.name ?? "—"}</td>
                    <td className="py-3 px-4 text-slate-500 hidden md:table-cell max-w-xs truncate">{item.address ?? "—"}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <button id={`btn-edit-acc-${item.id}`} onClick={() => openEdit(item)} className="btn-secondary !py-1.5 !px-3 !text-xs">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button id={`btn-del-acc-${item.id}`} onClick={() => handleDelete(item.id, item.name)} className="btn-danger !py-1.5 !px-3 !text-xs">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {items.length === 0 && (
              <div className="text-center py-12 text-slate-500">
                <Home className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>ยังไม่มีที่พักในระบบ</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
