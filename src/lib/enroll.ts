// ปลายทางของปุ่ม "สมัครเรียน" ทุกปุ่มบนหน้าแรก
//
// - ค่าเริ่มต้น = /member (โอนเงิน + แนบสลิป ให้ทีมงานตรวจเอง) — เหมือน production ปัจจุบัน
// - ตั้ง NEXT_PUBLIC_CHECKOUT_ENABLED=true ใน Vercel แล้ว Redeploy → ไป /checkout
//   (โอนเข้าบัญชี + แนบสลิป ตรวจอัตโนมัติด้วย SlipOK) — เปิดหลังคุณ Big ทดสอบด้วยค่าจริงแล้วเท่านั้น
// NEXT_PUBLIC_* ถูกฝังตอน build จึงต้อง Redeploy ทุกครั้งที่เปลี่ยนค่า
export const CHECKOUT_ENABLED = process.env.NEXT_PUBLIC_CHECKOUT_ENABLED === "true";

export const ENROLL_PATH = CHECKOUT_ENABLED ? "/checkout" : "/member";
