/**
 * Volume Trader — ระบบออเดอร์ (QR พร้อมเพย์ + SlipOK)
 * วางโค้ดนี้ใน Apps Script ของ Google Sheet ตัวใหม่ "ออเดอร์ Volume Trader"
 * (แยกจาก Sheet สมาชิกเดิม เพื่อไม่ให้กระทบหน้า /member ที่ใช้งานจริงอยู่)
 *
 * ต้องตั้ง Script Properties (Project Settings → Script properties):
 *   SECRET      = รหัสลับยาว ๆ ค่าเดียวกับ ORDERS_SCRIPT_SECRET ใน Vercel
 *   FOLDER_ID   = (ไม่บังคับ) ไอดีโฟลเดอร์ Drive ที่เก็บสลิปออเดอร์ที่จ่ายแล้ว
 * ดูขั้นตอนทั้งหมดใน PAYMENT_SETUP.md
 */

var SHEET_NAME = "Orders";
var COLS = ["id", "createdAt", "courseId", "courseName", "amount", "name", "email", "contact",
            "status", "qrExpiresAt", "attempts", "paidAt", "transRef", "slipSender", "slipUrl"];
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

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(COLS);
    sh.setFrozenRows(1);
    // เก็บทุกช่องเป็นข้อความ กันเบอร์โทรขึ้นต้น 0 หาย / วันที่ถูกแปลง
    sh.getRange(1, 1, sh.getMaxRows(), COLS.length).setNumberFormat("@");
  }
  return sh;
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
  try {
    if (d.slip && String(d.slip).indexOf("data:image/") === 0) {
      o.slipUrl = saveSlip_(d.slip, o.id);
      sh.getRange(row, COLS.indexOf("slipUrl") + 1).setValue(o.slipUrl);
    }
  } catch (err) { console.error("save slip failed", err); }

  try {
    var n = d.notify || {};
    if (n.customerEmailHtml && o.email) {
      MailApp.sendEmail({ to: o.email, subject: n.customerSubject || "ชำระเงินสำเร็จ", htmlBody: n.customerEmailHtml, name: "Volume Trader" });
    }
    if (n.ownerEmail) {
      MailApp.sendEmail({ to: n.ownerEmail, subject: n.ownerSubject || ("ออเดอร์ใหม่ " + o.id), body: (n.ownerText || "") + (o.slipUrl ? "\nสลิป: " + o.slipUrl : "") });
    }
  } catch (err) { console.error("send mail failed", err); }

  return { ok: true, order: o };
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

// กด Run ฟังก์ชันนี้ 1 ครั้งในหน้า Apps Script เพื่อขอสิทธิ์ Sheet/Drive/Gmail และสร้างแท็บ Orders
function setup() {
  sheet_();
  DriveApp.getRootFolder();
  MailApp.getRemainingDailyQuota();
}
