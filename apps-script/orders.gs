/**
 * Volume Trader — ระบบออเดอร์ (โอนเข้าบัญชี + SlipOK)
 *
 * วิธีใช้: สร้างเป็น "โปรเจกต์ Apps Script แยก" (standalone) ที่ https://script.google.com
 * แล้วให้เปิด Google Sheet สมาชิกเดิม ("สมาชิก Volume Trader") ผ่าน Script property SHEET_ID
 * → ออเดอร์จะถูกเก็บในแท็บ "Orders" ที่ต่อท้ายสุดของ Sheet เดิม
 *
 * ⚠️ ไม่ต้องแตะ/ไม่ต้อง redeploy สคริปต์ของหน้า /member (สคริปต์นั้นใช้แท็บแรก getSheets()[0])
 *    โค้ดนี้สร้างแท็บ Orders ไว้ "ท้ายสุด" เสมอ — ห้ามลากแท็บ Orders ไปไว้เป็นแท็บแรก
 *
 * Script Properties (Project Settings → Script properties):
 *   SHEET_ID    = ไอดีของ Google Sheet เดิม (ส่วนกลางของ URL ระหว่าง /d/ กับ /edit)
 *                 ถ้าไม่ตั้ง จะใช้ Sheet ที่สคริปต์ผูกอยู่ (กรณีวางโค้ดใน Extensions → Apps Script ของ Sheet)
 *   SECRET      = รหัสลับยาว ๆ ค่าเดียวกับ ORDERS_SCRIPT_SECRET ใน Vercel
 *   FOLDER_ID   = (ไม่บังคับ) ไอดีโฟลเดอร์ Drive เก็บสลิป — ใช้โฟลเดอร์สลิปเดิมของ /member ได้
 *   COURSE_FOLDER_ID = (ไม่บังคับ) ไอดีโฟลเดอร์คอร์สเรียนใน Drive — จ่ายสำเร็จแล้วแชร์ให้อีเมลลูกค้าเป็น "ผู้มีสิทธิ์ดู" อัตโนมัติ
 *                 (Google ส่งอีเมลแจ้งการแชร์ให้ลูกค้าเอง) ไม่ตั้ง = ข้ามการแชร์ ทีมงานเพิ่มเอง
 * ดูขั้นตอนทั้งหมดใน PAYMENT_SETUP.md (ขั้นที่ 2)
 */

var SHEET_NAME = "Orders";
var COLS = ["id", "createdAt", "courseId", "courseName", "amount", "name", "email", "contact",
            "status", "qrExpiresAt", "attempts", "paidAt", "transRef", "slipSender", "slipUrl",
            // คอลัมน์ใหม่ต่อท้ายเท่านั้น (แถวเก่าเว้นว่างได้) — ห้ามสลับลำดับคอลัมน์เดิม
            "accessStatus", "accessFolderUrl"];
var FOLDER_PLACEHOLDER = "__COURSE_FOLDER_URL__"; // ต้องตรงกับ COURSE_FOLDER_PLACEHOLDER ในเว็บ (store.ts)
var SLIP_FOLDER = "Volume Trader - สลิปออเดอร์";

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var secret = PropertiesService.getScriptProperties().getProperty("SECRET");
    if (!secret || data.secret !== secret) return json_({ error: "unauthorized" });

    switch (data.action) {
      case "createOrder": return json_(createOrder_(data.order));
      case "getOrder":    return json_({ order: getOrder_(data.id) });
      case "updateOrder": return json_({ order: updateOrder_(data.id, data.patch || {}) });
      case "markPaid":    return json_(markPaid_(data));
      default:            return json_({ error: "unknown action" });
    }
  } catch (err) {
    return json_({ error: String(err) });
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// เปิด Spreadsheet: SHEET_ID (standalone) → ถ้าไม่ตั้ง ใช้ Sheet ที่สคริปต์ผูกอยู่
function spreadsheet_() {
  var id = (PropertiesService.getScriptProperties().getProperty("SHEET_ID") || "").trim();
  if (id) return SpreadsheetApp.openById(id);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error("ยังไม่ได้ตั้ง Script property SHEET_ID (สคริปต์นี้ไม่ได้ผูกกับ Sheet)");
  return ss;
}

function sheet_() {
  var ss = spreadsheet_();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    // ต่อท้ายสุดเสมอ — ไม่เปลี่ยนลำดับแท็บแรกที่หน้า /member ใช้ (getSheets()[0])
    sh = ss.insertSheet(SHEET_NAME, ss.getSheets().length);
    sh.appendRow(COLS);
    sh.setFrozenRows(1);
    // เก็บทุกช่องเป็นข้อความ กันเบอร์โทรขึ้นต้น 0 หาย / วันที่ถูกแปลง
    sh.getRange(1, 1, sh.getMaxRows(), COLS.length).setNumberFormat("@");
  }
  ensureColumns_(sh);
  return sh;
}

