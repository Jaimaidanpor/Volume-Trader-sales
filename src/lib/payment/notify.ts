import "server-only";
import type { PaymentConfig } from "./config";
import { hasDiscount, type AccessGrant, type Order } from "./types";
import { COURSE_FOLDER_PLACEHOLDER } from "./store";
import { ACCESS_FALLBACK_NOTE, COURSE_FOLDER_BUTTON, courseAccessGrantedNote, VIDEO_ACCESS_NOTE } from "./messages";

const baht = (n: number) => n.toLocaleString("th-TH", { maximumFractionDigits: 2 });
const thTime = (iso?: string) =>
  (iso ? new Date(iso) : new Date()).toLocaleString("th-TH", { timeZone: "Asia/Bangkok", dateStyle: "medium", timeStyle: "medium" });


// อีเมลถึงลูกค้าหลังจ่ายสำเร็จ — Apps Script ส่งผ่าน MailApp (Gmail ของคุณ Big)
// สร้าง 2 ฉบับ: html (ไม่ได้เปิดสิทธิ์อัตโนมัติ) และ htmlGranted (มีปุ่มโฟลเดอร์คอร์ส — ลิงก์เป็น COURSE_FOLDER_PLACEHOLDER)
// Apps Script แชร์โฟลเดอร์ก่อน แล้วเลือกฉบับที่ตรงกับผลจริง (ลิงก์โฟลเดอร์อยู่ใน Script property เว็บไม่รู้ล่วงหน้า)
export function buildCustomerEmail(order: Order, cfg: PaymentConfig) {
  const payUrl = `${cfg.siteUrl}/pay/${order.id}`;
  const access = cfg.access.url
    ? `<p style="margin:24px 0"><a href="${escapeHtml(cfg.access.url)}" style="background:#D9B565;color:#0A2418;padding:14px 28px;border-radius:999px;font-weight:bold;text-decoration:none">${escapeHtml(cfg.access.label)}</a></p>
       <p style="font-size:13px;color:#4A5A50">หรือคัดลอกลิงก์: ${escapeHtml(cfg.access.url)}</p>`
    : `<p>${ACCESS_FALLBACK_NOTE}ค่ะ</p>`;

  const wrap = (video: string) => `
  <div style="font-family:Tahoma,sans-serif;max-width:560px;margin:auto;color:#14261C">
    <h2 style="color:#0A2418">ชำระเงินสำเร็จ 🎉</h2>
    <p>สวัสดีค่ะคุณ ${escapeHtml(order.name)} ขอบคุณที่สมัครคอร์ส <b>${escapeHtml(order.courseName)}</b></p>
    <p>เลขออเดอร์: <b>${order.id}</b><br/>ยอดชำระ: <b>฿${baht(order.amount)}</b>${discountHtml(order)}</p>
    ${access}
    ${video}
    <p style="font-size:13px;color:#4A5A50">ดูสถานะออเดอร์ได้ที่ ${payUrl}</p>
  </div>`;

  const html = wrap(`<p>📺 ${VIDEO_ACCESS_NOTE}ค่ะ</p>`);
  const htmlGranted = wrap(
    `<p style="margin:24px 0"><a href="${COURSE_FOLDER_PLACEHOLDER}" style="background:#0F3122;color:#F3E7C6;padding:14px 28px;border-radius:999px;font-weight:bold;text-decoration:none">${COURSE_FOLDER_BUTTON}</a></p>
     <p>📺 ${escapeHtml(courseAccessGrantedNote(order.email))}</p>
     <p style="font-size:13px;color:#4A5A50">หรือคัดลอกลิงก์: ${COURSE_FOLDER_PLACEHOLDER}</p>`
  );

  return { subject: `ชำระเงินสำเร็จ — ${order.courseName} (${order.id})`, html, htmlGranted };
}

// ส่วนลดในอีเมลลูกค้า
function discountHtml(order: Order) {
  if (!hasDiscount(order)) return "";
  const orig = Number(order.originalAmount);
  return `<br/><span style="font-size:13px;color:#4A5A50">ใช้โค้ด <b>${escapeHtml(order.discountCode || "")}</b> ลด ฿${baht(orig - order.amount)} (จากราคา <s>฿${baht(orig)}</s>)</span>`;
}

// บรรทัดโค้ดส่วนลดใน Telegram
export function discountLine(order: Order) {
  if (!hasDiscount(order)) return null;
  const orig = Number(order.originalAmount);
  return `🏷️ โค้ด: ${order.discountCode} (ลด ฿${baht(orig - order.amount)}) จากราคา ฿${baht(orig)}`;
}

// บรรทัดสิทธิ์คอร์สใน Telegram — grant ไม่มี = Apps Script ยังเป็นเวอร์ชันเก่า (ไม่ได้แชร์อัตโนมัติ)
export function courseAccessLine(grant: AccessGrant | undefined) {
  if (grant?.status === "granted") return "📂 สิทธิ์คอร์ส: ✅ เปิดให้อัตโนมัติแล้ว";
  const reason =
    grant?.status === "skipped"
      ? "ยังไม่ได้ตั้ง COURSE_FOLDER_ID"
      : grant?.status === "failed"
        ? grant.error || "แชร์ไม่สำเร็จ"
        : "Apps Script ยังเป็นเวอร์ชันเก่า";
  return `📂 สิทธิ์คอร์ส: ⚠️ เปิดอัตโนมัติไม่สำเร็จ (${reason}) ต้องเพิ่มเอง`;
}

// ข้อความแจ้งเตือนคุณ Big ทาง Telegram (ภาษาไทย)
export function buildOwnerPaidText(order: Order, cfg: PaymentConfig, grant?: AccessGrant) {
  return [
    "💰 มีคนชำระเงินสำเร็จ",
    `เลขออเดอร์: ${order.id}`,
    `ชื่อ Facebook: ${order.name}`,
    `ยอด: ฿${baht(order.amount)}`,
    ...(discountLine(order) ? [discountLine(order) as string] : []),
    `เวลา: ${thTime(order.paidAt)}`,
    `เบอร์โทร: ${order.contact}`,
    `อีเมล: ${order.email}`,
    `ผู้โอน (จากสลิป): ${order.slipSender || "-"}`,
    `Ref: ${order.transRef || "-"}`,
    "",
    courseAccessLine(grant),
    `${cfg.siteUrl}/pay/${order.id}`,
  ].join("\n");
}

// ส่ง Telegram — ห้าม throw เด็ดขาด (การยืนยันการจ่ายของลูกค้าต้องสำเร็จแม้ Telegram ล่ม) คืน true/false และ log ไว้
export async function notifyTelegram(cfg: PaymentConfig, text: string): Promise<boolean> {
  if (!cfg.telegram.token || !cfg.telegram.chatId) {
    console.warn("telegram notify skipped: TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID not set");
    return false;
  }
  try {
    const res = await fetch(`${cfg.telegram.apiUrl}/bot${cfg.telegram.token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: cfg.telegram.chatId, text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!res.ok) {
      console.error("telegram notify failed", res.status, (await res.text().catch(() => "")).slice(0, 300));
      return false;
    }
    return true;
  } catch (err) {
    console.error("telegram notify failed", err);
    return false;
  }
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
