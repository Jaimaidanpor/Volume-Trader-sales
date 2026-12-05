"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { fbq } from "@/components/FacebookPixel";
import { formatBaht } from "@/lib/pricing";
import { normalizeThaiPhone, PHONE_ERROR } from "@/lib/phone";
import { useDiscount } from "./DiscountContext";

type Form = { name: string; email: string; contact: string };

// "Facebook" ตัวหนาสีฟ้า — #1565D8 (โทน Facebook ที่ผ่าน AA บนพื้นขาว/งาช้าง; #1877F2 ไม่ผ่าน)
const FB = <strong className="font-bold text-[#1565D8]">Facebook</strong>;

const fields: { name: keyof Form; label: React.ReactNode; placeholder: string; type: string; emoji: string; hint: string; autoComplete: string; inputMode?: "text" | "email" | "tel" }[] = [
  { name: "name", label: <>ชื่อ {FB} <span className="whitespace-nowrap">ของคุณ</span></>, placeholder: "เช่น Somchai Jaidee", type: "text", emoji: "💬", hint: "ใช้ตรวจสอบและออกสิทธิ์เข้าเรียน", autoComplete: "off" },
  { name: "email", label: "อีเมล", placeholder: "yourname@gmail.com", type: "email", emoji: "📧", hint: "ใช้รับลิงก์กลุ่ม Discord + สิทธิ์ดูวิดีโอ — แนะนำ Gmail เพื่อ\u2060รับ\u2060สิทธิ์\u2060ดู\u2060คอร์ส\u2060ทันที", autoComplete: "email" },
  { name: "contact", label: "เบอร์โทรศัพท์", placeholder: "เช่น 0812345678", type: "tel", inputMode: "tel", emoji: "📱", hint: "เผื่อทีมงานต้องติดต่อกลับ", autoComplete: "tel" },
];

