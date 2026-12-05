import type { Metadata } from "next";
import Link from "next/link";
import { getCourse } from "@/lib/course";
import { formatBaht } from "@/lib/pricing";
import { missingPaymentEnv } from "@/lib/payment/config";
import { LINE_URL } from "@/lib/openLine";
import { valueStack } from "@/components/landing/data";
import { PaymentShell, PaymentSteps } from "@/components/payment/PaymentShell";
import CheckoutForm from "./CheckoutForm";

export const metadata: Metadata = {
  title: "สมัครเรียน & ชำระเงิน — Volume Trader",
  description: "กรอกข้อมูลเพื่อสมัครคอร์ส Volume Profile & Order Flow Trading แล้วโอนเข้าบัญชี + แนบสลิป ระบบยืนยันให้ทันที",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function CheckoutPage() {
  const course = getCourse();
  const ready = missingPaymentEnv().length === 0;
  const save = course.fullPrice - course.price;
  const off = Math.round((save / course.fullPrice) * 100);

  return (
    <PaymentShell>
      <PaymentSteps current={1} />

      {course.testMode && (
        <p className="mx-auto mb-5 max-w-xl rounded-xl border border-[#F4AFB4]/60 bg-[#F4AFB4]/10 px-4 py-2 text-center text-sm text-[#F8D3D6]">
          ⚠️ โหมดทดสอบ: ยอดชำระถูกตั้งเป็น {formatBaht(course.price)} (PAYMENT_TEST_AMOUNT) — ไม่ใช่ราคาจริง
        </p>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_1.1fr] lg:gap-8">
        {/* สรุปคำสั่งซื้อ */}
        <section className="rounded-[28px] border border-[#D9B565]/30 bg-[linear-gradient(160deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02))] p-6 text-[#E8EDE8] shadow-2xl backdrop-blur-sm sm:p-8">
          <span className="mb-3 inline-block rounded-full bg-[#D9B565]/15 px-3 py-1 text-xs font-semibold tracking-wide text-vt-gold">
            สรุปคำสั่งซื้อ
          </span>
          <h1 className="font-head mb-5 text-2xl font-bold text-vt-cream sm:text-3xl">{course.name}</h1>

          <ul className="mb-6 divide-y divide-white/10 border-y border-white/10">
            {valueStack.map((i) => (
              <li key={i.label} className="flex items-center gap-3 py-3 text-[0.95rem]">
                <span aria-hidden className="text-lg">{i.emoji}</span>
                {i.label}
              </li>
            ))}
          </ul>

          <div className="rounded-2xl border border-[#D9B565]/35 bg-[#061A10]/50 p-4 sm:p-5">
            <div className="mb-1 flex items-center justify-between text-sm text-[#B9C6BD]">
              <span>ราคาปกติ</span>
              <span className="line-through">{formatBaht(course.fullPrice)}</span>
            </div>
            {save > 0 && (
              <div className="mb-3 flex items-center justify-between gap-2 text-sm">
                <span className="text-[#B9C6BD]">ส่วนลดพิเศษ</span>
                <span className="whitespace-nowrap rounded-full bg-[#D9B565] px-2.5 py-0.5 text-xs font-bold text-vt-ink">
                  −{off}% (ประหยัด {formatBaht(save)})
                </span>
              </div>
            )}
            <div className="flex items-end justify-between border-t border-white/10 pt-3">
              <span className="font-semibold text-vt-cream">ยอดชำระ</span>
              <span className="font-head text-4xl font-bold leading-none text-vt-gold" data-testid="checkout-price">
                {formatBaht(course.price)}
              </span>
            </div>
            <p className="mt-2 text-right text-xs text-[#B9C6BD]">ชำระครั้งเดียว • เรียนได้ตลอดชีพ</p>
          </div>

          <ul className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-[#CFD8D1]">
            <li className="whitespace-nowrap">🧾 แนบสลิป ตรวจอัตโนมัติ</li>
            <li className="whitespace-nowrap">⚡ ยืนยันการชำระทันที</li>
            <li className="whitespace-nowrap">💬 รับลิงก์ Discord หลังชำระ</li>
            <li className="whitespace-nowrap">🏦 โอนจากแอปธนาคารไหนก็ได้</li>
          </ul>
        </section>

        {/* ฟอร์ม */}
        <section className="vt-card p-6 sm:p-8">
          {ready ? (
            <CheckoutForm price={course.price} />
          ) : (
            <div className="py-6 text-center">
              <p className="mb-3 text-4xl" aria-hidden>🛠️</p>
              <h2 className="font-head mb-2 text-2xl font-bold">ระบบชำระเงินอัตโนมัติ<span className="whitespace-nowrap">กำลังจะเปิด</span></h2>
              <p className="mb-6 text-sm text-vt-muted">
                ระหว่างนี้สมัครได้ที่หน้าโอนเงิน&nbsp;+&nbsp;แนบสลิป <span className="whitespace-nowrap">ทีมงานตรวจให้ภายใน 24 ชม. ค่ะ</span>
              </p>
              <Link href="/member" className="vt-btn-gold w-full px-8 text-base">
                ไปหน้าโอนเงิน &amp; แนบสลิป →
              </Link>
            </div>
          )}
        </section>
      </div>

      <p className="mt-6 text-center text-sm text-[#CFD8D1]">
        มีคำถามก่อนสมัคร?{" "}
        <a href={LINE_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-vt-gold underline underline-offset-4">
          ทักแอดมินทาง LINE
        </a>
      </p>
    </PaymentShell>
  );
}
