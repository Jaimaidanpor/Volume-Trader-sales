"use client";

import { useEffect, useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  LINE_URL,
  LINE_ID,
  OPEN_IN_BROWSER_EVENT,
  isInAppBrowser,
  isIOS,
} from "@/lib/openLine";

const SITE_URL =
  typeof window !== "undefined" ? window.location.href : "https://www.volumetalkspro.com";

export default function OpenInBrowserModal() {
  const [open, setOpen] = useState(false);
  const [showBar, setShowBar] = useState(false);
  const [ios, setIos] = useState(false);
  const [copied, setCopied] = useState<"line" | "site" | null>(null);

  useEffect(() => {
    setIos(isIOS());
    if (isInAppBrowser()) setShowBar(true);

    const onHelp = () => setOpen(true);
    window.addEventListener(OPEN_IN_BROWSER_EVENT, onHelp);
    return () => window.removeEventListener(OPEN_IN_BROWSER_EVENT, onHelp);
  }, []);

  const copy = useCallback(async (text: string, which: "line" | "site") => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(which);
    setTimeout(() => setCopied(null), 2000);
  }, []);

  return (
    <>
      {/* ── แถบเตือนล่างจอ: ขึ้นเองเมื่อเปิดจาก Messenger / IG ── */}
      <AnimatePresence>
        {showBar && !open && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            className="fixed bottom-0 left-0 right-0 z-[90] px-3 pb-3"
          >
            <div
              className="mx-auto flex max-w-md items-center gap-3 rounded-2xl px-4 py-3 shadow-2xl"
              style={{ background: "#1A2E1A", border: "1px solid rgba(255,179,0,0.35)" }}
            >
              <span className="text-xl">📱</span>
              <p className="flex-1 text-xs leading-snug text-green-100">
                คุณกำลังเปิดในแอป Messenger
                <br />
                <span className="text-[11px] text-green-300">
                  เปิดด้วยเบราว์เซอร์ เพื่อทักไลน์ได้ทันที
                </span>
              </p>
              <button
                onClick={() => setOpen(true)}
                className="shrink-0 rounded-full px-4 py-2 text-xs font-bold"
                style={{ background: "linear-gradient(135deg,#FFB300,#FFA000)", color: "#1A2E1A" }}
              >
                วิธีเปิด
              </button>
              <button
                onClick={() => setShowBar(false)}
                aria-label="ปิด"
                className="shrink-0 px-1 text-lg leading-none text-green-400"
              >
                ×
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Modal บอกวิธี ── */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-3 sm:items-center"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ y: 60, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 60, opacity: 0, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
              onClick={(ev) => ev.stopPropagation()}
              className="w-full max-w-md rounded-3xl p-6 shadow-2xl"
              style={{ background: "#FFF8F0" }}
            >
              <div className="mb-1 text-center text-3xl">💬</div>
              <h3
                className="mb-2 text-center text-xl font-bold"
                style={{ color: "#1A2E1A", fontFamily: "var(--font-playfair)" }}
              >
                เปิดด้วยเบราว์เซอร์ก่อนนะคะ
              </h3>
              <p className="mb-5 text-center text-sm" style={{ color: "#2D2D2D" }}>
                แอป Messenger ไม่อนุญาตให้เปิดแอป LINE โดยตรง
                <br />
                ทำตาม 2 ขั้นตอนนี้ได้เลยค่ะ
              </p>

              <ol className="mb-5 space-y-3">
                <li className="flex gap-3 rounded-2xl bg-white p-3 shadow-sm">
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                    style={{ background: "#FFB300", color: "#1A2E1A" }}
                  >
                    1
                  </span>
                  <span className="text-sm" style={{ color: "#2D2D2D" }}>
                    {ios ? (
                      <>
                        กดปุ่ม <b>•••</b> (หรือ <b>⇱</b>) มุมขวาล่าง แล้วเลือก{" "}
                        <b>&ldquo;เปิดใน Safari&rdquo;</b>
                      </>
                    ) : (
                      <>
                        กดปุ่ม <b>⋮</b> มุมขวาบน แล้วเลือก{" "}
                        <b>&ldquo;เปิดในเบราว์เซอร์&rdquo;</b> (Chrome)
                      </>
                    )}
                  </span>
                </li>
                <li className="flex gap-3 rounded-2xl bg-white p-3 shadow-sm">
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                    style={{ background: "#FFB300", color: "#1A2E1A" }}
                  >
                    2
                  </span>
                  <span className="text-sm" style={{ color: "#2D2D2D" }}>
                    กดปุ่ม <b>สมัครเรียน ฿5,900</b> อีกครั้ง → เข้า LINE ได้เลย
                  </span>
                </li>
              </ol>

              <div className="mb-3 rounded-2xl border border-dashed p-3" style={{ borderColor: "#C9A96E" }}>
                <p className="mb-2 text-center text-xs" style={{ color: "#6B7280" }}>
                  หรือเพิ่มเพื่อน LINE ด้วย ID นี้
                </p>
                <p className="mb-3 text-center text-lg font-bold tracking-wide" style={{ color: "#1A2E1A" }}>
                  {LINE_ID}
                </p>
                <button
                  onClick={() => copy(LINE_ID, "line")}
                  className="w-full rounded-full py-2.5 text-sm font-bold transition"
                  style={{ background: "#06C755", color: "#fff" }}
                >
                  {copied === "line" ? "✓ คัดลอกแล้ว" : "คัดลอก LINE ID"}
                </button>
              </div>

              <button
                onClick={() => copy(SITE_URL, "site")}
                className="mb-2 w-full rounded-full border py-2.5 text-sm font-semibold"
                style={{ borderColor: "#C9A96E", color: "#6B3FA0" }}
              >
                {copied === "site" ? "✓ คัดลอกลิงก์เว็บแล้ว" : "คัดลอกลิงก์เว็บไซต์"}
              </button>

              <a
                href={LINE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mb-3 block w-full rounded-full py-2.5 text-center text-sm font-semibold"
                style={{ color: "#6B3FA0" }}
              >
                ลองเปิด LINE อีกครั้ง →
              </a>

              <button
                onClick={() => setOpen(false)}
                className="w-full py-1 text-xs"
                style={{ color: "#9CA3AF" }}
              >
                ปิดหน้าต่างนี้
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
