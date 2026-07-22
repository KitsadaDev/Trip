import Navbar from "@/components/layout/Navbar";

export default function GuestLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      <footer className="border-t border-white/5 py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center text-slate-500 text-sm">
          <p>© 2026 TripStay · ระบบจองที่พักทั่วไทย</p>
        </div>
      </footer>
    </div>
  );
}