export default function CheckoutForm({ price }: { price: number }) {
  const router = useRouter();
  const [form, setForm] = useState<Form>({ name: "", email: "", contact: "" });
  const [hp, setHp] = useState("");
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [serverError, setServerError] = useState("");
  // โค้ดส่วนลด — ราคาที่แสดงเป็นแค่ตัวอย่าง ตอนสร้างออเดอร์ server ตรวจซ้ำและคิดยอดเอง
  const [codeOpen, setCodeOpen] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [codeBusy, setCodeBusy] = useState(false);
  const [codeError, setCodeError] = useState("");
  const { applied, setApplied } = useDiscount(); // ใช้ร่วมกับการ์ดสรุปคำสั่งซื้อ
  const payable = applied ? applied.final : price;

  async function applyCode() {
    const code = codeInput.trim();
    if (!code) {
      setCodeError("กรุณากรอกโค้ดส่วนลด");
      return;
    }
    setCodeBusy(true);
    setCodeError("");
    try {
      const res = await fetch("/api/codes/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        setApplied({ code: json.code, original: json.original, final: json.final, discount: json.discount });
        setCodeInput("");
      } else {
        setApplied(null);
        setCodeError(json.message || "โค้ดนี้ใช้ไม่ได้ค่ะ");
      }
    } catch {
      setCodeError("ตรวจโค้ดไม่สำเร็จ กรุณาลองใหม่ค่ะ");
    } finally {
      setCodeBusy(false);
    }
  }

  function validate() {
    const e: Partial<Record<keyof Form, string>> = {};
    if (form.name.trim().length < 2) e.name = "กรุณากรอกชื่อ Facebook";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) e.email = form.email.trim() ? "รูปแบบอีเมลไม่ถูกต้อง" : "กรุณากรอกอีเมล";
    if (!normalizeThaiPhone(form.contact)) e.contact = PHONE_ERROR;
    setErrors(e);
    const first = (Object.keys(e) as (keyof Form)[])[0];
    if (first) document.getElementById(`co-${first}`)?.focus();
    return !first;
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!validate()) return;
    setStatus("loading");
    setServerError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, contact: normalizeThaiPhone(form.contact) ?? form.contact, code: applied?.code, website: hp }),
      });
      const json = await res.json();
      if (!res.ok || !json.orderId) {
        if (json.errors?.code) {
          // โค้ดใช้ไม่ได้แล้ว (เช่น เต็ม/หมดอายุระหว่างกรอก) — เอาออก ให้ลูกค้าเห็นราคาปกติก่อนกดใหม่
          setApplied(null);
          setCodeOpen(true);
          setCodeError(json.errors.code);
          setStatus("idle");
          return;
        }
        if (json.errors) setErrors(json.errors);
        throw new Error(json.error || "failed");
      }
      fbq("track", "AddPaymentInfo", { currency: "THB", value: payable });
      router.push(`/pay/${json.orderId}`);
    } catch (err) {
      setStatus("error");
      setServerError(err instanceof Error && err.message !== "failed" && err.message !== "invalid" ? err.message : "สร้างออเดอร์ไม่สำเร็จ กรุณาลองใหม่อีกครั้งค่ะ");
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="mb-2">
        <h2 className="font-head text-2xl font-bold">ข้อมูลผู้เรียน</h2>
        <p className="mt-1 text-sm text-vt-muted">กรอกเพียง 3 ช่อง <span className="whitespace-nowrap">แล้วไปหน้าโอนเงินได้ทันทีค่ะ</span></p>
      </div>

      {fields.map((f) => (
        <div key={f.name}>
          <label htmlFor={`co-${f.name}`} className="mb-1.5 block text-sm font-semibold text-vt-text">
            <span className="mr-1">{f.emoji}</span>
            {f.label}
          </label>
          <input
            id={`co-${f.name}`}
            type={f.type}
            inputMode={f.inputMode}
            autoComplete={f.autoComplete}
            value={form[f.name]}
            placeholder={f.placeholder}
            onChange={(e) => {
              setForm((s) => ({ ...s, [f.name]: e.target.value }));
              if (errors[f.name]) setErrors((s) => ({ ...s, [f.name]: undefined }));
            }}
            aria-invalid={!!errors[f.name]}
            className={`w-full rounded-xl border bg-vt-ivory px-4 py-3 text-base text-vt-text outline-none transition-all focus:bg-white focus:ring-2 sm:text-sm ${
              errors[f.name] ? "border-red-400 focus:ring-red-200" : "border-[#14261C]/15 focus:border-vt-gold focus:ring-[#D9B565]/30"
            }`}
          />
          {errors[f.name] ? <p className="mt-1 text-xs text-red-600">{errors[f.name]}</p> : <p className="mt-1 text-xs text-vt-muted">{f.hint}</p>}
        </div>
      ))}

      {/* โค้ดส่วนลด */}
      <div data-testid="discount">
        {applied ? (
          <div className="rounded-2xl border border-[#1F6B3F]/30 bg-[#1F6B3F]/[0.06] p-4" data-testid="discount-applied">
            <div className="flex items-end justify-between gap-3">
              <span className="text-sm font-semibold text-vt-text">ยอดชำระ</span>
              <span className="text-right">
                <s className="mr-2 whitespace-nowrap text-sm text-vt-muted">{formatBaht(applied.original)}</s>
                <span className="font-head whitespace-nowrap text-2xl font-bold text-vt-green">{formatBaht(applied.final)}</span>
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
              <span className="text-vt-green">
                ✅ <span className="whitespace-nowrap">ใช้โค้ด <b>{applied.code}</b></span>{" "}
                <span className="whitespace-nowrap">ลด {formatBaht(applied.discount)}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setApplied(null);
                  setCodeError("");
                }}
                className="whitespace-nowrap text-xs font-semibold text-vt-muted underline underline-offset-2 hover:text-vt-text"
              >
                ลบโค้ด
              </button>
            </div>
          </div>
        ) : !codeOpen ? (
          <button
            type="button"
            onClick={() => setCodeOpen(true)}
            className="text-sm font-semibold text-vt-gold-text underline underline-offset-4 hover:brightness-90"
          >
            🏷️ มีโค้ดส่วนลด?
          </button>
        ) : (
          <div>
            <label htmlFor="co-code" className="mb-1.5 block text-sm font-semibold text-vt-text">
              <span className="mr-1">🏷️</span>โค้ดส่วนลด
            </label>
            <div className="flex gap-2">
              <input
                id="co-code"
                type="text"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                value={codeInput}
                placeholder="กรอกโค้ด"
                onChange={(e) => {
                  setCodeInput(e.target.value);
                  if (codeError) setCodeError("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    applyCode();
                  }
                }}
                aria-invalid={!!codeError}
                className={`min-w-0 flex-1 rounded-xl border bg-vt-ivory px-4 py-3 text-base uppercase text-vt-text outline-none transition-all focus:bg-white focus:ring-2 sm:text-sm ${
                  codeError ? "border-red-400 focus:ring-red-200" : "border-[#14261C]/15 focus:border-vt-gold focus:ring-[#D9B565]/30"
                }`}
              />
              <button
                type="button"
                onClick={applyCode}
                disabled={codeBusy}
                className="shrink-0 whitespace-nowrap rounded-xl bg-vt-panel px-5 text-sm font-semibold text-vt-cream transition hover:brightness-110 disabled:opacity-60"
              >
                {codeBusy ? "กำลังตรวจ..." : "ใช้โค้ด"}
              </button>
            </div>
            {codeError && (
              <p className="mt-1 text-xs text-red-600" role="alert" data-testid="code-error">
                {codeError}
              </p>
            )}
          </div>
        )}
      </div>

      {/* honeypot — ซ่อนจากคน */}
      <input type="text" name="website" value={hp} onChange={(e) => setHp(e.target.value)} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      {status === "error" && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{serverError}</p>}

      <button type="submit" disabled={status === "loading"} className="vt-btn-gold w-full px-8 text-base sm:text-lg">
        {status === "loading" ? "กำลังสร้างออเดอร์..." : `ไปหน้าชำระเงิน ${formatBaht(payable)}\u00A0→`}
      </button>

      <p className="text-center text-xs leading-relaxed text-vt-muted">🔒 ข้อมูลของคุณเก็บเป็นความลับ ใช้เพื่อการเข้าเรียนเท่านั้น</p>
    </form>
  );
}
