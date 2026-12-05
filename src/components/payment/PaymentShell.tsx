// โครงหน้าร่วมของ /checkout และ /pay/[orderId] — ธีม Private Bank เดียวกับหน้า /member
// (พื้นเขียวป่าไล่เฉด + โลโก้ VOLUME TRADER + การ์ดงาช้าง/ขาว .vt-card)
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export function PaymentShell({ children, width = "max-w-5xl" }: { children: ReactNode; width?: string }) {
  return (
    <main
      className="vt-site relative min-h-screen overflow-hidden px-4 py-8 text-vt-text sm:px-6 sm:py-12"
      style={{ background: "radial-gradient(120% 70% at 85% 0%, #1A4A31 0%, #0A2418 55%, #061A10 100%)" }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full opacity-10 blur-3xl"
        style={{ background: "radial-gradient(circle, #D9B565, transparent)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full opacity-10 blur-3xl"
        style={{ background: "radial-gradient(circle, #4FA36F, transparent)" }}
      />
      <div className={`relative mx-auto ${width}`}>
        <div className="mb-6 text-center">
          <Link href="/" className="inline-flex items-center gap-2.5" aria-label="Volume Trader — กลับหน้าหลัก">
            <Image src="/brand/vt-mark.png" alt="" width={40} height={40} priority />
            <span className="font-head text-lg font-semibold tracking-[0.18em] text-vt-cream">
              VOLUME<span className="text-vt-gold"> TRADER</span>
            </span>
          </Link>
        </div>
        {children}
      </div>
    </main>
  );
}

// ขั้นตอน 1-2-3 ด้านบนหน้า
export function PaymentSteps({ current }: { current: 1 | 2 | 3 }) {
  const steps = ["กรอกข้อมูล", "สแกนจ่าย", "ส่งสลิป"];
  return (
    <ol className="mb-6 flex items-center justify-center gap-2 text-xs text-[#B9C6BD] sm:gap-3 sm:text-sm" aria-label="ขั้นตอนการสมัคร">
      {steps.map((s, i) => {
        const n = i + 1;
        const active = n === current;
        const done = n < current;
        return (
          <li key={s} className="flex items-center gap-2 sm:gap-3">
            {i > 0 && <span aria-hidden className="h-px w-4 bg-[#D9B565]/40 sm:w-8" />}
            <span className={`flex items-center gap-1.5 whitespace-nowrap ${active ? "font-semibold text-vt-cream" : ""}`} aria-current={active ? "step" : undefined}>
              <span
                className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold"
                style={
                  active || done
                    ? { background: "linear-gradient(135deg,#F0D893,#D9B565 45%,#B8923F)", color: "#0A2418" }
                    : { border: "1px solid rgba(217,181,101,0.45)", color: "#D9B565" }
                }
              >
                {done ? "✓" : n}
              </span>
              {s}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
