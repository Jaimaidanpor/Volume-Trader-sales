export type OrderStatus = "pending" | "paid";

export type Order = {
  id: string; // ORD-YYYYMMDD-XXXXX
  createdAt: string; // ISO
  courseId: string;
  courseName: string;
  amount: number; // บาท — ยอดสุทธิที่ต้องโอน (หักส่วนลดแล้ว) ล็อกตอนสร้างออเดอร์
  name: string;
  email: string;
  contact: string; // เบอร์โทรไทยที่ normalize แล้ว (เช่น 0812345678) — ชื่อ field/คอลัมน์ Sheet คงเดิม
  status: OrderStatus;
  qrExpiresAt: string; // ISO — อายุ QR บนหน้าจอ (ขอใหม่ได้)
  attempts: number; // จำนวนครั้งที่ตรวจสลิปไม่ผ่าน
  paidAt?: string;
  transRef?: string;
  slipSender?: string;
  slipUrl?: string;
  // ผลแชร์โฟลเดอร์คอร์ส (Google Drive) ให้อีเมลลูกค้า — Apps Script เขียนลงคอลัมน์ท้าย Sheet (แถวเก่าว่างได้)
  accessStatus?: string; // "granted" | "failed: <เหตุผล>" | "skipped"
  accessFolderUrl?: string;
  // โค้ดส่วนลด (คอลัมน์ท้าย Sheet) — ไม่มี = ราคาปกติ
  discountCode?: string;
  originalAmount?: number; // ราคาก่อนหักส่วนลด
};

// ผลการเปิดสิทธิ์ดูโฟลเดอร์คอร์สอัตโนมัติ (คืนจาก markPaid ของ Apps Script)
export type AccessGrant = {
  status: "granted" | "failed" | "skipped";
  error?: string;
  folderUrl?: string;
};

// อ่านผลแชร์จากออเดอร์ที่บันทึกไว้ (ใช้ตอนเปิดหน้า /pay ซ้ำ หรือออเดอร์ที่จ่ายแล้ว)
export function grantFromOrder(o: Order): AccessGrant | undefined {
  const s = (o.accessStatus || "").trim();
  if (!s) return undefined;
  if (s === "granted") return { status: "granted", folderUrl: o.accessFolderUrl || undefined };
  if (s === "skipped") return { status: "skipped" };
  return { status: "failed", error: s.replace(/^failed:?\s*/, "") || undefined };
}

// ข้อมูลที่ปลอดภัยพอจะส่งให้เบราว์เซอร์ (คนที่มีลิงก์ /pay/<id> เห็นได้)
export type PublicOrder = {
  id: string;
  createdAt: string;
  courseName: string;
  amount: number;
  name: string;
  emailMasked: string;
  status: OrderStatus;
  qrExpiresAt: string;
  paidAt?: string;
  // ปุ่ม "เปิดโฟลเดอร์คอร์สเรียน" — มีเฉพาะเมื่อแชร์สำเร็จ (ลิงก์โฟลเดอร์เปิดได้เฉพาะอีเมลที่ได้รับสิทธิ์)
  courseFolderUrl?: string;
  // มีเฉพาะออเดอร์ที่ใช้โค้ดส่วนลด — /pay แสดงราคาเดิมขีดฆ่า
  discountCode?: string;
  originalAmount?: number;
};

export function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  if (!domain) return "***";
  const keep = user.slice(0, Math.min(2, user.length));
  return `${keep}${"*".repeat(Math.max(3, user.length - keep.length))}@${domain}`;
}

export function toPublicOrder(o: Order): PublicOrder {
  return {
    id: o.id,
    createdAt: o.createdAt,
    courseName: o.courseName,
    amount: o.amount,
    name: o.name.split(/\s+/)[0] ?? "",
    emailMasked: maskEmail(o.email),
    status: o.status,
    qrExpiresAt: o.qrExpiresAt,
    paidAt: o.paidAt,
    courseFolderUrl: o.status === "paid" && o.accessStatus === "granted" ? o.accessFolderUrl || undefined : undefined,
    ...(hasDiscount(o) ? { discountCode: o.discountCode, originalAmount: Number(o.originalAmount) } : {}),
  };
}

export function hasDiscount(o: Pick<Order, "discountCode" | "originalAmount" | "amount">): boolean {
  return !!o.discountCode && Number(o.originalAmount) > o.amount;
}
