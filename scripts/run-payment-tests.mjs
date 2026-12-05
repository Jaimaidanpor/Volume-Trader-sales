// รันเทสต์ระบบชำระเงินทั้งชุดในเครื่อง — ไม่ใช้คีย์จริง ไม่ต่อ SlipOK/Google Sheet จริง
//   npm run build && npm run test:payment
// 1) unit: QR EMVCo (ยอด + CRC) และการเทียบบัญชีผู้รับ (node --test)
// 2) integration: เปิด mock SlipOK + next start (ORDER_STORE=file ในโฟลเดอร์ชั่วคราว) แล้วยิง HTTP ทุกเคส
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const MOCK_PORT = 4019;
const APP_PORT = 3459;
const tmp = mkdtempSync(path.join(tmpdir(), "vt-pay-test-"));

const env = {
  ...process.env,
  NODE_ENV: "production",
  ORDER_STORE: "file",
  SLIP_MAX_ATTEMPTS: "8",
  SLIP_GRACE_MINUTES: "2",
  ORDER_STORE_FILE: path.join(tmp, "orders.json"),
  ORDERS_SCRIPT_URL: "",
  // โหมดโอนเข้าเลขบัญชี: ไม่ตั้ง PROMPTPAY_ID และไม่ตั้ง RECEIVER_* (ใช้บัญชี SCB ค่าเริ่มต้นใน config)
  PROMPTPAY_ID: "",
  SLIPOK_API_KEY: "test-key",
  SLIPOK_BRANCH_ID: "99999",
  SLIPOK_API_URL: `http://localhost:${MOCK_PORT}/api/line/apikey`,
  SLIPOK_LOG: "1",
  RECEIVER_NAMES: "",
  RECEIVER_ACCOUNT_NO: "",
  BANK_ACCOUNT_NO: "",
  BANK_ACCOUNT_NAME: "",
  BANK_CODE: "",
  PAID_ACCESS_URL: "https://discord.gg/example-invite",
  PAID_ACCESS_LABEL: "เข้ากลุ่ม Discord ของคอร์ส",
  NEXT_PUBLIC_SITE_URL: `http://localhost:${APP_PORT}`,
  PAYMENT_TEST_AMOUNT: "",
  TELEGRAM_BOT_TOKEN: "TEST-BOT-TOKEN",
  TELEGRAM_CHAT_ID: "123456789",
  TELEGRAM_API_URL: `http://localhost:${MOCK_PORT}`,
  MOCK_SLIPOK_PORT: String(MOCK_PORT),
};

const procs = [];
const stopAll = () => { for (const p of procs) try { p.kill("SIGTERM"); } catch {} rmSync(tmp, { recursive: true, force: true }); };
process.on("exit", stopAll);

async function waitFor(url, ms = 30000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try { await fetch(url); return; } catch { await new Promise((r) => setTimeout(r, 300)); }
  }
  throw new Error(`timeout waiting for ${url}`);
}

let failed = 0;

console.log("── unit tests ──");
const unit = spawnSync(process.execPath, ["--conditions=react-server", "--no-warnings", "--test", "tests/*.test.ts"], { stdio: "inherit", env });
if (unit.status !== 0) failed++;

console.log("── integration tests (mock SlipOK + next start) ──");
procs.push(spawn(process.execPath, ["scripts/mock-slipok.mjs"], { env, stdio: "ignore" }));
procs.push(spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(APP_PORT)], { env, stdio: "ignore" }));
await waitFor(`http://localhost:${MOCK_PORT}/__calls`);
await waitFor(`http://localhost:${APP_PORT}/`);

const flow = spawnSync(process.execPath, ["scripts/test-payment-flow.mjs"], {
  stdio: "inherit",
  env: {
    ...env,
    BASE_URL: `http://localhost:${APP_PORT}`,
    MOCK_URL: `http://localhost:${MOCK_PORT}`,
    OUTBOX_FILE: path.join(tmp, "outbox.jsonl"),
    EXPECT_ACCESS_URL: "https://discord.gg/example-invite",
  },
});
if (flow.status !== 0) failed++;

stopAll();
console.log(failed ? "❌ payment tests FAILED" : "✅ payment tests passed");
process.exit(failed ? 1 : 0);