// แท็บ Orders ที่สร้างไว้ก่อนมีคอลัมน์ใหม่: เติมหัวคอลัมน์ที่ขาดต่อท้าย (ไม่ย้ายคอลัมน์เดิม)
function ensureColumns_(sh) {
  if (sh.getMaxColumns() < COLS.length) sh.insertColumnsAfter(sh.getMaxColumns(), COLS.length - sh.getMaxColumns());
  var last = sh.getLastColumn();
  if (last < COLS.length) {
    sh.getRange(1, last + 1, 1, COLS.length - last).setValues([COLS.slice(last)]);
    sh.getRange(1, last + 1, sh.getMaxRows(), COLS.length - last).setNumberFormat("@");
  }
}

function findRow_(sh, col, value) {
  if (!value) return -1;
  var r = sh.getRange(2, col, Math.max(1, sh.getLastRow() - 1), 1)
    .createTextFinder(String(value)).matchEntireCell(true).findNext();
  return r ? r.getRow() : -1;
}

function rowToOrder_(sh, row) {
  var v = sh.getRange(row, 1, 1, COLS.length).getValues()[0];
  var o = {};
  for (var i = 0; i < COLS.length; i++) o[COLS[i]] = v[i] === "" ? undefined : String(v[i]);
  o.amount = Number(o.amount);
  o.attempts = Number(o.attempts || 0);
  return o;
}

function writeOrder_(sh, row, o) {
  var vals = COLS.map(function (c) { return o[c] === undefined || o[c] === null ? "" : String(o[c]); });
  sh.getRange(row, 1, 1, COLS.length).setNumberFormat("@").setValues([vals]);
}

function createOrder_(order) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = sheet_();
    if (findRow_(sh, 1, order.id) > 0) return { error: "duplicate id" };
    writeOrder_(sh, sh.getLastRow() + 1, order);
    return { ok: true };
  } finally { lock.releaseLock(); }
}

function getOrder_(id) {
  var sh = sheet_();
  var row = findRow_(sh, 1, id);
  return row > 0 ? rowToOrder_(sh, row) : null;
}

function updateOrder_(id, patch) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = sheet_();
    var row = findRow_(sh, 1, id);
    if (row < 0) return null;
    var o = rowToOrder_(sh, row);
    // อนุญาตให้แก้แค่ 2 ช่องนี้จากหน้าเว็บ
    if (patch.qrExpiresAt) o.qrExpiresAt = patch.qrExpiresAt;
    if (patch.attempts !== undefined) o.attempts = Number(patch.attempts);
    // นับครั้งแบบ atomic (ภายใต้ lock) กันคำขอพร้อมกันนับทับกัน
    if (patch.attemptsInc) o.attempts = Number(o.attempts || 0) + 1;
    writeOrder_(sh, row, o);
    return o;
  } finally { lock.releaseLock(); }
}

