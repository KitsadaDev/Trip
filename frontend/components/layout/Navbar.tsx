"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Map, LogOut, User, LayoutDashboard, Menu, X, Compass } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import toast from "react-hot-toast";

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success("ออกจากระบบแล้ว");
    router.push("/");
  };

  const navLinks = isAdmin
    ? [
        { href: "/admin/dashboard", label: "แดชบอร์ด", icon: LayoutDashboard },
        { href: "/admin/accommodations", label: "ที่พัก", icon: Map },
        { href: "/admin/bookings", label: "การจอง", icon: Compass },
      ]
    : [
        { href: "/", label: "ค้นหาที่พัก", icon: Compass },
        { href: "/bookings/history", label: "การจองของฉัน", icon: Map },
      ];

  const isActive = (href: string) => pathname === href;

  return (
    <nav className="glass sticky top-0 z-50 border-b border-white/10 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href={isAdmin ? "/admin/dashboard" : "/"} className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <Compass className="w-5 h-5 text-slate-950 font-bold" />
            </div>
            <span className="font-extrabold text-xl text-white tracking-tight">
              Trip<span className="text-emerald-400 font-light">Stay</span>
            </span>
            {isAdmin && (
              <span className="hidden sm:inline text-[11px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold ml-1">
                Admin
              </span>
            )}
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1.5">
            {navLinks.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  isActive(href)
                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 shadow-sm"
                    : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/8">
                  <div className="w-6 h-6 rounded-full bg-brand-600 flex items-center justify-center">
                    <User className="w-3.5 h-3.5 text-white" />
                  </div>
                  <span className="text-sm text-slate-300 font-medium max-w-28 truncate">{user.name}</span>
                </div>
                <button
                  id="btn-logout"
                  onClick={handleLogout}
                  className="btn-secondary !py-2 !px-3 !text-sm"
                  title="ออกจากระบบ"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">ออกจากระบบ</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="btn-secondary !py-2 !px-4 !text-sm">
                  เข้าสู่ระบบ
                </Link>
                <Link href="/register" className="btn-primary !py-2 !px-4 !text-sm">
                  สมัครสมาชิก
                </Link>
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              id="btn-mobile-menu"
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden pb-4 border-t border-white/5 mt-2 pt-3 flex flex-col gap-1">
            {navLinks.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive(href)
                    ? "bg-brand-500/20 text-brand-300"
                    : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
