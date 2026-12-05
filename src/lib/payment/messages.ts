// ข้อความหลังจ่ายสำเร็จ — ใช้ร่วมกันทั้งหน้าเว็บ (client) และอีเมล (server) ให้พูดตรงกัน
// ลิงก์ Discord: ส่งทันทีถ้าตั้ง PAID_ACCESS_URL; ไม่งั้นทีมงานส่งให้ภายใน 24 ชม.
// สิทธิ์ดูวิดีโอ: Apps Script แชร์โฟลเดอร์คอร์ส (COURSE_FOLDER_ID) ให้อีเมลลูกค้าอัตโนมัติ
//   ถ้าแชร์ไม่สำเร็จ/ไม่ได้ตั้งโฟลเดอร์ → ใช้ VIDEO_ACCESS_NOTE (ทีมงานเปิดให้เองภายใน 24 ชม.)
export const VIDEO_ACCESS_NOTE = "ทีมงานจะเปิดสิทธิ์ดูวิดีโอบทเรียนให้ทาง Gmail ที่กรอกไว้ ภายใน 24 ชั่วโมง";
export const ACCESS_FALLBACK_NOTE = "ทีมงานจะส่งลิงก์เชิญกลุ่ม Discord ไปที่อีเมลของคุณภายใน 24 ชั่วโมง";
export const DEFAULT_ACCESS_LABEL = "เข้ากลุ่ม Discord ของคอร์ส";
export const COURSE_FOLDER_BUTTON = "📂 เปิดโฟลเดอร์คอร์สเรียน";
export const courseAccessGrantedNote = (email: string) =>
  `เปิดสิทธิ์ให้ ${email} แล้ว — Google จะส่งอีเมลแจ้งการแชร์ด้วย (ต้องล็อกอินด้วยอีเมลนี้)`;
