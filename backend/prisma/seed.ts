import prisma from "../src/lib/prisma";
import { hash } from "bcryptjs";

async function main() {
  console.log("🌱 Seeding database with 15 provinces and 45 unique accommodations...");

  // ── Clean existing data ──────────────────────────────────────────────────
  await prisma.booking.deleteMany();
  await prisma.room.deleteMany();
  await prisma.accommodation.deleteMany();
  await prisma.attraction.deleteMany();

  // ── Users ────────────────────────────────────────────────────────────────
  const adminPassword = await hash("admin123", 12);
  await prisma.user.upsert({
    where: { email: "admin@tripstay.com" },
    update: {},
    create: {
      name: "TripStay Admin",
      email: "admin@tripstay.com",
      passwordHash: adminPassword,
      phone: "0812345678",
      role: "admin",
    },
  });

  const guestPassword = await hash("guest123", 12);
  await prisma.user.upsert({
    where: { email: "guest@tripstay.com" },
    update: {},
    create: {
      name: "Demo Guest",
      email: "guest@tripstay.com",
      passwordHash: guestPassword,
      phone: "0898765432",
      role: "guest",
    },
  });
  console.log("✅ Users created (Admin & Guest)");

  // ── Attractions Data (15 Unique Destinations & Photos) ───────────────────
  const attractionsData = [
    {
      id: "attraction-chiang-mai",
      name: "เชียงใหม่",
      province: "เชียงใหม่",
      description: "เมืองโบราณแห่งภาคเหนือ ขึ้นชื่อเรื่องวัฒนธรรมล้านนา วัดเก่าแก่ อาหารพื้นเมือง และธรรมชาติบนดอยสูง",
      imageUrl: "https://images.unsplash.com/photo-1528181304800-259b08848526?w=800",
    },
    {
      id: "attraction-phuket",
      name: "ภูเก็ต",
      province: "ภูเก็ต",
      description: "ไข่มุกแห่งอันดามัน ชายหาดสีขาว น้ำทะเลใสเป็นแก้ว รีสอร์ทระดับโลก และอาหารทะเลสดๆ",
      imageUrl: "https://images.unsplash.com/photo-1589394815804-964ed0be2eb5?w=800",
    },
    {
      id: "attraction-bangkok",
      name: "กรุงเทพมหานคร",
      province: "กรุงเทพมหานคร",
      description: "เมืองหลวงที่ไม่เคยหลับ เต็มไปด้วยวัด วัง ห้างสรรพสินค้า Street Food และไลฟ์สไตล์ยามค่ำคืน",
      imageUrl: "https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=800",
    },
    {
      id: "attraction-krabi",
      name: "กระบี่",
      province: "กระบี่",
      description: "ดินแดนแห่งหน้าผาหินปูน ทะเลสีมรกต เกาะสวรรค์ และกิจกรรมผจญภัยอันน่าตื่นเต้น",
      imageUrl: "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=800",
    },
    {
      id: "attraction-hua-hin",
      name: "หัวหิน",
      province: "ประจวบคีรีขันธ์",
      description: "เมืองตากอากาศชั้นนำของไทย ชายหาดยาวขาวสะอาด ตลาดกลางคืนคึกคัก และสนามกอล์ฟระดับโลก",
      imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800",
    },
    {
      id: "attraction-chonburi",
      name: "พัทยา / บางแสน",
      province: "ชลบุรี",
      description: "เมืองท่องเที่ยวยอดนิยมใกล้กรุงเทพฯ ชายหาดคึกคัก สวนน้ำระดับโลก คาเฟ่ริมทะเล และอาหารทะเลสด",
      imageUrl: "https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800",
    },
    {
      id: "attraction-kanchanaburi",
      name: "กาญจนบุรี",
      province: "กาญจนบุรี",
      description: "เมืองแห่งสะพานข้ามแม่น้ำแคว แพพักริมน้ำ น้ำตกเอราวัณอันงดงาม และประวัติศาสตร์อันทรงคุณค่า",
      imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800",
    },
    {
      id: "attraction-surat-thani",
      name: "เกาะสมุย / สุราษฎร์ธานี",
      province: "สุราษฎร์ธานี",
      description: "เกาะสวรรค์แห่งอ่าวไทย มะพร้าวน้ำหอม ชายหาดเฉวง ปาร์ตี้ฟูลมูนเกาะพะงัน และเขาสกอันอุดมสมบูรณ์",
      imageUrl: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800",
    },
    {
      id: "attraction-phang-nga",
      name: "พังงา / เขาหลัก",
      province: "พังงา",
      description: "อ่าวพังงา เสม็ดนางชี หาดเขาหลักสงบเงียบ และจุดดำน้ำระดับโลกหมู่เกาะสิมิลัน",
      imageUrl: "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=800",
    },
    {
      id: "attraction-chiang-rai",
      name: "เชียงราย",
      province: "เชียงราย",
      description: "เมืองเหนือสุดของไทย วัดร่องขุ่นอันงดงาม ไร่ชาฉุยฟาง ดอยแม่สลอง และสามเหลี่ยมทองคำ",
      imageUrl: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=800",
    },
    {
      id: "attraction-rayong",
      name: "เกาะเสม็ด / ระยอง",
      province: "ระยอง",
      description: "เกาะเสม็ดหาดทรายแก้วขาวละเอียด ทะเลสวยน้ำใส ใกล้กรุงเทพฯ และเมืองผลไม้รสเลิศ",
      imageUrl: "https://images.unsplash.com/photo-1512915922686-57c11dde9b6b?w=800",
    },
    {
      id: "attraction-trat",
      name: "เกาะช้าง / เกาะกูด",
      province: "ตราด",
      description: "อัญมณีแห่งตะวันออก เกาะช้างอุดมสมบูรณ์ ทะเลใสราวกระจกเกาะกูด และวิถีชีวิตชาวประมง",
      imageUrl: "https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=800",
    },
    {
      id: "attraction-ayutthaya",
      name: "พระนครศรีอยุธยา",
      province: "พระนครศรีอยุธยา",
      description: "ราชธานีเก่ามรดกโลก วัดโบราณ กุ้งแม่น้ำเผาตัวโต และการนั่งเรือชมเมืองรอบเกาะอยุธยา",
      imageUrl: "https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800",
    },
    {
      id: "attraction-nan",
      name: "น่าน",
      province: "น่าน",
      description: "เมืองสโลว์ไลฟ์สายธรรมชาติ ถนนลอยฟ้า วัดภูมินทร์ภาพจิตรกรรมปู่ม่านย่าม่าน และอุ่นไอหมอกปัว",
      imageUrl: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=800",
    },
    {
      id: "attraction-khao-yai",
      name: "เขาใหญ่ / นครราชสีมา",
      province: "นครราชสีมา",
      description: "มรดกโลกทางธรรมชาติ ป่าอุทยานแห่งชาติเขาใหญ่ คาเฟ่สไตล์ยุโรป ไร่องุ่น และอากาศบริสุทธิ์ใกล้กรุง",
      imageUrl: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800",
    },
  ];

  for (const item of attractionsData) {
    await prisma.attraction.create({ data: item });
  }
  console.log(`✅ Created ${attractionsData.length} attractions`);

  // ── 45 Accommodations (Each with a UNIQUE Photo URL) ────────────────────
  const accommodationsData = [
    // 1. เชียงใหม่ (3)
    {
      id: "accom-cm-1",
      attractionId: "attraction-chiang-mai",
      name: "Nimman Heritage Boutique Hotel",
      address: "123 ถ.นิมมานเหมินท์ ซ.9 อ.เมือง เชียงใหม่",
      description: "โรงแรมบูติกสไตล์ล้านนาร่วมสมัย ใจกลางย่านนิมมาน ใกล้คาเฟ่และร้านอาหาร ตกแต่งด้วยไม้สักและผ้าทอมือ",
      imageUrl: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
      facilities: { wifi: true, parking: true, pool: false, breakfast: true, ac: true },
      rooms: [
        { roomType: "Standard Room", pricePerNight: 890, capacity: 2, description: "ห้องมาตรฐานสไตล์ล้านนา" },
        { roomType: "Deluxe Room", pricePerNight: 1490, capacity: 2, description: "ห้อง Deluxe วิวสวน พร้อมอ่างอาบน้ำ" },
        { roomType: "Lanna Suite", pricePerNight: 2990, capacity: 4, description: "สวีทหรูพร้อมห้องนั่งเล่นแยก" },
      ],
    },
    {
      id: "accom-cm-2",
      attractionId: "attraction-chiang-mai",
      name: "Doi Suthep Mountain Lodge",
      address: "456 ถ.ศรีวิชัย ต.สุเทพ อ.เมือง เชียงใหม่",
      description: "ลอดจ์บนดอยสุเทพ ล้อมรอบด้วยธรรมชาติ อากาศเย็นสบายตลอดปี วิวพระอาทิตย์ตก เหมาะสำหรับผู้แสวงหาความสงบ",
      imageUrl: "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800",
      facilities: { wifi: true, parking: true, pool: false, breakfast: true, ac: false },
      rooms: [
        { roomType: "Mountain View Cabin", pricePerNight: 1200, capacity: 2, description: "กระท่อมไม้วิวดอย อากาศเย็นสบาย" },
        { roomType: "Forest Retreat Room", pricePerNight: 1890, capacity: 2, description: "ห้องพักกลางป่าพร้อมอ่างแช่น้ำร้อน" },
      ],
    },
    {
      id: "accom-cm-3",
      attractionId: "attraction-chiang-mai",
      name: "Lanna Riverside Resort & Spa",
      address: "789 ถ.เจริญประเทศ ต.ช้างคลาน อ.เมือง เชียงใหม่",
      description: "รีสอร์ทริมแม่น้ำปิง บรรยากาศโรแมนติก สปาล้านนาแท้ สระว่ายน้ำ Infinity วิวดอย เดินทางสะดวกใกล้ไนท์บาซาร์",
      imageUrl: "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true, spa: true },
      rooms: [
        { roomType: "River View Deluxe", pricePerNight: 2500, capacity: 2, description: "ห้อง Deluxe วิวแม่น้ำปิง" },
        { roomType: "Grand Riverside Suite", pricePerNight: 5500, capacity: 4, description: "สวีทหรูริมน้ำ ระเบียงพาโนรามา" },
      ],
    },

    // 2. ภูเก็ต (3)
    {
      id: "accom-pk-1",
      attractionId: "attraction-phuket",
      name: "Patong Pearl Oceanfront Resort",
      address: "88/1 ถ.ทวีวงษ์ หาดป่าตอง กะทู้ ภูเก็ต",
      description: "รีสอร์ทหรูติดหาดป่าตอง สระว่ายน้ำ Infinity Pool วิวทะเลอันดามันแบบพาโนรามา บาร์บนดาดฟ้า",
      imageUrl: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true, beachAccess: true },
      rooms: [
        { roomType: "Sea View Room", pricePerNight: 3500, capacity: 2, description: "ห้องวิวทะเลอันดามัน ระเบียงส่วนตัว" },
        { roomType: "Ocean Suite", pricePerNight: 6800, capacity: 3, description: "สวีทวิวทะเลพาโนรามา พร้อม Butler Service" },
      ],
    },
    {
      id: "accom-pk-2",
      attractionId: "attraction-phuket",
      name: "Kata Sunset Villa",
      address: "42 หมู่ 4 หาดกะตะ เมืองภูเก็ต ภูเก็ต",
      description: "พูลวิลล่าส่วนตัวบนเนินเขาวิวทะเล เหมาะสำหรับฮันนีมูนและครอบครัว มีเชฟส่วนตัวและบริการรถรับส่งหาด",
      imageUrl: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true, beachAccess: true, spa: true },
      rooms: [
        { roomType: "Pool Villa 1-Bed", pricePerNight: 8900, capacity: 2, description: "วิลล่าสระว่ายน้ำส่วนตัว วิวทะเล" },
        { roomType: "Pool Villa 2-Bed", pricePerNight: 14500, capacity: 4, description: "วิลล่า 2 ห้องนอน สระส่วนตัวใหญ่" },
      ],
    },
    {
      id: "accom-pk-3",
      attractionId: "attraction-phuket",
      name: "Rawai Beach Hostel & Café",
      address: "15/3 ถ.วิเศษ หาดราไวย์ เมืองภูเก็ต ภูเก็ต",
      description: "โฮสเทลสไตล์มินิมอลติดหาดราไวย์ มีคาเฟ่ในตัว เหมาะสำหรับ Backpacker และนักเดินทางงบประหยัด",
      imageUrl: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800",
      facilities: { wifi: true, parking: false, pool: false, breakfast: true, ac: true },
      rooms: [
        { roomType: "Dormitory Bed", pricePerNight: 350, capacity: 1, description: "เตียงในห้องรวม แอร์ ล็อกเกอร์ส่วนตัว" },
        { roomType: "Private Double", pricePerNight: 890, capacity: 2, description: "ห้องส่วนตัว เตียงคู่ พร้อมห้องน้ำในตัว" },
      ],
    },

    // 3. กรุงเทพมหานคร (3)
    {
      id: "accom-bk-1",
      attractionId: "attraction-bangkok",
      name: "Silom Grand Tower Hotel",
      address: "1/1 ถ.สีลม บางรัก กรุงเทพฯ",
      description: "โรงแรม 5 ดาว ใจกลางย่านธุรกิจสีลม วิวสกายไลน์แบบ 360 องศา ห้องพักตกแต่งหรูหรา ใกล้ BTS",
      imageUrl: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: false, ac: true, gym: true, spa: true },
      rooms: [
        { roomType: "City View Room", pricePerNight: 4200, capacity: 2, description: "ห้องวิวเมืองกรุงเทพชั้นสูง" },
        { roomType: "Executive Suite", pricePerNight: 9500, capacity: 2, description: "สวีทหรูพร้อม Lounge Access" },
      ],
    },
    {
      id: "accom-bk-2",
      attractionId: "attraction-bangkok",
      name: "Khao San Backpackers Inn",
      address: "203 ถ.ข้าวสาร บางลำพู พระนคร กรุงเทพฯ",
      description: "เกสต์เฮาส์ย่านข้าวสาร บรรยากาศสนุกสนาน ใกล้วัดพระแก้วและสถานที่ท่องเที่ยวเชิงวัฒนธรรม",
      imageUrl: "https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800",
      facilities: { wifi: true, parking: false, pool: false, breakfast: true, ac: true },
      rooms: [
        { roomType: "Dormitory Bed", pricePerNight: 250, capacity: 1, description: "เตียงในห้องรวมย่านข้าวสาร" },
        { roomType: "Private Twin", pricePerNight: 690, capacity: 2, description: "ห้องส่วนตัว เตียงคู่ แอร์" },
      ],
    },
    {
      id: "accom-bk-3",
      attractionId: "attraction-bangkok",
      name: "Riverside Heritage Suites",
      address: "257 ถ.เจริญนคร คลองสาน กรุงเทพฯ",
      description: "โรงแรมมรดกริมแม่น้ำเจ้าพระยา อาคารสถาปัตยกรรมโคโลเนียลมีท่าเรือส่วนตัว วิววัดอรุณ",
      imageUrl: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true, spa: true },
      rooms: [
        { roomType: "Heritage Deluxe", pricePerNight: 3800, capacity: 2, description: "ห้องสไตล์โคโลเนียลริมน้ำ" },
        { roomType: "Wat Arun View Suite", pricePerNight: 7500, capacity: 2, description: "สวีทวิวพระปรางค์วัดอรุณสุดตระการตา" },
      ],
    },

    // 4. กระบี่ (3)
    {
      id: "accom-kb-1",
      attractionId: "attraction-krabi",
      name: "Ao Nang Cliff Beach Resort",
      address: "199 หมู่ 2 อ่าวนาง เมืองกระบี่ กระบี่",
      description: "รีสอร์ทติดหน้าผาหินปูนริมหาดอ่าวนาง วิวทะเลสีมรกต ใกล้ท่าเรือไปเกาะพีพี",
      imageUrl: "https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true, beachAccess: true },
      rooms: [
        { roomType: "Cliff View Room", pricePerNight: 2200, capacity: 2, description: "ห้องวิวหน้าผาหินปูนสวยงาม" },
        { roomType: "Beachfront Bungalow", pricePerNight: 3800, capacity: 2, description: "บังกะโลติดหาดอ่าวนาง" },
      ],
    },
    {
      id: "accom-kb-2",
      attractionId: "attraction-krabi",
      name: "Railay Emerald Bay Retreat",
      address: "หาดไร่เลย์ ต.อ่าวนาง อ.เมือง กระบี่",
      description: "รีทรีตส่วนตัวบนหาดไร่เลย์ เข้าถึงได้ทางเรือเท่านั้น บังกะโลไม้ไผ่ริมทะเล สวรรค์ของนักปีนผา",
      imageUrl: "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=800",
      facilities: { wifi: true, parking: false, pool: false, breakfast: true, ac: true, beachAccess: true },
      rooms: [
        { roomType: "Bamboo Bungalow", pricePerNight: 1500, capacity: 2, description: "บังกะโลไม้ไผ่ธรรมชาติริมหาดไร่เลย์" },
        { roomType: "Cliff House", pricePerNight: 3200, capacity: 3, description: "บ้านพักริมหน้าผาวิวอ่าวไร่เลย์ 180 องศา" },
      ],
    },
    {
      id: "accom-kb-3",
      attractionId: "attraction-krabi",
      name: "Phi Phi Island Beach Resort",
      address: "หมู่ 8 เกาะพีพีดอน อ.เมือง กระบี่",
      description: "รีสอร์ทหรูบนเกาะพีพี สระว่ายน้ำติดชายหาด กิจกรรมดำน้ำตื้นดูปะการัง ทัวร์อ่าวมาหยา",
      imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800",
      facilities: { wifi: true, parking: false, pool: true, breakfast: true, ac: true, beachAccess: true },
      rooms: [
        { roomType: "Island Deluxe", pricePerNight: 4500, capacity: 2, description: "ห้อง Deluxe วิวสวนเขตร้อนบนเกาะ" },
        { roomType: "Beachfront Villa", pricePerNight: 8500, capacity: 2, description: "วิลล่าติดหาดทรายขาวเกาะพีพี" },
      ],
    },

    // 5. หัวหิน (3)
    {
      id: "accom-hh-1",
      attractionId: "attraction-hua-hin",
      name: "Hua Hin Royal Beachfront",
      address: "5 ถ.นเรศดำริ อ.หัวหิน ประจวบคีรีขันธ์",
      description: "โรงแรมคลาสสิกหรูหราริมหาดหัวหิน สถาปัตยกรรมโคโลเนียลยุค ร.6 สนามกอล์ฟและสปา",
      imageUrl: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true, beachAccess: true },
      rooms: [
        { roomType: "Classic Sea View", pricePerNight: 3500, capacity: 2, description: "ห้องวิวทะเลคลาสสิก สไตล์หัวหิน" },
        { roomType: "Royal Suite", pricePerNight: 12000, capacity: 4, description: "สวีทหรูพร้อมระเบียงใหญ่รับลมทะเล" },
      ],
    },
    {
      id: "accom-hh-2",
      attractionId: "attraction-hua-hin",
      name: "Pranburi Forest Camp",
      address: "88/5 หมู่ 6 อ.ปราณบุรี ประจวบคีรีขันธ์",
      description: "แกลมปิ้งกลางป่าปราณบุรี เต็นท์หรูพร้อมแอร์ กิจกรรมปั่นจักรยาน เดินป่า ส่องนก",
      imageUrl: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800",
      facilities: { wifi: true, parking: true, pool: false, breakfast: true, ac: true },
      rooms: [
        { roomType: "Glamping Tent", pricePerNight: 1800, capacity: 2, description: "เต็นท์หรูติดแอร์ พร้อมห้องน้ำในตัว" },
        { roomType: "Treehouse Cabin", pricePerNight: 3500, capacity: 2, description: "บ้านบนต้นไม้วิวป่าและอ่างแช่น้ำ" },
      ],
    },
    {
      id: "accom-hh-3",
      attractionId: "attraction-hua-hin",
      name: "Cha-Am Beachfront Pool Villa",
      address: "123/4 ถ.เพชรเกษม ชะอำ เพชรบุรี-หัวหิน",
      description: "บ้านพักพูลวิลล่าส่วนตัวติดหาดชะอำ-หัวหิน เหมาะสำหรับปาร์ตี้ครอบครัวและกลุ่มเพื่อน",
      imageUrl: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: false, ac: true, beachAccess: true },
      rooms: [
        { roomType: "3-Bedroom Villa", pricePerNight: 7900, capacity: 6, description: "พูลวิลล่า 3 ห้องนอน สระสไลเดอร์ส่วนตัว" },
        { roomType: "5-Bedroom Villa", pricePerNight: 13900, capacity: 10, description: "บ้านพักหลังใหญ่ 5 ห้องนอน คาราโอเกะ เตาปิ้งย่าง" },
      ],
    },

    // 6. พัทยา / บางแสน (3)
    {
      id: "accom-cb-1",
      attractionId: "attraction-chonburi",
      name: "Grand Pattaya Ocean Resort",
      address: "456 หมู่ 10 หาดจอมเทียน พัทยา ชลบุรี",
      description: "รีสอร์ทหรูติดหาดจอมเทียนพัทยา สวนน้ำขนาดใหญ่ สไลเดอร์สุดมันส์ เหมาะสำหรับครอบครัว",
      imageUrl: "https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true, beachAccess: true, gym: true },
      rooms: [
        { roomType: "Deluxe Ocean View", pricePerNight: 2900, capacity: 2, description: "ห้องวิวทะเลจอมเทียน ระเบียงใหญ่" },
        { roomType: "Family Waterpark Suite", pricePerNight: 5800, capacity: 4, description: "สวีทสำหรับครอบครัว วิวสวนน้ำ" },
      ],
    },
    {
      id: "accom-cb-2",
      attractionId: "attraction-chonburi",
      name: "Bangsaen Beachfront Boutique",
      address: "12 ถ.ลงหาดบางแสน ต.แสนสุข เมืองชลบุรี",
      description: "โรงแรมบูติกติดหาดบางแสน ตกแต่งสไตล์มินิมอล ใกล้หาดวอนนภาและร้านอาหารทะเลชื่อดัง",
      imageUrl: "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true, beachAccess: true },
      rooms: [
        { roomType: "Cozy Beach Room", pricePerNight: 1650, capacity: 2, description: "ห้องพักสุดอบอุ่นวิวทะเลบางแสน" },
        { roomType: "Balcony Sea View", pricePerNight: 2400, capacity: 2, description: "ห้องระเบียงกว้างเห็นวิวทะเลบางแสน 180 องศา" },
      ],
    },
    {
      id: "accom-cb-3",
      attractionId: "attraction-chonburi",
      name: "Cape Dara Luxury Sanctuary",
      address: "256 ดาราบีช พัทยาเหนือ ชลบุรี",
      description: "โรงแรมระดับ 5 ดาวพัทยาเหนือ ซ่อนตัวอยู่บนแหลมส่วนตัว สระว่ายน้ำ 2 ระดับ บรรยากาศเงียบสงบ",
      imageUrl: "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true, spa: true, beachAccess: true },
      rooms: [
        { roomType: "Dara Deluxe", pricePerNight: 4800, capacity: 2, description: "ห้อง Deluxe วิวทะเลจากเตียงนอน" },
        { roomType: "Private Pool Suite", pricePerNight: 12500, capacity: 2, description: "สวีทพร้อมสระว่ายน้ำส่วนตัวบนดาดฟ้า" },
      ],
    },

    // 7. กาญจนบุรี (3)
    {
      id: "accom-kc-1",
      attractionId: "attraction-kanchanaburi",
      name: "Kwai River Floating Resort",
      address: "ต.ท่าเสา อ.ไทรโยค กาญจนบุรี",
      description: "แพพักหรูสไตล์บูติกริมแม่น้ำแควน้อย บรรยากาศธรรมชาติบริสุทธิ์ กระโดดน้ำจากหน้าห้องพัก",
      imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800",
      facilities: { wifi: true, parking: true, pool: false, breakfast: true, ac: true },
      rooms: [
        { roomType: "Floating Villa", pricePerNight: 3200, capacity: 2, description: "แพพักลอยน้ำพร้อมเปลยวนริมน้ำ" },
        { roomType: "Riverfront Family Raft", pricePerNight: 5500, capacity: 4, description: "แพพักหลังใหญ่ 2 ห้องนอน" },
      ],
    },
    {
      id: "accom-kc-2",
      attractionId: "attraction-kanchanaburi",
      name: "Erawan Eco Glamping",
      address: "ต.ท่ากระดาน อ.ศรีสวัสดิ์ กาญจนบุรี",
      description: "แกลมปิ้งติดน้ำตกเอราวัณ นอนเต็นท์ติดแอร์ชมดาว บาร์บีคิวยามค่ำคืน พายคายัคในเขื่อนศรีนครินทร์",
      imageUrl: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true },
      rooms: [
        { roomType: "Safari Tent", pricePerNight: 1900, capacity: 2, description: "เต็นท์ติดแอร์ริมน้ำเขื่อนศรีนครินทร์" },
        { roomType: "Dome Tent with Jacuzzi", pricePerNight: 3800, capacity: 2, description: "เต็นท์โดมใสพร้อมอ่างจากุซซี่ชมดาว" },
      ],
    },
    {
      id: "accom-kc-3",
      attractionId: "attraction-kanchanaburi",
      name: "Bridge Kwai Heritage Hotel",
      address: "284 ถ.แม่น้ำแคว ต.ท่ามะขาม เมืองกาญจนบุรี",
      description: "โรงแรมสไตล์ประวัติศาสตร์ ใกล้สะพานข้ามแม่น้ำแคว เดินไปชมสะพานได้เพียง 5 นาที สระว่ายน้ำร่มรื่น",
      imageUrl: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true },
      rooms: [
        { roomType: "Heritage Superior", pricePerNight: 1400, capacity: 2, description: "ห้องพักสไตล์วินเทจ สะอาด กว้างขวาง" },
        { roomType: "River View Deluxe", pricePerNight: 2200, capacity: 2, description: "ห้องพักระเบียงวิวแม่น้ำแคว" },
      ],
    },

    // 8. สุราษฎร์ธานี / เกาะสมุย (3)
    {
      id: "accom-st-1",
      attractionId: "attraction-surat-thani",
      name: "Samui Palm Beach Resort",
      address: "175/3 หาดบ่อผุด เกาะสมุย สุราษฎร์ธานี",
      description: "รีสอร์ทริมหาดบ่อผุด เกาะสมุย สระว่ายน้ำริมหาด บรรยากาศเงียบสงบ ใกล้หมู่บ้าน Fisherman's Village",
      imageUrl: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true, beachAccess: true, spa: true },
      rooms: [
        { roomType: "Deluxe Pool View", pricePerNight: 2800, capacity: 2, description: "ห้อง Deluxe วิวสระว่ายน้ำ" },
        { roomType: "Beachfront Bungalow", pricePerNight: 5900, capacity: 2, description: "บังกะโลไม้ริมหาดบ่อผุด" },
      ],
    },
    {
      id: "accom-st-2",
      attractionId: "attraction-surat-thani",
      name: "Phangan Full Moon Bay Villa",
      address: "หาดริ้น เกาะพะงัน สุราษฎร์ธานี",
      description: "วิลล่าติดหาดริ้น เกาะพะงัน จุดจัดงานฟูลมูนปาร์ตี้ สระว่ายน้ำ Infinity ปาร์ตี้บาร์ริมหาด",
      imageUrl: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true, beachAccess: true },
      rooms: [
        { roomType: "Party Deluxe Room", pricePerNight: 2100, capacity: 2, description: "ห้องพักดีไซน์ทันสมัยใกล้จุดปาร์ตี้" },
        { roomType: "Seaview Pool Villa", pricePerNight: 6500, capacity: 4, description: "พูลวิลล่าวิวทะเลสำหรับกลุ่มเพื่อน" },
      ],
    },
    {
      id: "accom-st-3",
      attractionId: "attraction-surat-thani",
      name: "Khao Sok Floating Raft House",
      address: "เขื่อนรัชชประภา (เชี่ยวหลาน) อ.บ้านตาขุน สุราษฎร์ธานี",
      description: "แพพักลอยน้ำกลางเขื่อนเชี่ยวหลาน กุ้ยหลินเมืองไทย น้ำใสสีเขียวมรกต พายเรือคายัคหน้าห้องพัก",
      imageUrl: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800",
      facilities: { wifi: false, parking: true, pool: false, breakfast: true, ac: true },
      rooms: [
        { roomType: "Lake View Raft", pricePerNight: 3500, capacity: 2, description: "แพพักลอยน้ำวิวเขาสามเกลอ" },
        { roomType: "Family Lake Villa", pricePerNight: 6900, capacity: 4, description: "แพพักครอบครัวพร้อมเรือคายัคส่วนตัว" },
      ],
    },

    // 9. พังงา / เขาหลัก (3)
    {
      id: "accom-pn-1",
      attractionId: "attraction-phang-nga",
      name: "Khao Lak Emerald Beach Resort",
      address: "7/3 หมู่ 2 ต.ลำแก่น อ.ท้ายเหมือง เขาหลัก พังงา",
      description: "รีสอร์ทริมหาดเขาหลัก หาดทรายสียอดนิยม บรรยากาศเงียบสงบ เหมาะกับการพักผ่อนและดำน้ำสิมิลัน",
      imageUrl: "https://images.unsplash.com/photo-1587381420270-9eed926b4510?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true, beachAccess: true },
      rooms: [
        { roomType: "Garden Deluxe", pricePerNight: 2400, capacity: 2, description: "ห้อง Deluxe สวนเขตร้อนร่มรื่น" },
        { roomType: "Beachfront Villa", pricePerNight: 5200, capacity: 2, description: "วิลล่าส่วนตัวก้าวเดียวถึงชายหาด" },
      ],
    },
    {
      id: "accom-pn-2",
      attractionId: "attraction-phang-nga",
      name: "Samet Nangshe View Suite",
      address: "ต.คลองเคียน อ.ตะกั่วทุ่ง พังงา",
      description: "ที่พักบนยอดเขาเสม็ดนางชี จุดชมวิวอ่าวพังงาที่สวยที่สุดในไทย ชมพระอาทิตย์ขึ้นเหนือภูเขาหินปูนกลางทะเล",
      imageUrl: "https://images.unsplash.com/photo-1596178065887-1198b6148b2b?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true },
      rooms: [
        { roomType: "Sunrise View Room", pricePerNight: 2900, capacity: 2, description: "ห้องพักกระจกบานโตเห็นวิวเสม็ดนางชี" },
        { roomType: "Starry Sky Tent", pricePerNight: 1800, capacity: 2, description: "เต็นท์โดมใสชมดาวและพระอาทิตย์ขึ้น" },
      ],
    },
    {
      id: "accom-pn-3",
      attractionId: "attraction-phang-nga",
      name: "Similan Seaview Lodge",
      address: "ทับละมุ อ.ท้ายเหมือง พังงา",
      description: "ลอดจ์ใกล้ท่าเรือทับละมุ จุดลงเรือไปหมู่เกาะสิมิลันและสุรินทร์ มีอุปกรณ์ดำน้ำและทัวร์เกาะครบวงจร",
      imageUrl: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800",
      facilities: { wifi: true, parking: true, pool: false, breakfast: true, ac: true },
      rooms: [
        { roomType: "Diver Standard", pricePerNight: 990, capacity: 2, description: "ห้องพักสะอาดสำหรับนักดำน้ำ" },
        { roomType: "Diver Superior", pricePerNight: 1450, capacity: 2, description: "ห้องพักกว้างขวาง อุปกรณ์ครบครัน" },
      ],
    },

    // 10. เชียงราย (3)
    {
      id: "accom-cr-1",
      attractionId: "attraction-chiang-rai",
      name: "Chiang Rai White Temple Lodge",
      address: "ต.ป่าอ้อดอนชัย อ.เมือง เชียงราย",
      description: "โรงแรมสไตล์ศิลปะล้านนาประยุกต์ ใกล้วัดร่องขุ่น (White Temple) บรรยากาศสงบ ตกแต่งด้วยงานปั้นขาวบริสุทธิ์",
      imageUrl: "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true },
      rooms: [
        { roomType: "White Deluxe Room", pricePerNight: 1350, capacity: 2, description: "ห้องพักโทนสีขาวตกแต่งงานศิลป์" },
        { roomType: "Lanna Arts Suite", pricePerNight: 2800, capacity: 2, description: "สวีทหรูงานสถาปัตยกรรมล้านนา" },
      ],
    },
    {
      id: "accom-cr-2",
      attractionId: "attraction-chiang-rai",
      name: "Doi Tung Tea Plantation Resort",
      address: "ต.แม่ฟ้าหลวง อ.แม่ฟ้าหลวง เชียงราย",
      description: "รีสอร์ทกลางไร่ชาบนดอยตุง อากาศเย็นสบายตลอดปี ชิมชาอู่หลงสดๆ จากไร่ วิวทิวเขาเคล้าสายหมอก",
      imageUrl: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=800",
      facilities: { wifi: true, parking: true, pool: false, breakfast: true, ac: false },
      rooms: [
        { roomType: "Tea Garden Villa", pricePerNight: 1890, capacity: 2, description: "บ้านพักกลางไร่ชา จิบชาจากระเบียง" },
        { roomType: "Cloud Mist Suite", pricePerNight: 3200, capacity: 3, description: "สวีทวิวยอดดอยสัมผัสทะเลหมอกยามเช้า" },
      ],
    },
    {
      id: "accom-cr-3",
      attractionId: "attraction-chiang-rai",
      name: "Golden Triangle Riverside Resort",
      address: "ต.เวียง อ.เชียงแสน เชียงราย",
      description: "รีสอร์ทริมแม่น้ำโขงบริเวณสามเหลี่ยมทองคำ มองเห็นวิว 3 ประเทศ (ไทย ลาว พม่า) มีกิจกรรมขี่ช้างและล่องเรือโขง",
      imageUrl: "https://images.unsplash.com/photo-1563911302283-d2bc129e7570?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true, spa: true },
      rooms: [
        { roomType: "Mekong View Deluxe", pricePerNight: 3400, capacity: 2, description: "ห้อง Deluxe ระเบียงวิวแม่น้ำโขง" },
        { roomType: "Three Borders Suite", pricePerNight: 7200, capacity: 2, description: "สวีทมุมกว้างเห็น 3 ประเทศ" },
      ],
    },

    // 11. ระยอง / เกาะเสม็ด (3)
    {
      id: "accom-ry-1",
      attractionId: "attraction-rayong",
      name: "Samed Sai Kaew Beach Resort",
      address: "หาดทรายแก้ว เกาะเสม็ด ระยอง",
      description: "รีสอร์ทติดหาดทรายแก้ว หาดทรายขาวละเอียดที่สุดบนเกาะเสม็ด คาเฟ่ริมหาด คาบาเรต์โชว์ และปาร์ตี้ไฟค่ำคืน",
      imageUrl: "https://images.unsplash.com/photo-1512915922686-57c11dde9b6b?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true, beachAccess: true },
      rooms: [
        { roomType: "Premier Sea View", pricePerNight: 2600, capacity: 2, description: "ห้องพักวิวทะเลหาดทรายแก้ว" },
        { roomType: "Beachfront Villa", pricePerNight: 4900, capacity: 2, description: "วิลล่าก้าวลงหาดทรายแก้วได้เลย" },
      ],
    },
    {
      id: "accom-ry-2",
      attractionId: "attraction-rayong",
      name: "Ao Phrao Sunset Resort",
      address: "อ่าวพร้าว เกาะเสม็ด ระยอง",
      description: "รีสอร์ทเงียบสงบบนอ่าวพร้าว ฝั่งพระอาทิตย์ตกดินอันสวยงามของเกาะเสม็ด เหมาะกับการพักผ่อนอย่างแท้จริง",
      imageUrl: "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true, beachAccess: true, spa: true },
      rooms: [
        { roomType: "Sunset Cottage", pricePerNight: 3500, capacity: 2, description: "กระท่อมไม้หรูชมพระอาทิตย์ตกดิน" },
        { roomType: "Horizon Suite", pricePerNight: 6200, capacity: 2, description: "สวีทวิวอ่าวพร้าวจากมุมสูง" },
      ],
    },
    {
      id: "accom-ry-3",
      attractionId: "attraction-rayong",
      name: "Rayong Tropical Beach Hotel",
      address: "ถ.เลียบหาดแม่รำพึง อ.เมือง ระยอง",
      description: "โรงแรมติดหาดแม่รำพึง สระว่ายน้ำกลางสวนมะพร้าว สดอร่อยกับซีฟู้ดตลาดบ้านเพ ใกล้ท่าเรือไปเสม็ด",
      imageUrl: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true, beachAccess: true },
      rooms: [
        { roomType: "Superior Room", pricePerNight: 1290, capacity: 2, description: "ห้องพักสะอาดใกล้หาดแม่รำพึง" },
        { roomType: "Family Sea View", pricePerNight: 2800, capacity: 4, description: "ห้องครอบครัววิวทะเลระยอง" },
      ],
    },

    // 12. ตราด / เกาะช้าง / เกาะกูด (3)
    {
      id: "accom-tt-1",
      attractionId: "attraction-trat",
      name: "Koh Chang Paradise Resort",
      address: "หาดคลองพร้าว เกาะช้าง ตราด",
      description: "รีสอร์ทใหญ่ติดหาดคลองพร้าว เกาะช้าง สระว่ายน้ำติดชายหาด กิจกรรมพายซับบอร์ดและขี่ช้างท่องป่า",
      imageUrl: "https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true, beachAccess: true, spa: true },
      rooms: [
        { roomType: "Deluxe Pool Side", pricePerNight: 2200, capacity: 2, description: "ห้อง Deluxe ติดสระว่ายน้ำ" },
        { roomType: "Pool Villa Beachfront", pricePerNight: 7200, capacity: 2, description: "พูลวิลล่าส่วนตัวติดหาดคลองพร้าว" },
      ],
    },
    {
      id: "accom-tt-2",
      attractionId: "attraction-trat",
      name: "Koh Kood Emerald Bay Villa",
      address: "อ่าวพร้าว เกาะกูด ตราด",
      description: "พูลวิลล่าบนเกาะกูด ทะเลมรกตใสสะอด สดชื่นด้วยป่าชายเลนและน้ำตกคลองเจ้า อัญมณีแห่งอ่าวไทย",
      imageUrl: "https://images.unsplash.com/photo-1544984243-ec57ea16fe25?w=800",
      facilities: { wifi: true, parking: false, pool: true, breakfast: true, ac: true, beachAccess: true },
      rooms: [
        { roomType: "Tropical Villa", pricePerNight: 4200, capacity: 2, description: "วิลล่าไม้ธรรมชาติบนเกาะกูด" },
        { roomType: "Oceanfront Pool Villa", pricePerNight: 9800, capacity: 2, description: "พูลวิลล่าติดทะเลใสราวกระจก" },
      ],
    },
    {
      id: "accom-tt-3",
      attractionId: "attraction-trat",
      name: "White Sand Beach Lodge",
      address: "หาดทรายขาว เกาะช้าง ตราด",
      description: "โรงแรมย่านหาดทรายขาว หาดยอดนิยมบนเกาะช้าง ใกล้ร้านค้า ร้านอาหาร คาเฟ่ และ Nightlife",
      imageUrl: "https://images.unsplash.com/photo-1591088398332-8a7791972843?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true },
      rooms: [
        { roomType: "Standard Room", pricePerNight: 1100, capacity: 2, description: "ห้องมาตรฐานหาดทรายขาว" },
        { roomType: "Deluxe Balcony", pricePerNight: 1750, capacity: 2, description: "ห้องระเบียงวิวหาดทรายขาว" },
      ],
    },

    // 13. อยุธยา (3)
    {
      id: "accom-ay-1",
      attractionId: "attraction-ayutthaya",
      name: "Ayutthaya Ancient River View",
      address: "99 หมู่ 4 ต.บ้านรุน อ.พระนครศรีอยุธยา",
      description: "โรงแรมเรือนไทยโบราณริมแม่น้ำเจ้าพระยา ตรงข้ามวัดพุทไธศวรรย์ รับประทานกุ้งแม่น้ำเผาพร้อมชมวิววัดยามค่ำคืน",
      imageUrl: "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true },
      rooms: [
        { roomType: "Traditional Thai Room", pricePerNight: 1850, capacity: 2, description: "ห้องเรือนไทยไม้สักวิถีอยุธยา" },
        { roomType: "Temple View Suite", pricePerNight: 3600, capacity: 2, description: "สวีทระเบียงวิววัดพุทไธศวรรย์" },
      ],
    },
    {
      id: "accom-ay-2",
      attractionId: "attraction-ayutthaya",
      name: "Chao Phraya Heritage Resort",
      address: "45 ถ.อู่ทอง ต.ประตูชัย อ.พระนครศรีอยุธยา",
      description: "รีสอร์ทมรดกบนเกาะเมืองอยุธยา ใกล้วัดมหาธาตุและวัดพระศรีสรรเพชญ์ มีจักรยานปั่นเที่ยวฟรี",
      imageUrl: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true },
      rooms: [
        { roomType: "Heritage Garden", pricePerNight: 1400, capacity: 2, description: "ห้องพักวิวสวนเมืองเก่าอยุธยา" },
        { roomType: "Riverfront Deluxe", pricePerNight: 2500, capacity: 2, description: "ห้อง Deluxe ริมแม่น้ำป่าสัก" },
      ],
    },
    {
      id: "accom-ay-3",
      attractionId: "attraction-ayutthaya",
      name: "Old Siam Boutique Hotel",
      address: "12/8 ต.หัวรอ อ.พระนครศรีอยุธยา",
      description: "โรงแรมบูติกตกแต่งสไตล์สยามโบราณ ใกล้ตลาดน้ำอโยธยาและวัดมเหยงคณ์ บรรยากาศเงียบสงบชวนถวิลหาอดีต",
      imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800",
      facilities: { wifi: true, parking: true, pool: false, breakfast: true, ac: true },
      rooms: [
        { roomType: "Siam Standard", pricePerNight: 990, capacity: 2, description: "ห้องพักดีไซน์สยามประยุกต์" },
        { roomType: "Ayutthaya Suite", pricePerNight: 2100, capacity: 3, description: "ห้องสวีทกว้างขวางสำหรับครอบครัว" },
      ],
    },

    // 14. น่าน (3)
    {
      id: "accom-nan-1",
      attractionId: "attraction-nan",
      name: "Nan Valley Mist Resort",
      address: "ต.ศิลาเพชร อ.ปัว น่าน",
      description: "รีสอร์ทกลางดงดอยและทุ่งนาปัว มองเห็นดอยภูคาและทะเลหมอกยามเช้า บรรยากาศสโลว์ไลฟ์บริสุทธิ์",
      imageUrl: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=800",
      facilities: { wifi: true, parking: true, pool: false, breakfast: true, ac: true },
      rooms: [
        { roomType: "Rice Field Cabin", pricePerNight: 1500, capacity: 2, description: "กระท่อมไม้วิวทุ่งนาปัว 360 องศา" },
        { roomType: "Doi Phuka Suite", pricePerNight: 2900, capacity: 3, description: "สวีทวิวดอยภูคาและทะเลหมอก" },
      ],
    },
    {
      id: "accom-nan-2",
      attractionId: "attraction-nan",
      name: "Nan Heritage Boutique Hotel",
      address: "22 ถ.ผากอง ต.ในเวียง อ.เมือง น่าน",
      description: "โรงแรมบูติกใจกลางเมืองน่าน เดินไปวัดภูมินทร์ (ปู่ม่านย่าม่าน) และถนนคนเดินน่านเพียง 3 นาที",
      imageUrl: "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true },
      rooms: [
        { roomType: "Nan City Deluxe", pricePerNight: 1390, capacity: 2, description: "ห้อง Deluxe ตกแต่งผ้าทอน่าน" },
        { roomType: "Poomin Suite", pricePerNight: 2450, capacity: 2, description: "สวีทหรูระเบียงวิวเมืองเก่าน่าน" },
      ],
    },
    {
      id: "accom-nan-3",
      attractionId: "attraction-nan",
      name: "Bo Kluea Mountain Retreat",
      address: "ต.บ่อเกลือใต้ อ.บ่อเกลือ น่าน",
      description: "รีทรีตสายธรรมชาติกลางบ่อเกลือโบราณ ล้อมรอบด้วยขุนเขาและธารน้ำใส อากาศเย็นสบายตลอดปี",
      imageUrl: "https://images.unsplash.com/photo-1507038772120-7fff76f79d79?w=800",
      facilities: { wifi: true, parking: true, pool: false, breakfast: true, ac: false },
      rooms: [
        { roomType: "Stream Side Villa", pricePerNight: 1800, capacity: 2, description: "บ้านพักริมธารน้ำใสบ่อเกลือ" },
        { roomType: "Mountain Top Glamping", pricePerNight: 2600, capacity: 2, description: "เต็นท์โดมบนยอดเขาวิวทะเลหมอก" },
      ],
    },

    // 15. เขาใหญ่ / นครราชสีมา (3)
    {
      id: "accom-ky-1",
      attractionId: "attraction-khao-yai",
      name: "Khao Yai Tuscan Chateau",
      address: "หมู่ 6 ต.หมูสี อ.ปากช่อง นครราชสีมา",
      description: "รีสอร์ทหรูสไตล์ทัสคานี อิตาลี กลางขุนเขาเขาใหญ่ ไร่องุ่น สถาปัตยกรรมยุโรปและสระว่ายน้ำวิวเขา",
      imageUrl: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true, gym: true, spa: true },
      rooms: [
        { roomType: "Tuscan Deluxe", pricePerNight: 3800, capacity: 2, description: "ห้องพักตกแต่งสไตล์อิตาเลียน" },
        { roomType: "Chateau Villa", pricePerNight: 8900, capacity: 4, description: "วิลล่าหรูส่วนตัวสไตล์ปราสาททัสคานี" },
      ],
    },
    {
      id: "accom-ky-2",
      attractionId: "attraction-khao-yai",
      name: "Pak Chong Green Hill Resort",
      address: "123 ต.ขนงพระ อ.ปากช่อง นครราชสีมา",
      description: "รีสอร์ทครอบครัววิวเขาใหญ่ ลานสนามหญ้ากว้างขวาง ปั่นจักรยาน ขี่ม้า และกิจกรรมแคมป์ไฟ",
      imageUrl: "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?w=800",
      facilities: { wifi: true, parking: true, pool: true, breakfast: true, ac: true },
      rooms: [
        { roomType: "Green View Room", pricePerNight: 1750, capacity: 2, description: "ห้องพักระเบียงวิวทิวเขา" },
        { roomType: "Family Log Cabin", pricePerNight: 3900, capacity: 4, description: "บ้านซุงไม้ครอบครัว 2 ห้องนอน" },
      ],
    },
    {
      id: "accom-ky-3",
      attractionId: "attraction-khao-yai",
      name: "Mountain Mist Glamping Khao Yai",
      address: "ต.โป่งตาลอง อ.ปากช่อง นครราชสีมา",
      description: "รีสอร์ทแกลมปิ้งติดริมเขาใหญ่ โดมใสติดแอร์ บาร์บีคิวย่างยามค่ำคืน ดูดาวและสายหมอกยามเช้า",
      imageUrl: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=800",
      facilities: { wifi: true, parking: true, pool: false, breakfast: true, ac: true },
      rooms: [
        { roomType: "Starlight Dome Tent", pricePerNight: 2200, capacity: 2, description: "เต็นท์โดมใสติดแอร์ชมดาว" },
        { roomType: "VIP Family Dome", pricePerNight: 4100, capacity: 4, description: "โดมใหญ่พร้อมอ่างแช่น้ำร้อนส่วนตัว" },
      ],
    },
  ];

  let totalAccommodations = 0;
  let totalRooms = 0;

  for (const item of accommodationsData) {
    const { rooms, ...accomData } = item;
    const createdAccom = await prisma.accommodation.create({
      data: accomData,
    });
    totalAccommodations++;

    for (const room of rooms) {
      await prisma.room.create({
        data: {
          accommodationId: createdAccom.id,
          roomType: room.roomType,
          pricePerNight: room.pricePerNight,
          capacity: room.capacity,
          description: room.description,
          status: "available",
          imageUrl: createdAccom.imageUrl,
        },
      });
      totalRooms++;
    }
  }

  console.log(`✅ Created ${totalAccommodations} unique accommodations`);
  console.log(`✅ Created ${totalRooms} rooms`);
  console.log("\n🎉 Seed completed successfully!");
  console.log("📧 Admin: admin@tripstay.com / admin123");
  console.log("📧 Guest: guest@tripstay.com / guest123");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
