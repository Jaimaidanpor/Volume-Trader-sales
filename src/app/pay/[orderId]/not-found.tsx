import Link from "next/link";
import { LINE_URL } from "@/lib/openLine";
import { PaymentShell } from "@/components/payment/PaymentShell";

export default function OrderNotFound() {
  return (
    <PaymentShell width="max-w-md">
      <div className="vt-card p-8 text-center">
        <p className="mb-3 text-4xl" aria-hidden>🔎</p>
        <h1 className="font-head mb-2 text-2xl font-bold">ไม่พบออเดอร์นี้</h1>
        <p className="mb-6 text-sm text-vt-muted">ลองตรวจเลขออเดอร์ในลิงก์อีกครั้ง <span className="whitespace-nowrap">หรือติดต่อแอดมินได้เลยค่ะ</span></p>
        <a href={LINE_URL} target="_blank" rel="noopener noreferrer" className="vt-btn-gold mb-3 w-full px-6">
          💬 ติดต่อแอดมิน LINE
        </a>
        <Link href="/checkout" className="text-sm text-vt-muted hover:text-vt-green">สร้างออเดอร์ใหม่ →</Link>
      </div>
    </PaymentShell>
  );
}
