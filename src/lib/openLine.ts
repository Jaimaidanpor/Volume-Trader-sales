export const LINE_ID = "@419zhonc";
export const LINE_URL = "https://line.me/R/ti/p/@419zhonc";

const LINE_APP = "line://ti/p/@419zhonc";

/** Android intent: บังคับเปิดแอป LINE ผ่าน Chrome — ทะลุ webview ของ Messenger ได้ */
const LINE_INTENT =
  "intent://ti/p/@419zhonc#Intent;scheme=line;package=jp.naver.line.android;" +
  `S.browser_fallback_url=${encodeURIComponent(LINE_URL)};end`;

/** event ที่ให้ <OpenInBrowserModal /> คอยฟัง เพื่อเด้งวิธีเปิดด้วยเบราว์เซอร์จริง */
export const OPEN_IN_BROWSER_EVENT = "volumetrader:open-in-browser";

const ua = () => (typeof navigator === "undefined" ? "" : navigator.userAgent || "");

export const isIOS = () => /iPhone|iPad|iPod/i.test(ua());
export const isAndroid = () => /Android/i.test(ua());
export const isMobile = () => isIOS() || isAndroid();

/**
 * In-app browser ที่บล็อก custom scheme (line://) และ target="_blank"
 * หมายเหตุ: ไม่นับเบราว์เซอร์ในแอป LINE เอง เพราะ line:// ใช้งานได้ปกติอยู่แล้ว
 */
export function isInAppBrowser() {
  const u = ua();
  if (/\bLine\//i.test(u)) return false;
  return /FBAN|FBAV|FB_IAB|FBIOS|FB4A|Messenger|Instagram|MicroMessenger|TikTok|Twitter|Snapchat/i.test(u);
}

function showOpenInBrowserHelp() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_IN_BROWSER_EVENT));
}

/**
 * เรียกเมื่อกดปุ่มสมัครเรียน
 * - เบราว์เซอร์ปกติ (มือถือ) : line:// แล้ว fallback เป็น https ถ้าไม่มีแอป
 * - Messenger/IG บน Android  : intent:// บังคับเปิดแอป LINE / เด้ง Chrome
 * - Messenger/IG บน iOS      : เด้งวิธีเปิดด้วย Safari (iOS บล็อกทุก scheme)
 * - Desktop                   : เปิดแท็บใหม่
 */
export function openLine(e?: React.MouseEvent) {
  if (typeof window === "undefined") return;

  const inApp = isInAppBrowser();

  // ── Desktop ────────────────────────────────────────────────
  if (!isMobile()) {
    if (e) e.preventDefault();
    window.open(LINE_URL, "_blank", "noopener,noreferrer");
    return;
  }

  // ── iOS ใน Messenger/IG : บังคับไม่ได้เลย ต้องบอกวิธี ──────
  if (inApp && isIOS()) {
    if (e) e.preventDefault();
    showOpenInBrowserHelp();
    return;
  }

  if (e) e.preventDefault();

  // ถ้าแอป LINE เปิดขึ้นมาจริง หน้าเว็บจะถูกซ่อน → ยกเลิก fallback
  let settled = false;
  const cancel = () => {
    if (document.hidden) settled = true;
  };
  document.addEventListener("visibilitychange", cancel);
  window.addEventListener("pagehide", cancel);

  const cleanup = () => {
    document.removeEventListener("visibilitychange", cancel);
    window.removeEventListener("pagehide", cancel);
  };

  // ── Android ใน Messenger/IG : intent:// ทะลุ webview ───────
  if (inApp && isAndroid()) {
    window.location.href = LINE_INTENT;
    window.setTimeout(() => {
      cleanup();
      if (!settled && !document.hidden) showOpenInBrowserHelp();
    }, 2000);
    return;
  }

  // ── เบราว์เซอร์ปกติบนมือถือ ────────────────────────────────
  window.location.href = LINE_APP;
  window.setTimeout(() => {
    cleanup();
    // ไม่มีแอป LINE → พาไปหน้าเว็บ LINE แทน (ไม่ปล่อยให้ปุ่มด้าน)
    if (!settled && !document.hidden) window.location.href = LINE_URL;
  }, 1200);
}
