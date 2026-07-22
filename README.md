# TripStay — ระบบจองที่พัก

ระบบจองที่พักคุณภาพทั่วประเทศไทย สร้างด้วย Next.js + Bun + Hono + Prisma

---

## 🏗️ โครงสร้างโปรเจกต์

```
TripStay/
├── backend/          ← Bun.js + Hono API Server
│   ├── src/
│   │   ├── lib/prisma.ts
│   │   ├── middleware/auth.ts
│   │   └── routes/
│   │       ├── auth.ts
│   │       ├── attractions.ts
│   │       ├── accommodations.ts
│   │       ├── rooms.ts
│   │       ├── bookings.ts
│   │       └── dashboard.ts
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   └── index.ts
└── frontend/         ← Next.js 16 + TypeScript + Tailwind CSS
    ├── app/
    │   ├── (guest)/  ← Guest pages
    │   ├── admin/    ← Admin pages
    │   ├── login/
    │   └── register/
    ├── components/
    ├── contexts/
    └── lib/
```

---

## 🚀 วิธีเริ่มต้น

### 1. ตั้งค่า Database

แก้ไข `DATABASE_URL` ใน `backend/.env` ให้ตรงกับ Supabase ของคุณ:

```
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"
```

### 2. รัน Database Migration

```bash
cd backend
bun run db:push    # Push schema to database
bun run db:seed    # Seed demo data
```

### 3. รัน Backend

```bash
cd backend
bun run dev
# → http://localhost:3001
```

### 4. รัน Frontend

```bash
cd frontend
npm run dev
# → http://localhost:3000
```

---

## 👤 บัญชีสาธิต (หลัง seed)

| บทบาท | อีเมล | รหัสผ่าน |
|-------|-------|----------|
| Admin | admin@tripstay.com | admin123 |
| Guest | guest@tripstay.com | guest123 |

---

## 📡 API Endpoints

| Method | Path | Auth | คำอธิบาย |
|--------|------|------|---------|
| POST | /api/auth/register | — | สมัครสมาชิก |
| POST | /api/auth/login | — | เข้าสู่ระบบ |
| GET | /api/attractions | — | รายการสถานที่ท่องเที่ยว |
| GET | /api/accommodations | — | ค้นหาที่พัก |
| GET | /api/accommodations/:id | — | รายละเอียดที่พัก |
| GET | /api/rooms/available | — | ห้องว่างตามวัน |
| POST | /api/bookings | Guest | สร้างการจอง |
| GET | /api/bookings/me | Guest | ประวัติการจอง |
| PUT | /api/bookings/:id/cancel | Guest/Admin | ยกเลิกการจอง |
| GET | /api/bookings | Admin | การจองทั้งหมด |
| GET | /api/dashboard/stats | Admin | สถิติ Dashboard |
| POST | /api/accommodations | Admin | เพิ่มที่พัก |
| POST | /api/rooms | Admin | เพิ่มห้องพัก |

---

## 🔐 Security

- Password: bcrypt (cost factor 12)
- JWT: HS256, หมดอายุใน 7 วัน
- ไม่เก็บข้อมูลบัตรเครดิต — เก็บเฉพาะ `transactionRef`
- Route protection: middleware ตรวจ JWT ทุก request ที่ต้อง login
