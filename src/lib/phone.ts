// เบอร์โทรไทย — ใช้ร่วมกันทั้งฟอร์ม /checkout (client) และ /api/orders (server)
// ตัดช่องว่าง/ขีด/จุด/วงเล็บ, แปลง +66 / 66 นำหน้าเป็น 0 แล้วต้องเป็น
//   มือถือ 10 หลัก: 06 / 08 / 09 ตามด้วย 8 หลัก
//   เบอร์บ้าน 9 หลัก: 02–07 (รหัสพื้นที่) ตามด้วย 7 หลัก
// คืนค่าเบอร์ที่ normalize แล้ว (เช่น "0812345678") หรือ null ถ้าไม่ถูกต้อง
export const PHONE_ERROR = "กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง";

export function normalizeThaiPhone(input: string): string | null {
  let s = String(input ?? "").replace(/[\s\-.()]/g, "");
  if (/^\+?66\d{8,9}$/.test(s)) s = "0" + s.replace(/^\+?66/, "");
  if (/^0[689]\d{8}$/.test(s) || /^0[2-7]\d{7}$/.test(s)) return s;
  return null;
}
