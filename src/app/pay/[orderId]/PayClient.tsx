"use client";

import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import Link from "next/link";
import { LINE_URL } from "@/lib/openLine";
import { compressImage } from "@/lib/compressImage";
import { fbq } from "@/components/FacebookPixel";
import type { PublicOrder } from "@/lib/payment/types";
import { ACCESS_FALLBACK_NOTE, COURSE_FOLDER_BUTTON, VIDEO_ACCESS_NOTE } from "@/lib/payment/messages";
import { PaymentSteps } from "@/components/payment/PaymentShell";

const baht = (n: number, dec = false) =>
  n.toLocaleString("th-TH", dec ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : undefined);


type VerifyFail = { ok: false; code: string; message: string; attemptsLeft?: number };

// บัญชีรับโอน (ข้อมูลสาธารณะ ส่งมาจาก server config)
export type BankInfo = { name: string; shortName: string; accountName: string; accountNo: string };

export default function PayClient({
  initialOrder,
  accessUrl: initialAccessUrl,
  accessLabel,
  bank,
  promptpayEnabled,
}: {
  initialOrder: PublicOrder;
  accessUrl: string;
  accessLabel: string;
  bank: BankInfo;
  promptpayEnabled: boolean; // ตั้ง PROMPTPAY_ID แล้ว → โชว์ QR เพิ่มเหนือการ์ดบัญชี
}) {
  const [order, setOrder] = useState(initialOrder);
  const [accessUrl, setAccessUrl] = useState(initialAccessUrl);

  // MotionConfig reducedMotion="user" = ปิดอนิเมชันเมื่อผู้ใช้ตั้ง prefers-reduced-motion
  if (order.status === "paid") {
    return (
      <MotionConfig reducedMotion="user">
        <SuccessView order={order} accessUrl={accessUrl} accessLabel={accessLabel} />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
    <PaymentSteps current={2} />
    <div className="grid lg:grid-cols-[1fr_1fr] gap-5 lg:gap-8 items-start">
      <section className="vt-card p-5 sm:p-8">
        <OrderHeader order={order} />
        {promptpayEnabled && (
          <div className="mb-6">
            <QrCard order={order} onExpiresChange={(qrExpiresAt) => setOrder((o) => ({ ...o, qrExpiresAt }))} />
            <p className="mt-4 text-center text-xs text-vt-muted">หรือโอนเข้าเลขบัญชีด้านล่าง</p>
          </div>
        )}
        <BankCard bank={bank} amount={order.amount} originalAmount={order.originalAmount} discountCode={order.discountCode} />
      </section>

      <section className="vt-card p-5 sm:p-8">
        <HowTo promptpayEnabled={promptpayEnabled} />
        <SlipVerify
          orderId={order.id}
          onPaid={(o, url) => {
            fbq("track", "Purchase", { currency: "THB", value: o.amount });
            setAccessUrl(url);
            setOrder(o);
            window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
          }}
        />
      </section>
    </div>
    </MotionConfig>
  );
}

function OrderHeader({ order }: { order: PublicOrder }) {
  const [copied, setCopied] = useState(false);
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  }
  return (
    <div className="mb-5">
      <div className="flex items-center justify-between gap-3 mb-3">
        <span className="inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold tracking-wide" style={{ background: "#0F3122", color: "#D9B565" }}>
          ⏳ รอชำระเงิน
        </span>
        <button type="button" onClick={copyLink} className="whitespace-nowrap text-xs font-semibold text-vt-green hover:underline">
          {copied ? "✓ คัดลอกลิงก์แล้ว" : "🔗 คัดลอกลิงก์หน้านี้"}
        </button>
      </div>
      <p className="text-xs text-vt-muted">เลขออเดอร์</p>
      <p className="font-num mb-3 font-bold tracking-wide text-vt-text" data-testid="order-id">{order.id}</p>
      <p className="text-xs text-vt-muted">คอร์ส</p>
      <p className="font-semibold text-vt-text">{order.courseName}</p>
      <p className="mt-2 text-[11px] text-vt-muted">
        บันทึกลิงก์หน้านี้ไว้ กลับมาชำระหรือดูสถานะได้ตลอด
      </p>
    </div>
  );
}

