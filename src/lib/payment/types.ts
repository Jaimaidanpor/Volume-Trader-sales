export type OrderStatus = "pending" | "paid";

export type Order = {
  id: string; // ORD-YYYYMMDD-XXXXX
  createdAt: string; // ISO
  courseId: string;
  courseName: string;
  amount: number; // บาท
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
};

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
  };
}
