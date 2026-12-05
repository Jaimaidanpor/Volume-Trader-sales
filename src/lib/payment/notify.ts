import "server-only";
import type { PaymentConfig } from "./config";
import type { Order } from "./types";
import { ACCESS_FALLBACK_NOTE, VIDEO_ACCESS_NOTE } from "./messages";

const baht = (n: number) => n.toLocaleString("th-TH", { maximumFractionDigits: 2 });
const thTime = (iso?: string) =>
  (iso ? new Date(iso) : new Date()).toLocaleString("th-TH", { timeZone: "Asia/Bangkok", dateStyle: "medium", timeStyle: "medium" });


// อีเมลถึงลูกค้าหลังจ่ายสำเร็จ — Apps Script ส่งผ่าน MailApp (Gmail ของคุณ Big)
export function buildCustomerEmail(order: Order, cfg: PaymentConfig) {
  const payUrl = `${cfg.siteUrl}/pay/${order.id}`;
  const access = cfg.access.url
    ? `<p style="margin:24px 0"><a href="${escapeHtml(cfg.access.url)}" style="background:#D9B565;color:#0A2418;padding:14px 28px;border-radius:999px;font-weight:bold;text-decoration:none">${escapeHtml(cfg.access.label)}</a></p>
       <p style="font-size:13px;color:#4A5A50">หรือคัดลอกลิงก์: ${escapeHtml(cfg.access.url)}</p>`
    : `<p>${ACCESS_FALLBACK_NOTE}ค่ะ</p>`;

  const html = `
  <div style="font-family:Tahoma,sans-serif;max-width:560px;margin:auto;color:#14261C">
    <h2 style="color:#0A2418">ชำระเงินสำเร็จ 🎉</h2>
    <p>สวัสดีค่ะคุณ ${escapeHtml(order.name)} ขอบคุณที่สมัครคอร์ส <b>${escapeHtml(order.courseName)}</b></p>
    <p>เลขออเดอร์: <b>${order.id}</b><br/>ยอดชำระ: <b>฿${baht(order.amount)}</b></p>
    ${access}
    <p>📺 ${VIDEO_ACCESS_NOTE}ค่ะ</p>
    <p style="font-size:13px;color:#4A5A50">ดูสถานะออเดอร์ได้ที่ ${payUrl}</p>
  </div>`;

  return { subject: `ชำระเงินสำเร็จ — ${order.courseName} (${order.id})`, html };
}

// ข้อความแจ้งเตือนคุณ Big ทาง Telegram (ภาษาไทย)
export function buildOwnerPaidText(order: Order, cfg: PaymentConfig) {
  return [
    "💰 มีคนชำระเงินสำเร็จ",
    `เลขออเดอร์: ${order.id}`,
    `ชื่อ Facebook: ${order.name}`,
    `ยอด: ฿${baht(order.amount)}`,
    `เวลา: ${thTime(order.paidAt)}`,
    `เบอร์โทร: ${order.contact}`,
    `อีเมล: ${order.email}`,
    `ผู้โอน (จากสลิป): ${order.slipSender || "-"}`,
    `Ref: ${order.transRef || "-"}`,
    "",
    "👉 อย่าลืมเปิดสิทธิ์ดูวิดีโอให้ Gmail นี้",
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