function useCountdown(expiresAt: string) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000)));
    tick();
    const t = window.setInterval(tick, 1000);
    return () => window.clearInterval(t);
  }, [expiresAt]);
  return left;
}

function QrCard({ order, onExpiresChange }: { order: PublicOrder; onExpiresChange: (iso: string) => void }) {
  const [qr, setQr] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const left = useCountdown(order.qrExpiresAt);
  const expired = left === 0;

  const load = useCallback(
    async (renew: boolean) => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`/api/orders/${order.id}/qr`, { method: renew ? "POST" : "GET", cache: "no-store" });
        const json = await res.json();
        if (res.status === 409 && json.status === "paid") {
          window.location.reload();
          return;
        }
        if (!res.ok) throw new Error(json.error || "failed");
        if (json.qrExpiresAt) onExpiresChange(json.qrExpiresAt);
        setQr(json.qr || "");
      } catch {
        setError("โหลด QR ไม่สำเร็จ กรุณากด “ขอ QR ใหม่” อีกครั้งค่ะ");
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [order.id]
  );

  useEffect(() => {
    load(false);
  }, [load]);

  async function saveQr() {
    if (!qr) return;
    const canvas = document.createElement("canvas");
    const size = 640;
    canvas.width = size;
    canvas.height = size + 120;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const loadImg = (src: string) =>
      new Promise<HTMLImageElement>((res, rej) => {
        const i = new window.Image();
        i.onload = () => res(i);
        i.onerror = rej;
        i.src = src;
      });
    const [q, logo] = await Promise.all([loadImg(qr), loadImg("/thai-qr-payment.svg")]);
    ctx.fillStyle = "#113566";
    ctx.fillRect(0, 0, size, 64);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 28px Arial";
    ctx.textAlign = "center";
    ctx.fillText("THAI QR PAYMENT", size / 2, 43);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 64, size, size + 56);
    ctx.drawImage(q, 0, 64, size, size);
    const l = size * 0.22;
    ctx.drawImage(logo, (size - l) / 2, 64 + (size - l) / 2, l, l);
    ctx.fillStyle = "#0A2418";
    ctx.font = "bold 30px Arial";
    ctx.fillText(`THB ${baht(order.amount, true)}  •  ${order.id}`, size / 2, size + 104);
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `promptpay-${order.id}.png`;
    a.click();
  }

  const mm = left == null ? "--" : String(Math.floor(left / 60)).padStart(2, "0");
  const ss = left == null ? "--" : String(left % 60).padStart(2, "0");

  return (
    <div>
      <div className="mx-auto max-w-[320px] overflow-hidden rounded-2xl border border-[#14261C]/15 shadow-md" data-testid="qr-card">
        <div className="text-center py-2.5 font-bold tracking-[0.2em] text-white text-sm" style={{ background: "#113566" }}>
          THAI QR PAYMENT
        </div>
        <div className="relative bg-white p-4">
          <div className="relative aspect-square w-full">
            {qr && !expired ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qr} alt={`QR พร้อมเพย์ ยอด ${baht(order.amount)} บาท`} className="w-full h-full" data-testid="qr-img" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/thai-qr-payment.svg" alt="Thai QR Payment" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[22%] h-[22%]" />
              </>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-vt-ivory p-6 text-center">
                {loading ? (
                  <span className="text-sm text-vt-muted">กำลังสร้าง QR...</span>
                ) : (
                  <>
                    <span className="text-3xl mb-2">⌛</span>
                    <span className="mb-1 text-sm font-semibold text-vt-text">QR หมดอายุแล้ว</span>
                    <span className="text-xs text-vt-muted">กด “ขอ QR ใหม่” <span className="whitespace-nowrap">เพื่อสแกนจ่ายต่อได้เลยค่ะ</span></span>
                  </>
                )}
              </div>
            )}
          </div>
          <div className="text-center mt-3">
            <p className="text-xs text-vt-muted">พร้อมเพย์ • PromptPay</p>
            <p className="font-bold text-vt-text">ยอด {baht(order.amount, true)} บาท</p>
          </div>
        </div>
      </div>

      <div className="text-center mt-4">
        {expired ? (
          <p className="text-sm font-semibold text-red-700">QR หมดอายุแล้ว</p>
        ) : (
          <p className="text-sm text-vt-muted">
            QR หมดอายุใน{" "}
            <span className="font-num text-lg font-bold" style={{ color: left != null && left < 120 ? "#B42318" : "#1F6B3F" }} data-testid="countdown">
              {mm}:{ss}
            </span>{" "}
            นาที
          </p>
        )}
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mt-4">
        <button
          type="button"
          onClick={() => load(true)}
          disabled={loading}
          className={expired ? "vt-btn-gold flex-1 px-5 py-3 text-sm" : "flex-1 rounded-full border-2 border-vt-green px-5 py-3 text-sm font-semibold text-vt-green transition-transform active:scale-95 disabled:opacity-60"}
        >
          🔄 ขอ QR ใหม่
        </button>
        <button
          type="button"
          onClick={saveQr}
          disabled={!qr || expired}
          className="flex-1 rounded-full bg-vt-panel px-5 py-3 text-sm font-semibold text-vt-cream shadow-md transition-transform hover:bg-vt-ink active:scale-95 disabled:opacity-50"
        >
          ⬇️ บันทึกรูป QR
        </button>
      </div>

    </div>
  );
}

