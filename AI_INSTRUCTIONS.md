# AI Coding Instructions — ระบบจองที่พัก (Accommodation Booking System)

> ไฟล์นี้ใช้สำหรับวางไว้ใน root ของโปรเจกต์ เพื่อให้ AI assistant ใน IDE (เช่น Cursor, Windsurf, Copilot, Claude Code)
> เข้าใจบริบทของโปรเจกต์และปฏิบัติตามมาตรฐานที่กำหนดไว้ทุกครั้งที่ช่วยเขียนโค้ด

---

## 1. ภาพรวมโปรเจกต์

ระบบจองที่พัก (คล้าย Booking.com/Agoda ขนาดเล็ก) แบ่งผู้ใช้เป็น 2 ฝั่ง:

- **Guest**: ค้นหาที่พัก ดูรายละเอียด จอง และชำระเงิน ดูประวัติการจอง
- **Admin/Owner**: จัดการที่พัก/ห้องพัก จัดการการจอง ดูแดชบอร์ดสรุปรายได้

---

## 2. Tech Stack (ต้องใช้ตามนี้เท่านั้น ห้ามเปลี่ยนโดยไม่ถาม)

| ส่วน | เทคโนโลยี |
|---|---|
| Frontend | Next.js + Vite, TypeScript, Tailwind CSS |
| Backend | Bun.js (runtime + server), JWT สำหรับ Auth Middleware |
| Database | Supabase (PostgreSQL) |
| ORM | Prisma |

### กติกาการเขียนโค้ด
- ทุกไฟล์ frontend เป็น **TypeScript (.ts/.tsx)** ห้ามใช้ .js/.jsx
- ใช้ Tailwind CSS เท่านั้นสำหรับ styling ห้ามเขียน inline style หรือ CSS module แยก เว้นแต่จำเป็นจริง ๆ
- Backend รันบน Bun runtime — ใช้ `Bun.serve` หรือ framework ที่รองรับ Bun (เช่น Hono/Elysia) ตามที่ตกลงในโปรเจกต์
- การตรวจสอบสิทธิ์ (Auth) ต้องทำผ่าน **JWT middleware** — ตรวจสอบ token ทุก request ที่ต้อง login และแยกสิทธิ์ตาม `role` (guest/admin)
- การเข้าถึงฐานข้อมูลต้องผ่าน **Prisma Client เท่านั้น** ห้ามเขียน raw SQL ตรง ๆ ยกเว้นกรณีจำเป็นและต้อง comment อธิบายเหตุผล
- ห้ามเก็บข้อมูลบัตรเครดิต/ข้อมูลชำระเงินจริงในฐานข้อมูล เก็บเฉพาะ `transaction_ref` ที่ได้จาก Payment Gateway เท่านั้น
- Password ต้องเก็บเป็น **hash** เสมอ (เช่น bcrypt/argon2) ห้าม plain text

---

## 3. Database Schema (Prisma) — อ้างอิงหลัก

ให้ AI ยึด schema นี้เป็นมาตรฐานเมื่อสร้าง/แก้ไข Prisma model, migration, หรือ API ที่เกี่ยวข้อง:

```prisma
model User {
  id            String   @id @default(uuid())
  name          String
  email         String   @unique
  passwordHash  String
  phone         String?
  role          String   @default("guest") // guest | admin
  bookings      Booking[]
  createdAt     DateTime @default(now())
}

model Attraction {
  id            String   @id @default(uuid())
  name          String
  province      String
  description   String?
  accommodations Accommodation[]
}

model Accommodation {
  id            String   @id @default(uuid())
  attractionId  String
  attraction    Attraction @relation(fields: [attractionId], references: [id])
  name          String
  address       String?
  facilities    Json?
  rooms         Room[]
}

model Room {
  id              String   @id @default(uuid())
  accommodationId String
  accommodation   Accommodation @relation(fields: [accommodationId], references: [id])
  roomType        String
  pricePerNight   Decimal
  capacity        Int
  status          String   @default("available") // available | maintenance
  bookings        Booking[]
}

model Booking {
  id             String   @id @default(uuid())
  userId         String
  user           User     @relation(fields: [userId], references: [id])
  roomId         String
  room           Room     @relation(fields: [roomId], references: [id])
  checkIn        DateTime
  checkOut       DateTime
  totalAmount    Decimal
  paymentStatus  String   @default("pending") // pending | completed | cancelled
  transactionRef String?
  createdAt      DateTime @default(now())
}
```

**หมายเหตุ:** ชื่อ field ในเอกสารต้นฉบับใช้ snake_case (เช่น `password_hash`) แต่ในโค้ด TypeScript/Prisma ให้ใช้ camelCase ตามธรรมเนียม แล้ว map กลับด้วย `@map()` หากต้องการให้ตรงกับชื่อคอลัมน์ใน DB จริง

---

## 4. Core Features ที่ต้องรองรับ

### ฝั่ง Guest
1. ค้นหา/กรองที่พัก: ตามชื่อสถานที่ท่องเที่ยว, ช่วงวันที่, จำนวนผู้เข้าพัก
2. หน้ารายละเอียดที่พัก: รูปภาพ, สิ่งอำนวยความสะดวก, ราคา, รีวิว
3. ระบบจอง + ชำระเงิน: สรุปยอด → เชื่อม Payment Gateway → เก็บ `transactionRef`
4. หน้าประวัติการจอง + สถานะการชำระเงิน

### ฝั่ง Admin/Owner
1. แดชบอร์ด: รายได้ + จำนวนการจอง (รายวัน/รายเดือน)
2. จัดการที่พัก/ห้องพัก: CRUD, ปรับราคา, อัปเดตสถานะห้องว่าง
3. จัดการการจอง: อนุมัติ/ยกเลิก/ตรวจสอบหลักฐานการชำระเงิน

---

## 5. แนวทางเมื่อ AI ถูกขอให้เขียนโค้ด

- ก่อนเขียนฟีเจอร์ใหม่ ให้ตรวจสอบว่ามี model/route/component ที่เกี่ยวข้องอยู่แล้วหรือไม่ อย่าสร้างซ้ำ
- ทุก API endpoint ที่แก้ไขข้อมูล (POST/PUT/DELETE) ต้องตรวจสอบ JWT + role ก่อนเสมอ
- เขียน type/interface ของ request-response ให้ครบใน TypeScript
- แยกโฟลเดอร์ตามหน้าที่ชัดเจน เช่น `app/(guest)`, `app/(admin)`, `lib/prisma.ts`, `middleware/auth.ts`
- เมื่อสร้าง component ใหม่ ให้ใช้ Tailwind utility class และออกแบบ mobile-first
- หากไม่แน่ใจเรื่อง business logic (เช่น เงื่อนไขการยกเลิกการจอง, ค่าปรับ) ให้ถามผู้ใช้ก่อนสมมติเอง
