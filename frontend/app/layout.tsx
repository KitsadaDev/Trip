import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/contexts/AuthContext";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: { default: "TripStay — จองที่พักทั่วไทย", template: "%s | TripStay" },
  description: "ค้นหาและจองที่พักคุณภาพทั่วประเทศไทย ราคาดี จองง่าย ปลอดภัย",
  keywords: ["จองที่พัก", "โรงแรม", "รีสอร์ท", "ท่องเที่ยว", "ประเทศไทย"],
  openGraph: {
    title: "TripStay — จองที่พักทั่วไทย",
    description: "ค้นหาและจองที่พักคุณภาพทั่วประเทศไทย",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" className={inter.variable}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "#1e1e35",
                color: "#e2e8f0",
                border: "1px solid #32324f",
                borderRadius: "0.75rem",
              },
              success: { iconTheme: { primary: "#34d399", secondary: "#1e1e35" } },
              error: { iconTheme: { primary: "#f87171", secondary: "#1e1e35" } },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