function HowTo({ promptpayEnabled }: { promptpayEnabled: boolean }) {
  // ครอบ whitespace-nowrap กันคำไทยแตกกลางคำ
  const nw = (t: string) => <span className="whitespace-nowrap">{t}</span>;
  const steps = [
    promptpayEnabled ? <>สแกน QR หรือกด {nw("“คัดลอกเลขบัญชี”")}</> : <>กด {nw("“คัดลอกเลขบัญชี”")} ด้านบน</>,
    <>โอนในแอปธนาคาร {nw("ยอดตรงตามที่แสดง")}</>,
    <>แนบสลิปด้านล่าง — {nw("ระบบยืนยันให้ทันที")}</>,
  ];
  return (
    <div className="mb-6">
      <h1 className="font-head mb-4 text-2xl font-bold sm:text-3xl">โอนเงิน&nbsp;&amp;&nbsp;แนบสลิป</h1>
      <ol className="space-y-3">
        {steps.map((s, i) => (
          <li key={i} className="flex gap-3 text-sm leading-relaxed text-vt-text">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold" style={{ background: "#0F3122", color: "#D9B565" }}>
              {i + 1}
            </span>
            <span>{s}</span>
          </li>
        ))}
      </ol>
      <p className="mt-4 rounded-xl bg-vt-ivory px-4 py-2.5 text-xs leading-relaxed text-vt-muted">
        ⏱️ ใช้สลิปของการโอน<span className="whitespace-nowrap">หลังเปิดหน้านี้</span>เท่านั้น <span className="whitespace-nowrap">(สลิปเก่าระบบจะไม่รับ)</span>
      </p>
    </div>
  );
}

