import type { Metadata } from "next";
import "./preview.css";

// หน้าทดลองดีไซน์ใหม่ (เฟส 1) — ไม่ให้ search engine เก็บ และไม่ลิงก์จากหน้าจริง
// (หน้า preview ไม่ใช้ framer-motion — อนิเมชันเป็น CSS ล้วนและปิดเองเมื่อ prefers-reduced-motion)
export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return children;
}
