"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { fbq } from "@/components/FacebookPixel";
import { formatBaht } from "@/lib/pricing";
import { normalizeThaiPhone, PHONE_ERROR } from "@/lib/phone";

type Form = { name: string; email: string; contact: string };

// "Facebook" ตัวหนาสีฟ้า — #1565D8 (โทน Facebook ที่ผ่าน AA บนพื้นขาว/งาช้าง; #1877F2 ไม่ผ่าน)
const FB = <strong className="font-bold text-[#1565D8]">Facebook</strong>;

const fields: { name: keyof Form; label: React.ReactNode; placeholder: string; type: string; emoji: string; hint: string; autoComplete: string; inputMode?: "text" | "email" | "tel" }[] = [
  { name: "name", label: <>ชื่อ {FB} <span className="whitespace-nowrap">ของคุณ</span></>, placeholder: "เช่น Somchai Jaidee", type: "text", emoji: "💬", hint: "ใช้ตรวจสอบและออกสิทธิ์เข้าเรียน", autoComplete: "off" },
  { name: "email", label: "อีเมล", placeholder: "yourname@gmail.com", type: "email", emoji: "📧", hint: "ใช้รับลิงก์กลุ่ม Discord + สิทธิ์ดูวิดีโอ — แนะนำ Gmail เพื่อรับสิทธิ์ดูคอร์สทันที", autoComplete: "email" },
  { name: "contact", label: "เบอร์โทรศัพท์", placeholder: "เช่น 0812345678", type: "tel", inputMode: "tel", emoji: "📱", hint: "เผื่อทีมงานต้องติดต่อกลับ", autoComplete: "tel" },
];

export default function CheckoutForm({ price }: { price: number }) {
  const router = useRouter();
  const [form, setForm] = useState<Form>({ name: "", email: "", contact: "" });
  const [hp, setHp] = useState("");
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [serverError, setServerError] = useState("");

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
        body: JSON.stringify({ ...form, contact: normalizeThaiPhone(form.contact) ?? form.contact, website: hp }),
      });
      const json = await res.json();
      if (!res.ok || !json.orderId) {
        if (json.errors) setErrors(json.errors);
        throw new Error(json.error || "failed");
      }
      fbq("track", "AddPaymentInfo", { currency: "THB", value: price });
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

      {/* honeypot — ซ่อนจากคน */}
      <input type="text" name="website" value={hp} onChange={(e) => setHp(e.target.value)} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      {status === "error" && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{serverError}</p>}

      <button type="submit" disabled={status === "loading"} className="vt-btn-gold w-full px-8 text-base sm:text-lg">
        {status === "loading" ? "กำลังสร้างออเดอร์..." : `ไปหน้าชำระเงิน ${formatBaht(price)}\u00A0→`}
      </button>

      <p className="text-center text-xs leading-relaxed text-vt-muted">🔒 ข้อมูลของคุณเก็บเป็นความลับ ใช้เพื่อการเข้าเรียนเท่านั้น</p>
    </form>
  );
}