// การ์ดบัญชีรับโอน — ธีม Private Bank + แถบสีม่วงของ SCB เล็ก ๆ (ไม่ใช้รูปโลโก้)
function BankCard({ bank, amount, originalAmount, discountCode }: { bank: BankInfo; amount: number; originalAmount?: number; discountCode?: string }) {
  const [copied, setCopied] = useState(false);
  async function copyAccount() {
    try {
      await navigator.clipboard.writeText(bank.accountNo.replace(/\D/g, ""));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* เบราว์เซอร์บล็อกคลิปบอร์ด — ลูกค้าพิมพ์เองจากตัวเลขที่แสดงได้ */
    }
  }
  const copyBtn =
    "shrink-0 whitespace-nowrap rounded-full border border-[#D9B565]/60 px-3.5 py-2 text-xs font-semibold text-vt-gold transition-colors hover:bg-[#D9B565] hover:text-vt-ink";

  return (
    <div className="overflow-hidden rounded-2xl border border-[#D9B565]/45 bg-vt-panel text-vt-cream shadow-md" data-testid="bank-card">
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
        <span className="flex h-9 min-w-9 items-center justify-center rounded-lg px-1.5 text-xs font-bold tracking-wide text-white" style={{ background: "#4E2A84" }} aria-hidden>
          {bank.shortName}
        </span>
        <div className="min-w-0">
          <p className="text-[11px] text-[#B9C6BD]">โอนเข้าบัญชี</p>
          <p className="font-semibold leading-tight">{bank.name}</p>
        </div>
      </div>

      <div className="space-y-4 px-4 py-4">
        <div>
          <p className="text-[11px] text-[#B9C6BD]">ชื่อบัญชี</p>
          <p className="font-semibold" data-testid="bank-account-name">{bank.accountName}</p>
        </div>

        <div>
          <p className="text-[11px] text-[#B9C6BD]">เลขที่บัญชี</p>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <p className="font-num whitespace-nowrap text-2xl font-bold tracking-wider text-white sm:text-[1.7rem]" data-testid="bank-account-no">{bank.accountNo}</p>
            <button type="button" className={copyBtn} onClick={copyAccount}>
              {copied ? "✓ คัดลอกแล้ว" : "คัดลอกเลขบัญชี"}
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-[#D9B565]/40 bg-[#061A10]/50 px-3.5 py-3">
          <p className="text-[11px] text-[#B9C6BD]">ยอดที่ต้องโอน</p>
          <p className="font-head whitespace-nowrap text-3xl font-bold leading-tight text-vt-gold sm:text-4xl" data-testid="amount">฿&nbsp;{baht(amount, true)}</p>
          {originalAmount && originalAmount > amount && (
            <p className="mt-0.5 text-xs text-[#B9C6BD]" data-testid="amount-original">
              <s className="whitespace-nowrap">฿&nbsp;{baht(originalAmount, true)}</s>{" "}
              <span className="whitespace-nowrap">ใช้โค้ด {discountCode} ลด ฿&nbsp;{baht(originalAmount - amount)}</span>
            </p>
          )}
          <p className="mt-1.5 text-xs text-[#F3E7C6]">
            ⚠️ โอนยอดนี้ตรงตัว <span className="whitespace-nowrap">(ไม่ปัดเศษ ไม่แบ่งโอน)</span> <span className="whitespace-nowrap">ระบบถึงยืนยันให้อัตโนมัติ</span>
          </p>
        </div>
      </div>
    </div>
  );
}

function SlipVerify({ orderId, onPaid }: { orderId: string; onPaid: (o: PublicOrder, accessUrl: string) => void }) {
  const [slip, setSlip] = useState("");
  const [slipName, setSlipName] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<"idle" | "verifying">("idle");
  const [fail, setFail] = useState<VerifyFail | null>(null);
  const [pickError, setPickError] = useState("");

  async function pick(file?: File) {
    setPickError("");
    setFail(null);
    if (!file) return;
    if (!file.type.startsWith("image/")) return setPickError("กรุณาเลือกไฟล์รูปภาพ (JPG หรือ PNG)");
    if (file.size > 15 * 1024 * 1024) return setPickError("ไฟล์ใหญ่เกินไป กรุณาเลือกรูปที่เล็กลง");
    setBusy(true);
    try {
      setSlip(await compressImage(file));
      setSlipName(file.name);
    } catch {
      setPickError("เปิดไฟล์นี้ไม่ได้ กรุณาบันทึกเป็นรูปภาพ (JPG/PNG) แล้วลองใหม่");
    } finally {
      setBusy(false);
    }
  }

  async function verify() {
    if (!slip) return setPickError("กรุณาแนบรูปสลิปก่อนค่ะ");
    setStatus("verifying");
    setFail(null);
    try {
      const res = await fetch(`/api/orders/${orderId}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slip }),
      });
      const json = await res.json();
      if (json.ok) {
        onPaid(json.order, json.accessUrl || "");
        return;
      }
      setFail(json as VerifyFail);
    } catch {
      setFail({ ok: false, code: "network", message: "ส่งสลิปไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่ค่ะ" });
    } finally {
      setStatus("idle");
    }
  }

  return (
    <div>
      <p className="mb-1.5 block text-sm font-semibold text-vt-text">🧾 อัปโหลดสลิปการโอนเงิน</p>
      {slip ? (
        <div className="flex items-center gap-3 rounded-xl border border-[#1F6B3F]/30 bg-[#1F6B3F]/5 p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={slip} alt="สลิปการโอนเงิน" className="h-16 w-16 shrink-0 rounded-lg border border-[#14261C]/15 object-cover" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-vt-text">{slipName || "สลิปการโอนเงิน"}</p>
            <p className="text-xs text-vt-green">✅ แนบรูปเรียบร้อย</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSlip("");
              setSlipName("");
              setFail(null);
            }}
            className="shrink-0 px-2 py-1 text-xs font-semibold text-red-600 hover:text-red-800"
          >
            เปลี่ยนรูป
          </button>
        </div>
      ) : (
        <label className="flex w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-[#14261C]/20 bg-vt-ivory px-4 py-7 transition-colors hover:border-vt-gold hover:bg-[#F3E7C6]/40">
          <input type="file" accept="image/*" className="hidden" data-testid="slip-input" onChange={(e) => pick(e.target.files?.[0])} />
          {busy ? (
            <span className="text-sm text-vt-muted">กำลังประมวลผลรูป...</span>
          ) : (
            <>
              <span className="text-2xl">📤</span>
              <span className="text-sm font-medium text-vt-text">แตะเพื่อเลือกรูปสลิป</span>
              <span className="text-xs text-vt-muted">ต้องเห็น QR Code บนสลิปชัดเจน</span>
            </>
          )}
        </label>
      )}
      {pickError && <p className="mt-1 text-xs text-red-600">{pickError}</p>}

      <AnimatePresence>
        {fail && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 rounded-2xl p-4 bg-red-50 border border-red-200"
            role="alert"
            data-testid="verify-fail"
          >
            <p className="font-bold text-red-700 text-sm mb-1">❌ ตรวจสลิปไม่ผ่าน</p>
            <p className="text-sm text-red-700 leading-relaxed">{fail.message}</p>
            {fail.attemptsLeft != null && fail.attemptsLeft > 0 && (
              <p className="mt-1 text-xs text-red-600">ส่งได้อีก {fail.attemptsLeft} ครั้ง</p>
            )}
            <a
              href={LINE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center justify-center w-full px-5 py-3 rounded-full font-semibold text-sm text-[#06260F] bg-[#06C755] hover:brightness-95"
            >
              💬 ติดต่อแอดมิน LINE
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      <button type="button" onClick={verify} disabled={status === "verifying" || busy} className="vt-btn-gold mt-5 w-full px-8 text-base">
        {status === "verifying" ? "กำลังตรวจสอบสลิป..." : "ตรวจสอบสลิป & ยืนยันการชำระ\u00A0→"}
      </button>

      {/* ช่องทางสำรอง (4A): ส่งข้อมูล + สลิปผ่านแบบฟอร์ม /member ให้ทีมงานตรวจเอง */}
      <p className="mt-4 text-center text-xs text-vt-muted">
        <Link href="/member" className="font-semibold text-vt-green underline underline-offset-2">
          มีปัญหาแนบสลิป? ส่งผ่านแบบฟอร์มแทน
        </Link>
      </p>

      <p className="mt-2 text-center text-xs leading-relaxed text-vt-muted">
        มีปัญหาการชำระเงิน?{" "}
        <a href={LINE_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-vt-green underline underline-offset-2">
          ทักแอดมิน LINE
        </a>
      </p>
    </div>
  );
}

function SuccessView({ order, accessUrl, accessLabel }: { order: PublicOrder; accessUrl: string; accessLabel: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="vt-card mx-auto max-w-lg p-7 text-center sm:p-10"
      data-testid="paid-view"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
        className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full text-4xl"
        style={{ background: "#F1ECDF" }}
      >
        ✅
      </motion.div>
      <h1 className="font-head mb-2 text-2xl font-bold sm:text-3xl">ชำระเงินสำเร็จ!</h1>
      <p className="mb-5 text-vt-muted">ยินดีต้อนรับสู่คอร์สค่ะ<span className="whitespace-nowrap">คุณ {order.name} 🎉</span></p>

      <div className="mb-6 space-y-1.5 rounded-2xl border border-[#D9B565]/35 bg-vt-ivory p-4 text-left text-sm">
        <Row k="เลขออเดอร์" v={order.id} />
        <Row k="คอร์ส" v={order.courseName} />
        <Row k="ยอดชำระ" v={`฿ ${baht(order.amount, true)}`} />
        {order.paidAt && <Row k="ชำระเมื่อ" v={new Date(order.paidAt).toLocaleString("th-TH", { timeZone: "Asia/Bangkok" })} />}
      </div>

      {accessUrl ? (
        <>
          <a
            href={accessUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="vt-btn-gold mb-3 w-full px-8 text-base"
          >
            🚀 {accessLabel}
          </a>
          <p className="mb-4 text-xs text-vt-muted" data-testid="access-sent">
            ส่งลิงก์นี้ไปที่อีเมล <span className="whitespace-nowrap">{order.emailMasked}</span> แล้วด้วยค่ะ
          </p>
        </>
      ) : (
        <p className="mb-4 text-sm leading-relaxed text-vt-muted" data-testid="access-fallback">
          {ACCESS_FALLBACK_NOTE}ค่ะ <span className="whitespace-nowrap">({order.emailMasked})</span>
        </p>
      )}

      {order.courseFolderUrl ? (
        // แชร์โฟลเดอร์คอร์สให้อีเมลลูกค้าอัตโนมัติแล้ว (Apps Script → Google Drive)
        <div className="mb-5" data-testid="course-folder">
          <a
            href={order.courseFolderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mb-2 inline-flex w-full items-center justify-center rounded-full bg-vt-panel px-8 py-3.5 text-base font-semibold text-vt-cream hover:brightness-110"
          >
            {COURSE_FOLDER_BUTTON}
          </a>
          <p className="rounded-xl bg-vt-ivory px-4 py-3 text-left text-sm leading-relaxed text-vt-text">
            {/* ข้อความเดียวกับ courseAccessGrantedNote (อีเมลยืนยัน) — ครอบ nowrap กันอีเมล/วงเล็บแตกกลางคำ */}
            ✅ เปิดสิทธิ์ให้ <span className="whitespace-nowrap">{order.emailMasked}</span> แล้ว — Google จะส่งอีเมลแจ้งการแชร์ด้วย{" "}
            <span className="whitespace-nowrap">(ต้องล็อกอินด้วยอีเมลนี้)</span>
          </p>
        </div>
      ) : (
        <p className="mb-5 rounded-xl bg-vt-ivory px-4 py-3 text-left text-sm leading-relaxed text-vt-text" data-testid="video-note">
          📺 {VIDEO_ACCESS_NOTE}ค่ะ
        </p>
      )}

      <a
        href={LINE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center w-full px-8 py-3.5 rounded-full font-semibold text-sm text-[#06260F] bg-[#06C755] hover:brightness-95"
      >
        💬 ติดต่อทีมงานทาง LINE
      </a>
      <Link href="/" className="mt-4 block text-sm text-vt-muted hover:text-vt-green">
        ← กลับหน้าหลัก
      </Link>
    </motion.div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="shrink-0 text-vt-muted">{k}</span>
      <span className="text-right font-semibold text-vt-text">{v}</span>
    </div>
  );
}
