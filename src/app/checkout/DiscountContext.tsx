"use client";

// สถานะโค้ดส่วนลดของหน้า /checkout — ใช้ร่วมกันระหว่างฟอร์ม (ใส่/ลบโค้ด) และการ์ด "สรุปคำสั่งซื้อ" (แสดงยอดสุทธิ)
// ราคาตรงนี้ใช้แสดงผลเท่านั้น ตอนสร้างออเดอร์ server ตรวจโค้ดและคิดยอดเองเสมอ
import { createContext, useContext, useState } from "react";
import { formatBaht } from "@/lib/pricing";

export type AppliedCode = { code: string; original: number; final: number; discount: number };

const Ctx = createContext<{ applied: AppliedCode | null; setApplied: (a: AppliedCode | null) => void } | null>(null);

export function DiscountProvider({ children }: { children: React.ReactNode }) {
  const [applied, setApplied] = useState<AppliedCode | null>(null);
  return <Ctx.Provider value={{ applied, setApplied }}>{children}</Ctx.Provider>;
}

export function useDiscount() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useDiscount ต้องอยู่ใน <DiscountProvider>");
  return v;
}

// แถวโค้ด + ยอดชำระในการ์ดสรุป — ไม่มีโค้ด = ยอดปกติ (price จาก server)
export function SummaryPayable({ price }: { price: number }) {
  const { applied } = useDiscount();
  const active = applied && applied.discount > 0 ? applied : null;
  return (
    <>
      {active && (
        <div className="mb-3 flex items-center justify-between gap-2 text-sm" data-testid="summary-code">
          <span className="text-[#B9C6BD]">
            โค้ด <span className="font-semibold text-vt-cream">{active.code}</span>
          </span>
          <span className="whitespace-nowrap font-semibold text-[#9BE3B4]">−{formatBaht(active.discount)}</span>
        </div>
      )}
      <div className="flex items-end justify-between border-t border-white/10 pt-3">
        <span className="font-semibold text-vt-cream">ยอดชำระ</span>
        <span className="font-head text-4xl font-bold leading-none text-vt-gold" data-testid="checkout-price">
          {formatBaht(active ? active.final : price)}
        </span>
      </div>
    </>
  );
}
