"use client";

// ชิ้นส่วนที่ต้องทำงานฝั่ง client ของหน้าแรก — พฤติกรรมเหมือนหน้าแรกเดิมทุกอย่าง
// - ปุ่มสมัครทุกปุ่ม (รวม sticky bar มือถือ) = EnrollLink → ENROLL_PATH ในแท็บเดิม
//   (/member เป็นค่าเริ่มต้น, /checkout เมื่อ NEXT_PUBLIC_CHECKOUT_ENABLED=true — ดู src/lib/enroll.ts)
// - ปุ่มติดต่อ/สอบถามทาง LINE (FAQ "ติดต่อผ่าน LINE", Final CTA "สอบถามผ่าน LINE", footer) = LineLink → LINE_URL
//   (ลิงก์ https ธรรมดา ห้าม preventDefault / line://)
// - ปุ่มหลักใน Hero = เลื่อนไป #offer + fbq("trackCustom","HeroCTAClick")
// - ปุ่มสมัครใน Offer = OfferEnrollLink + fbq("track","InitiateCheckout",{currency:"THB",value:5900})

import type { ReactNode } from "react";
import Link from "next/link";
import { useViewers } from "@/context/ViewerContext";
import { fbq } from "@/components/FacebookPixel";
import { LINE_URL } from "@/lib/openLine";
import { ENROLL_PATH } from "@/lib/enroll";
import { PRICE_VALUE } from "./data";

type CtaProps = { className?: string; children: ReactNode; style?: React.CSSProperties };

export function LineLink({ className, children, style }: CtaProps) {
  return (
    <a href={LINE_URL} target="_blank" rel="noopener noreferrer" className={className} style={style}>
      {children}
    </a>
  );
}

export function EnrollLink({ className, children, style }: CtaProps) {
  return (
    <Link href={ENROLL_PATH} className={className} style={style}>
      {children}
    </Link>
  );
}

export function OfferEnrollLink({ className, children, style }: CtaProps) {
  return (
    <Link
      href={ENROLL_PATH}
      className={className}
      style={style}
      onClick={() => fbq("track", "InitiateCheckout", { currency: "THB", value: PRICE_VALUE })}
    >
      {children}
    </Link>
  );
}

export function HeroScrollButton({ className, children, style }: CtaProps) {
  return (
    <button
      type="button"
      className={className}
      style={style}
      onClick={() => {
        const el = document.querySelector("#offer");
        if (el) {
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
        }
        fbq("trackCustom", "HeroCTAClick");
      }}
    >
      {children}
    </button>
  );
}

export function Viewers({ className }: { className?: string }) {
  const viewers = useViewers();
  return (
    <span className={className} aria-live="off" suppressHydrationWarning>
      {viewers}
    </span>
  );
}

export function YouTubeIcon({ className, fill = "currentColor" }: { className?: string; fill?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill={fill} aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}
