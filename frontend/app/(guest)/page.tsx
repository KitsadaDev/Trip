"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  Search, MapPin, Compass, Building, ArrowRight, Sparkles, Filter,
  Wifi, Car, Waves, Coffee, Wind, Dumbbell, Star, ChevronDown, SlidersHorizontal, ShieldCheck, HeartHandshake
} from "lucide-react";
import { accommodationsApi, attractionsApi, type Accommodation, type Attraction } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { CardSkeleton } from "@/components/ui/Skeletons";
import toast from "react-hot-toast";

// Facility Icon Mapping
const facilityIconMap: Record<string, { label: string; icon: React.ElementType }> = {
  wifi: { label: "Wi-Fi ฟรี", icon: Wifi },
  pool: { label: "สระว่ายน้ำ", icon: Waves },
  parking: { label: "ที่จอดรถ", icon: Car },
  breakfast: { label: "อาหารเช้า", icon: Coffee },
  ac: { label: "เครื่องปรับอากาศ", icon: Wind },
  gym: { label: "ฟิตเนส", icon: Dumbbell },
  beachAccess: { label: "ติดชายหาด", icon: Waves },
  spa: { label: "สปา", icon: Sparkles },
};

// Travel Vibe Categories
const categoryFilters = [
  { id: "all", label: "ทั้งหมด", keyword: "" },
  { id: "beach", label: "ติดทะเล/หาด", keyword: "หาด" },
  { id: "pool", label: "พูลวิลล่า/สระว่ายน้ำ", keyword: "วิลล่า" },
  { id: "mountain", label: "วิวดอย/ธรรมชาติ", keyword: "ดอย" },
  { id: "city", label: "ใจกลางเมือง", keyword: "เมือง" },
  { id: "glamping", label: "แกลมปิ้ง/แคมป์", keyword: "แกลมปิ้ง" },
];

