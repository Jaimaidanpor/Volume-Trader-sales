// ข้อมูลคอร์สที่ใช้ในระบบชำระเงิน
//
// ราคามาจาก src/lib/pricing.ts ที่เดียว (ค่าเดียวกับหน้าแรกและหน้า /member)
// ยอดเงินที่แสดงให้โอนและใช้ตรวจสลิปมาจาก server เท่านั้น ไม่เชื่อค่าจากเบราว์เซอร์
import { FULL_PRICE_VALUE, PRICE_VALUE } from "@/lib/pricing";

export type Course = {
  id: string;
  name: string;
  fullPrice: number;
  price: number; // ยอดที่ต้องชำระจริง (บาท)
  testMode: boolean; // true = ยอดถูกแทนด้วย PAYMENT_TEST_AMOUNT (ห้ามเกิดบน production)
};

export const COURSE_NAME = "Volume Profile & Order Flow Trading";

// PAYMENT_TEST_AMOUNT: ใช้ทดสอบโอนจริงจำนวนน้อย (เช่น 1 บาท) บน Preview / ในเครื่องเท่านั้น
// บน Vercel Production (VERCEL_ENV=production) ค่านี้ถูกเมินเสมอ ราคาจริงจึงมีแหล่งเดียว
function testAmount(): number | null {
  if (process.env.VERCEL_ENV === "production") return null;
  const raw = process.env.PAYMENT_TEST_AMOUNT;
  if (!raw) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function getCourse(): Course {
  const test = testAmount();
  return {
    id: "volume-profile-order-flow",
    name: COURSE_NAME,
    fullPrice: FULL_PRICE_VALUE,
    price: test ?? PRICE_VALUE,
    testMode: test != null,
  };
}