// เปลี่ยนสถานะเป็น paid แบบ atomic: เช็คออเดอร์ยัง pending + transRef ไม่ซ้ำกับออเดอร์ไหนเลย
function markPaid_(d) {
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  var o, sh, row;
  try {
    sh = sheet_();
    row = findRow_(sh, 1, d.orderId);
    if (row < 0) return { ok: false, reason: "not_found" };
    o = rowToOrder_(sh, row);
    if (o.status === "paid") return { ok: false, reason: "already_paid", order: o };
    var transCol = COLS.indexOf("transRef") + 1;
    if (findRow_(sh, transCol, d.transRef) > 0) return { ok: false, reason: "duplicate_slip", order: o };

    o.status = "paid";
    o.paidAt = d.paidAt;
    o.transRef = d.transRef;
    o.slipSender = d.slipSender || "";
    writeOrder_(sh, row, o);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }

  // งานที่ช้า ทำหลังปลดล็อก (ถ้าพลาดก็ไม่กระทบสถานะ paid)
  // 1) แชร์โฟลเดอร์คอร์สให้อีเมลลูกค้า — ทำครั้งเดียวต่อออเดอร์ (ออเดอร์ที่จ่ายแล้วจะไม่มาถึงตรงนี้อีก)
  var grant = grantCourseAccess_(o.email);
  o.accessStatus = grant.status === "failed" ? "failed: " + grant.error : grant.status;
  o.accessFolderUrl = grant.folderUrl || "";
  try {
    var c0 = COLS.indexOf("accessStatus") + 1;
    sh.getRange(row, c0, 1, 2).setNumberFormat("@").setValues([[o.accessStatus, o.accessFolderUrl]]);
  } catch (err) { console.error("write access status failed", err); }

  try {
    if (d.slip && String(d.slip).indexOf("data:image/") === 0) {
      o.slipUrl = saveSlip_(d.slip, o.id);
      sh.getRange(row, COLS.indexOf("slipUrl") + 1).setValue(o.slipUrl);
    }
  } catch (err) { console.error("save slip failed", err); }

  try {
    var n = d.notify || {};
    // เลือกฉบับตามผลแชร์จริง: แชร์สำเร็จ → ฉบับมีปุ่มโฟลเดอร์ (แทนลิงก์), ไม่งั้นฉบับปกติ
    var html = n.customerEmailHtml;
    if (grant.status === "granted" && n.customerEmailHtmlGranted && grant.folderUrl) {
      html = String(n.customerEmailHtmlGranted).split(FOLDER_PLACEHOLDER).join(grant.folderUrl);
    }
    if (html && o.email) {
      MailApp.sendEmail({ to: o.email, subject: n.customerSubject || "ชำระเงินสำเร็จ", htmlBody: html, name: "Volume Trader" });
    }
    // แจ้งเจ้าของทาง Telegram จากฝั่งเว็บแล้ว — ไม่ส่งอีเมลแจ้งเจ้าของ
  } catch (err) { console.error("send mail failed", err); }

  return { ok: true, order: o, accessGrant: grant };
}

// แชร์โฟลเดอร์คอร์สให้ email เป็น Viewer — ห้าม throw (การจ่ายต้องสำเร็จเสมอ)
// ใช้ DriveApp.addViewer: Google ส่งอีเมลแจ้งการแชร์ถึงลูกค้าให้เอง ไม่ต้องเปิด Advanced Drive Service
function grantCourseAccess_(email) {
  var id = (PropertiesService.getScriptProperties().getProperty("COURSE_FOLDER_ID") || "").trim();
  if (!id) return { status: "skipped" };
  if (!email) return { status: "failed", error: "ไม่มีอีเมล" };
  try {
    var folder = DriveApp.getFolderById(id);
    folder.addViewer(String(email).trim());
    return { status: "granted", folderUrl: folder.getUrl() };
  } catch (err) {
    // เช่น อีเมลที่ไม่ใช่บัญชี Google / สคริปต์ไม่มีสิทธิ์แก้ไขโฟลเดอร์
    return { status: "failed", error: String((err && err.message) || err).slice(0, 200) };
  }
}

