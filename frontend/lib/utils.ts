export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    minimumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("th-TH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatDateShort(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("th-TH", {
    day: "numeric",
    month: "short",
    year: "2-digit",
  });
}

export function calcNights(checkIn: string, checkOut: string): number {
  const a = new Date(checkIn).getTime();
  const b = new Date(checkOut).getTime();
  return Math.ceil((b - a) / (1000 * 60 * 60 * 24));
}

export function toInputDate(date: Date): string {
  return date.toISOString().split("T")[0]!;
}

export const facilityLabels: Record<string, string> = {
  wifi: "Wi-Fi ฟรี",
  parking: "ที่จอดรถ",
  pool: "สระว่ายน้ำ",
  breakfast: "อาหารเช้า",
  ac: "เครื่องปรับอากาศ",
  gym: "ห้องออกกำลังกาย",
  spa: "สปา",
  beachAccess: "ชายหาดส่วนตัว",
};

export function getStatusColor(status: string): string {
  switch (status) {
    case "completed": return "text-emerald-400 bg-emerald-400/10";
    case "pending":   return "text-amber-400 bg-amber-400/10";
    case "cancelled": return "text-rose-400 bg-rose-400/10";
    case "available": return "text-emerald-400 bg-emerald-400/10";
    case "maintenance": return "text-amber-400 bg-amber-400/10";
    default: return "text-slate-400 bg-slate-400/10";
  }
}

export function getStatusLabel(status: string): string {
  switch (status) {
    case "completed":   return "ชำระแล้ว";
    case "pending":     return "รอชำระ";
    case "cancelled":   return "ยกเลิกแล้ว";
    case "available":   return "ว่าง";
    case "maintenance": return "ปรับปรุง";
    default: return status;
  }
}
