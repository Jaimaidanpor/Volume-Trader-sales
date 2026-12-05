// ราคาคอร์ส — แหล่งเดียวของตัวเลขราคา (หน้าแรก /, หน้า /member, ระบบชำระเงิน /checkout + /pay)
// แก้ราคาที่ไฟล์นี้ที่เดียว ห้ามเขียนตัวเลขราคาซ้ำในไฟล์อื่น
export const PRICE_VALUE = 5900; // ยอดที่ต้องชำระจริง (บาท)
export const FULL_PRICE_VALUE = 14900; // ราคาปกติ (บาท)
export const TOTAL_VALUE_VALUE = 24900; // มูลค่ารวมใน value stack หน้าแรก (บาท)

const fmt = (n: number) => n.toLocaleString("en-US");
// NBSP ระหว่าง ฿ กับตัวเลข (กฎ typography ไทยของโปรเจกต์)
export const formatBaht = (n: number) => `฿ ${fmt(n)}`;