function saveSlip_(dataUrl, orderId) {
  var parts = dataUrl.split(",");
  var meta = parts[0];
  var contentType = meta.substring(meta.indexOf(":") + 1, meta.indexOf(";"));
  var ext = contentType.split("/")[1] || "jpg";
  var blob = Utilities.newBlob(Utilities.base64Decode(parts[1]), contentType, "slip-" + orderId + "." + ext);
  var folderId = PropertiesService.getScriptProperties().getProperty("FOLDER_ID");
  var folder;
  if (folderId) folder = DriveApp.getFolderById(folderId);
  else {
    var it = DriveApp.getFoldersByName(SLIP_FOLDER);
    folder = it.hasNext() ? it.next() : DriveApp.createFolder(SLIP_FOLDER);
  }
  return folder.createFile(blob).getUrl();
}

// กด Run ฟังก์ชันนี้ 1 ครั้งในหน้า Apps Script เพื่อขอสิทธิ์ทั้งหมด และสร้างแท็บ Orders
// สิทธิ์ที่จะถูกถาม (ตรวจจากโค้ดอัตโนมัติ): Google Sheets (เปิด Sheet ด้วย SHEET_ID),
// Google Drive (บันทึกสลิป), ส่งอีเมลในนามคุณ (อีเมลยืนยันถึงลูกค้า)
// ผลลัพธ์ดูได้ที่ Execution log ด้านล่าง
function setup() {
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty("SECRET")) throw new Error("ยังไม่ได้ตั้ง Script property SECRET");

  var ss = spreadsheet_();
  var firstBefore = ss.getSheets()[0].getName();
  var sh = sheet_();
  var tabs = ss.getSheets().map(function (s) { return s.getName(); });
  if (tabs[0] !== firstBefore) throw new Error("ลำดับแท็บแรกเปลี่ยน (" + firstBefore + " → " + tabs[0] + ") — กรุณาลากแท็บ " + firstBefore + " กลับไปไว้แรกสุด");
  if (tabs[0] === SHEET_NAME && tabs.length > 1) throw new Error("แท็บ Orders อยู่เป็นแท็บแรก — กรุณาลากไปไว้ท้ายสุด (หน้า /member ใช้แท็บแรก)");

  // Drive: ถ้าตั้ง FOLDER_ID ให้ตรวจว่าเปิดโฟลเดอร์ได้จริง
  var folderId = (props.getProperty("FOLDER_ID") || "").trim();
  var folderName = folderId ? DriveApp.getFolderById(folderId).getName() : "(ไม่ได้ตั้ง — จะสร้างโฟลเดอร์ \"" + SLIP_FOLDER + "\" เองเมื่อมีสลิปแรก)";
  DriveApp.getRootFolder();
  var quota = MailApp.getRemainingDailyQuota();

  // โฟลเดอร์คอร์ส: ถ้าตั้ง COURSE_FOLDER_ID ต้องเปิดได้ (ใช้สิทธิ์ Drive เดิม ไม่ขอสิทธิ์เพิ่ม)
  var courseId = (props.getProperty("COURSE_FOLDER_ID") || "").trim();
  var courseInfo = "(ไม่ได้ตั้ง COURSE_FOLDER_ID — จะไม่แชร์โฟลเดอร์คอร์สอัตโนมัติ)";
  if (courseId) {
    var course = DriveApp.getFolderById(courseId); // เปิดไม่ได้ = throw ให้เห็นใน log ทันที
    courseInfo = course.getName() + " (" + course.getUrl() + ") — ต้องเป็นโฟลเดอร์ของบัญชีนี้ (หรือมีสิทธิ์ผู้แก้ไข) จึงจะแชร์ได้";
  }

  Logger.log("✅ setup สำเร็จ");
  Logger.log("Sheet: " + ss.getName() + " | แท็บ: " + tabs.join(", ") + " | แท็บแรก (ของ /member): " + tabs[0]);
  Logger.log("แท็บออเดอร์: " + sh.getName() + " (" + Math.max(0, sh.getLastRow() - 1) + " ออเดอร์)");
  Logger.log("โฟลเดอร์สลิป: " + folderName);
  Logger.log("โฟลเดอร์คอร์ส (แชร์อัตโนมัติ): " + courseInfo);
  Logger.log("โควตาอีเมลวันนี้เหลือ: " + quota);
}
