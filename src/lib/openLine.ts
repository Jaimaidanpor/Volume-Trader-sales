// ลิงก์ LINE OA — ใช้กับปุ่มติดต่อ/สอบถามทาง LINE (ปุ่มสมัครเรียนพาไป /member แล้ว)
//
// สำคัญ: อย่าใส่ onClick ที่ preventDefault() แล้วยิง "line://" เด็ดขาด
// เพราะ in-app browser ของ Messenger/Instagram บล็อก custom scheme เงียบ ๆ
// ทำให้กดปุ่มแล้วไม่มีอะไรเกิดขึ้น ส่วนลิงก์ https ด้านล่างนี้เปิดแอป LINE
// ได้เองทุกเบราว์เซอร์อยู่แล้ว (universal link) รวมถึงใน Messenger ด้วย
export const LINE_ID = "@419zhonc";
export const LINE_URL = "https://line.me/R/ti/p/@419zhonc";