export default function HomePage() {
  const [accommodations, setAccommodations] = useState<Accommodation[]>([]);
  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [selectedAttraction, setSelectedAttraction] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [priceRange, setPriceRange] = useState<string>("all");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    attractionsApi
      .list()
      .then((res) => setAttractions(res.data ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    accommodationsApi
      .list({
        search: searchQuery || undefined,
        attractionId: selectedAttraction || undefined,
      })
      .then((res) => setAccommodations(res.data ?? []))
      .catch(() => toast.error("เกิดข้อผิดพลาดในการโหลดข้อมูลที่พัก"))
      .finally(() => setLoading(false));
  }, [searchQuery, selectedAttraction]);

  // Client-side filtering for category & price range
  const filteredAccommodations = useMemo(() => {
    return accommodations.filter((acc) => {
      // Category filter
      if (selectedCategory !== "all") {
        const cat = categoryFilters.find((c) => c.id === selectedCategory);
        if (cat?.keyword) {
          const matchName = acc.name.toLowerCase().includes(cat.keyword);
          const matchDesc = acc.description?.toLowerCase().includes(cat.keyword) ?? false;
          const matchAddr = acc.address?.toLowerCase().includes(cat.keyword) ?? false;
          if (!matchName && !matchDesc && !matchAddr) return false;
        }
      }

      // Price filter
      const minPrice = acc.rooms && acc.rooms.length > 0
        ? Math.min(...acc.rooms.map((r) => Number(r.pricePerNight)))
        : 0;

      if (priceRange === "under-1500" && minPrice > 1500) return false;
      if (priceRange === "1500-3500" && (minPrice < 1500 || minPrice > 3500)) return false;
      if (priceRange === "above-3500" && minPrice <= 3500) return false;

      return true;
    });
  }, [accommodations, selectedCategory, priceRange]);

  return (
    <div className="space-y-12 pb-16">
      {/* ── Immersive Editorial Hero Section ── */}
      <section className="relative pt-12 pb-20 px-4 sm:px-6 overflow-hidden">
        {/* Background Image Vignette Overlay */}
        <div className="absolute inset-0 z-0 opacity-25 mix-blend-overlay">
          <img
            src="https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1600"
            alt="Hero Background"
            className="w-full h-full object-cover filter blur-[2px]"
          />
        </div>

        {/* Hero Content */}
        <div className="max-w-5xl mx-auto text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs sm:text-sm font-semibold tracking-wide">
            <Sparkles className="w-4 h-4 text-amber-400" />
            คัดสรรที่พักคุณภาพสูงสุดกว่า 15 จังหวัดทั่วไทย
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-[1.15]">
            ค้นพบที่พักในฝัน <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300">
              สำหรับการพักผ่อนครั้งต่อไปของคุณ
            </span>
          </h1>

          <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto font-normal leading-relaxed">
            สัมผัสประสบการณ์การท่องเที่ยวเหนือระดับ จองง่าย ยืนยันห้องพักทันที พร้อมโปรโมชั่นพิเศษราคาตรงจากรีสอร์ท
          </p>

          {/* Integrated 4-Column Search Box */}
          <div className="pt-6 max-w-4xl mx-auto">
            <div className="glass p-3 sm:p-4 rounded-2xl border border-white/10 shadow-2xl shadow-black/60 flex flex-col md:flex-row gap-3 items-center">
              {/* 1. Search Query */}
              <div className="relative flex-1 w-full">
                <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider pl-1 mb-1 block text-left">
                  ค้นหาที่พัก
                </label>
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="ชื่อโรงแรม หรือสไตล์ที่พัก..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-950/80 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder:text-slate-500 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-sm"
                  />
                </div>
              </div>

              {/* 2. Destination Dropdown */}
              <div className="relative w-full md:w-64">
                <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider pl-1 mb-1 block text-left">
                  จุดหมายปลายทาง
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400 pointer-events-none" />
                  <select
                    value={selectedAttraction}
                    onChange={(e) => setSelectedAttraction(e.target.value)}
                    className="w-full bg-slate-950/80 border border-white/10 rounded-xl pl-10 pr-8 py-2.5 text-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-sm appearance-none cursor-pointer"
                  >
                    <option value="" className="bg-slate-900 text-slate-300">
                      ทุกจังหวัด (15 จุดหมาย)
                    </option>
                    {attractions.map((att) => (
                      <option key={att.id} value={att.id} className="bg-slate-900 text-white">
                        {att.name} ({att.province})
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
              </div>

              {/* 3. Price Filter */}
              <div className="relative w-full md:w-48">
                <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider pl-1 mb-1 block text-left">
                  งบประมาณ
                </label>
                <div className="relative">
                  <SlidersHorizontal className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <select
                    value={priceRange}
                    onChange={(e) => setPriceRange(e.target.value)}
                    className="w-full bg-slate-950/80 border border-white/10 rounded-xl pl-10 pr-8 py-2.5 text-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-sm appearance-none cursor-pointer"
                  >
                    <option value="all" className="bg-slate-900">ทุกช่วงราคา</option>
                    <option value="under-1500" className="bg-slate-900">น้อยกว่า ฿1,500</option>
                    <option value="1500-3500" className="bg-slate-900">฿1,500 - ฿3,500</option>
                    <option value="above-3500" className="bg-slate-900">มากกว่า ฿3,500</option>
                  </select>
                  <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
              </div>

              {/* 4. Action Button */}
              <div className="w-full md:w-auto self-end pt-5 md:pt-0">
                <button
                  type="button"
                  onClick={() => {}}
                  className="btn-primary w-full md:w-auto !py-3 !px-6 text-sm font-semibold shadow-lg shadow-emerald-500/25"
                >
                  <Search className="w-4 h-4" />
                  ค้นหาที่พัก
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Trust Stats Bar ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 glass rounded-2xl border border-white/8 shadow-lg text-center">
          <div className="space-y-1">
            <div className="flex items-center justify-center gap-1.5 text-emerald-400 font-bold text-xl">
              <MapPin className="w-5 h-5" /> 15+
            </div>
            <p className="text-slate-400 text-xs">จังหวัดยอดนิยมทั่วไทย</p>
          </div>
          <div className="space-y-1 border-l border-white/10">
            <div className="flex items-center justify-center gap-1.5 text-emerald-400 font-bold text-xl">
              <Building className="w-5 h-5" /> 45+
            </div>
            <p className="text-slate-400 text-xs">ที่พักผ่านการตรวจสอบคุณภาพ</p>
          </div>
          <div className="space-y-1 border-l border-white/10">
            <div className="flex items-center justify-center gap-1.5 text-amber-400 font-bold text-xl">
              <Star className="w-5 h-5 fill-amber-400" /> 4.9/5
            </div>
            <p className="text-slate-400 text-xs">ความพึงพอใจจากผู้เข้าพัก</p>
          </div>
          <div className="space-y-1 border-l border-white/10">
            <div className="flex items-center justify-center gap-1.5 text-emerald-400 font-bold text-xl">
              <ShieldCheck className="w-5 h-5" /> 100%
            </div>
            <p className="text-slate-400 text-xs">ยืนยันห้องพักทันที ปลอดภัย</p>
          </div>
        </div>
      </section>

      {/* ── Main Content & Accommodation Grid ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Category Filter Chips */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-emerald-400" />
              หมวดหมู่สไตล์การเดินทาง
            </span>
            {(selectedCategory !== "all" || selectedAttraction || searchQuery || priceRange !== "all") && (
              <button
                onClick={() => {
                  setSelectedCategory("all");
                  setSelectedAttraction("");
                  setSearchQuery("");
                  setPriceRange("all");
                }}
                className="text-xs text-emerald-400 hover:underline"
              >
                ล้างตัวกรองทั้งหมด
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {categoryFilters.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-medium transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  selectedCategory === cat.id
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm"
                    : "glass text-slate-400 hover:text-white hover:bg-white/5 border-white/10"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Section Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
              <Building className="w-6 h-6 text-emerald-400" />
              รายการที่พักแนะนำ
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">
              แสดง {filteredAccommodations.length} จากทั้งหมด {accommodations.length} ที่พักใกล้เคียง
            </p>
          </div>
        </div>

        {/* Grid Display */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : filteredAccommodations.length === 0 ? (
          <div className="glass rounded-2xl p-12 text-center space-y-4 max-w-md mx-auto my-12 border border-white/10">
            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto text-slate-400">
              <Compass className="w-8 h-8 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold text-white">ไม่พบที่พักที่ค้นหา</h3>
            <p className="text-slate-400 text-sm">
              ลองปรับเปลี่ยนตัวกรอง หรือเลือกจังหวัดอื่นที่ต้องการ
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedAttraction("");
                setSelectedCategory("all");
                setPriceRange("all");
              }}
              className="btn-secondary text-xs font-semibold"
            >
              ล้างการค้นหาทั้งหมด
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAccommodations.map((acc) => {
              const minPrice = acc.rooms && acc.rooms.length > 0
                ? Math.min(...acc.rooms.map((r) => Number(r.pricePerNight)))
                : null;

              const facilitiesList = acc.facilities
                ? Object.entries(acc.facilities)
                    .filter(([, v]) => Boolean(v))
                    .map(([k]) => facilityIconMap[k])
                    .filter(Boolean)
                    .slice(0, 4)
                : [];

              return (
                <Link
                  key={acc.id}
                  href={`/accommodations/${acc.id}`}
                  className="group card glass border border-white/10 hover:border-emerald-500/40 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-emerald-500/10 flex flex-col justify-between"
                >
                  {/* Image Header with Badge Overlay */}
                  <div className="relative h-52 w-full overflow-hidden bg-slate-900">
                    {acc.imageUrl ? (
                      <img
                        src={acc.imageUrl}
                        alt={acc.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800";
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-900 text-slate-600">
                        <Building className="w-12 h-12" />
                      </div>
                    )}

                    {/* Gradient Overlay for Text Readability */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/30" />

                    {/* Top Badges */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                      {acc.attraction ? (
                        <span className="px-3 py-1 rounded-full bg-slate-950/85 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-emerald-300 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-emerald-400" />
                          {acc.attraction.name}
                        </span>
                      ) : <div />}

                      <span className="px-2.5 py-1 rounded-full bg-amber-500/90 text-slate-950 text-xs font-bold flex items-center gap-1 shadow-md">
                        <Star className="w-3 h-3 fill-slate-950 text-slate-950" /> 4.9
                      </span>
                    </div>
                  </div>

                  {/* Body Details */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors line-clamp-1">
                        {acc.name}
                      </h3>
                      {acc.address && (
                        <p className="text-slate-400 text-xs line-clamp-1 flex items-center gap-1 font-light">
                          <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          {acc.address}
                        </p>
                      )}
                      {acc.description && (
                        <p className="text-slate-400 text-xs line-clamp-2 pt-1 font-light leading-relaxed">
                          {acc.description}
                        </p>
                      )}
                    </div>

                    {/* Facilities Icons */}
                    {facilitiesList.length > 0 && (
                      <div className="flex items-center gap-2 pt-1">
                        {facilitiesList.map((f, idx) => {
                          const IconComp = f.icon;
                          return (
                            <span
                              key={idx}
                              title={f.label}
                              className="w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 text-xs"
                            >
                              <IconComp className="w-3.5 h-3.5 text-emerald-400" />
                            </span>
                          );
                        })}
                      </div>
                    )}

                    {/* Price Footer */}
                    <div className="pt-3 border-t border-white/8 flex items-center justify-between">
                      <div>
                        <span className="text-[11px] text-slate-400 block font-light">ราคาเริ่มต้น</span>
                        <span className="text-xl font-extrabold text-emerald-400">
                          {minPrice !== null ? formatCurrency(minPrice) : "สอบถาม"}
                        </span>
                        <span className="text-[11px] text-slate-400 font-light"> /คืน</span>
                      </div>

                      <span className="btn-primary !py-2 !px-3.5 !text-xs font-semibold group-hover:bg-emerald-600">
                        เลือกห้องพัก
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
