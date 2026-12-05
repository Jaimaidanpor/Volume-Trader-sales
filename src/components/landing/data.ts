// ข้อมูลหน้าขายทั้งหมดของหน้าแรก (/) — ข้อความคัดลอกมาจากหน้าแรกเดิม (ก่อน redesign) ห้ามแต่งตัวเลข/รีวิว/คำอ้างใหม่
// (ใส่ \u00A0 = NBSP ระหว่างสัญลักษณ์เงินกับตัวเลข และ \u2060 = word joiner กันตัดคำกลางคำ)

export { LINE_URL, LINE_ID } from "@/lib/openLine";
import { PRICE_VALUE, FULL_PRICE_VALUE, TOTAL_VALUE_VALUE, formatBaht } from "@/lib/pricing";

export const YOUTUBE_URL = "https://www.youtube.com/@volumetraderwhale";
export const FACEBOOK_URL = "https://www.facebook.com/VolumeTalks";

// ราคามาจาก src/lib/pricing.ts ที่เดียว (ใช้ร่วมกับ /member และระบบชำระเงิน)
export const PRICE = formatBaht(PRICE_VALUE);
export const FULL_PRICE = formatBaht(FULL_PRICE_VALUE);
export const TOTAL_VALUE = formatBaht(TOTAL_VALUE_VALUE);
export { PRICE_VALUE };
export const DISCOUNT_BADGE = "ลด 60%";

export const SEATS_LEFT = 3;
export const TOTAL_SEATS = 50;
export const BATCH = "รุ่นที่ 3";

export const urgency = {
  seatsPrefix: "🔥 เหลือเพียง",
  seats: `${SEATS_LEFT} ที่นั่ง`,
  atPrice: `ในราคา ${PRICE}`,
  suffix: "— ครบแล้วปรับเต็มราคา!",
  viewersSuffix: "คนกำลังดูอยู่ตอนนี้",
  cta: "สมัครเลย\u00A0→",
};

export const hero = {
  badge: "⚠️ คนส่วนใหญ่เทรดแบบ “เดา” — คุณจะไม่เป็นแบบนั้น\u2060อีก\u2060ต่อ\u2060ไป",
  badgeText: "คนส่วนใหญ่เทรดแบบ “เดา” — คุณจะไม่เป็นแบบนั้น\u2060อีก\u2060ต่อ\u2060ไป",
  h1: ["ทำไมคุณถึงยังขาดทุน", "ทั้งที่ดูกราฟ", "ทุกวัน?"],
  subPre: "เพราะคุณกำลังดูแค่",
  subLine: "“เส้น”",
  subMid: "บนกราฟ — แต่ไม่เห็น",
  subForce: "“แรง\u2060ซื้อ\u2060แรง\u2060ขาย”",
  subPost: "ที่แท้จริง\u2060ที่\u2060อยู่\u2060เบื้อง\u2060หลัง",
  bullets: [
    { emoji: "😤", text: "เข้าออกผิดจังหวะซ้ำๆ ทั้งที่ตั้ง SL ไว้แล้ว" },
    { emoji: "😰", text: "ถูก Stop Hunt บ่อยจนไม่กล้าเทรด" },
    { emoji: "😩", text: "เห็นราคาวิ่งตามที่วิเคราะห์ แต่ตัวเองไม่ได้กำไร" },
  ],
  transition: "ปัญหาเหล่านี้มีคำตอบเดียวค่ะ — คุณต้องเรียนรู้ที่จะอ่าน Volume",
  youtube: "ดูวิดีโอวิเคราะห์จริงของเราบน YouTube\u00A0→",
  cta: "ใช่! อยากเรียนอ่าน Volume\u00A0→",
  priceNote: "ราคาพิเศษ",
  urgencyStrip: "3 ที่นั่งสุดท้าย",
  cardTitle: "Volume Profile & Order Flow",
  before: { tag: "BEFORE", title: "เทรดแบบเดา ❌", desc: "ดูแค่เส้นกราฟ — ไม่รู้ว่า\u2060ใคร\u2060ซื้อ ใคร\u2060ขาย" },
  after: { tag: "AFTER", title: "✅ อ่าน Volume เป็น", desc: "รู้ว่า Smart Money อยู่\u2060ที่\u2060ไหน" },
  metrics: [
    { label: "Buy Volume", value: "+68.4%" },
    { label: "Sell Volume", value: "31.6%" },
    { label: "Delta", value: "+4,280" },
    { label: "VWAP", value: "1,842.50" },
  ],
  // กราฟ "X-ray แท่งเทียน" (Footprint / Order Flow) — ตัวเลขสมมติเพื่อประกอบภาพ
  // rows เรียงจากราคาสูง → ต่ำ, แต่ละแถว [sell lot, buy lot]
  // ยอดรวม 4 แท่ง: Buy 7,955 / Sell 3,675 → Buy 68.4% · Sell 31.6% · Delta +4,280 (ตรงกับ metrics ด้านบน)
  footprint: {
    levels: 8, // จำนวนระดับราคาทั้งกราฟ (0 = ต่ำสุด)
    candles: [
      { high: 5, open: 4, close: 2, rows: [[180, 140], [320, 150], [410, 190], [290, 230], [120, 140]] },
      { high: 4, open: 1, close: 3, rows: [[150, 210], [240, 380], [310, 520], [260, 300], [90, 140]] },
      { high: 6, open: 3, close: 5, rows: [[120, 460], [210, 690], [260, 880], [180, 520], [60, 210]] },
      { high: 7, open: 4, close: 7, rows: [[70, 420], [110, 760], [140, 940], [105, 480], [50, 195]] },
    ] as { high: number; open: number; close: number; rows: [number, number][] }[],
    sellLabel: "Sell (Lot)",
    buyLabel: "Buy (Lot)",
    deltaLabel: "Delta = Buy\u00A0−\u00A0Sell",
    legendBuy: "ซื้อ\u2060ชนะ\u2060ขาด",
    legendSell: "ขาย\u2060ชนะ\u2060ขาด",
    legendPoc: "POC (Volume\u00A0สูง\u2060สุด)",
    caption: "*ภาพ\u2060ตัวอย่าง ตัวเลข\u2060สมมติ",
  },
  floatBadge: "16 บทเรียน • เรียนตลอดชีพ",
};

export const pain = {
  tag: "เรื่องจริงที่นักเทรดเจอ",
  h2: "คุณเคยรู้สึกแบบนี้ไหม?",
  sub: "ถ้าใช่ — คุณไม่ได้อยู่คนเดียวค่ะ",
  points: [
    { emoji: "🤦‍♀️", text: "เปิด position แล้วราคาวิ่งสวน ทั้งที่ pattern ชัดมาก" },
    { emoji: "📉", text: "ตัดขาดทุน SL แล้วราคากลับมาทันที ซ้ำๆ ทุกครั้ง" },
    { emoji: "🎰", text: "รู้สึกว่าการเทรดมันเหมือนพนันมากกว่าทักษะ" },
    { emoji: "😤", text: "ดู indicator เยอะมาก แต่ยิ่งดูยิ่งสับสน" },
    { emoji: "💸", text: "เสียเงินไปกับ indicator และ signal ที่ไม่ work" },
  ],
  empathy: "ถ้าคุณรู้สึกแบบนี้ — นั่นไม่ใช่ความผิดของคุณค่ะ",
  pivotPre: "ตลาดถูกขับเคลื่อนด้วย",
  pivotVolume: "Volume",
  pivotMid: "ไม่ใช่ indicator แต่ไม่มีใครสอนเรื่องนี้อย่างจริงจัง...",
  pivotEnd: "จน\u2060กระทั่ง\u2060ตอน\u2060นี้",
};

export const solution = {
  tag: "วิธีแก้ปัญหา",
  intro: "แนะนำ: หลักสูตร",
  h2a: "Volume Profile &",
  h2b: "Order Flow Trading",
  sub: "หลักสูตรเดียวในไทยที่สอน Volume Profile + Order Flow อย่างครบวงจร",
  transformations: [
    { from: "เดาทิศทาง", to: "รู้ว่า Smart Money เข้าตรงไหน" },
    { from: "โดน Stop Hunt", to: "รู้จุดที่ตลาดจะ Reverse จริงๆ" },
    { from: "เทรดแบบพนัน", to: "มีระบบที่ทำซ้ำได้" },
  ],
  tableHead: { label: "หัวข้อ", before: "❌ ก่อนเรียน", after: "✅ หลังเรียน" },
  rows: [
    { label: "การ\u2060วิเคราะห์", before: "ดูแค่เส้น MA/RSI", after: "อ่าน Volume Profile จริงๆ" },
    { label: "จุด\u2060เข้า\u2060เทรด", before: "เดาจาก Pattern", after: "เห็น Smart Money เข้า" },
    { label: "Stop Loss", before: "ตั้งแบบไม่มีเหตุผล", after: "ตั้งตามโครงสร้าง Volume" },
    { label: "ความมั่นใจ", before: "ลังเลทุกครั้ง", after: "มีระบบที่ทดสอบแล้ว" },
  ],
};

export const courses = {
  tag: "เนื้อหาหลักสูตร",
  h2: "สิ่งที่คุณจะได้เรียน",
  subPre: "ครบ",
  subStrong: "16 บทเรียน",
  subPost: "แบ่งเป็น 4 Phase — จากพื้น\u2060ฐาน\u2060ถึงระดับมืออาชีพ",
  phases: [
    {
      phase: "Phase 1",
      title: "รากฐาน",
      emoji: "🏗️",
      lessons: "บทที่ 1–4",
      modules: [
        { num: 1, title: "แนะนำ Order Flow & ทำไม Volume ถึงสำคัญ" },
        { num: 2, title: "Volume Profile พื้นฐาน — POC, VAH, VAL" },
        { num: 3, title: "Tick Chart คืออะไรและการตั้งค่า" },
        { num: 4, title: "VWAP — เครื่องมือที่ Institutional ใช้ทุกวัน" },
      ],
    },
    {
      phase: "Phase 2",
      title: "เครื่องมือขั้นสูง",
      emoji: "⚡",
      lessons: "บทที่ 5–8",
      modules: [
        { num: 5, title: "Delta Analysis — อ่านแรงซื้อแรงขายแบบ Real-time" },
        { num: 6, title: "Footprint Chart เบื้องต้น" },
        { num: 7, title: "Footprint Chart ขั้นสูง — อ่าน Absorption & Exhaustion" },
        { num: 8, title: "หา Demand & Supply Zone ด้วย Volume" },
      ],
    },
    {
      phase: "Phase 3",
      title: "Workshop จริง",
      emoji: "🎯",
      lessons: "บทที่ 9–13",
      modules: [
        { num: 9, title: "Price Action + Volume — ผสมให้ลงตัว" },
        { num: 10, title: "การตั้งค่า Sierra Chart ทีละขั้นตอน" },
        { num: 11, title: "Workshop: กลยุทธ์ Common Gaps" },
        { num: 12, title: "Workshop: วิเคราะห์ Gold Live" },
        { num: 13, title: "Workshop: วิเคราะห์ Forex Live" },
      ],
    },
    {
      phase: "Phase 4",
      title: "ระบบการเทรด",
      emoji: "🏆",
      lessons: "บทที่ 14–16",
      modules: [
        { num: 14, title: "Workshop: วิเคราะห์ Futures Live" },
        { num: 15, title: "Risk Management ด้วย Volume" },
        { num: 16, title: "สร้าง Trading Plan ส่วนตัวของคุณ" },
      ],
    },
  ],
  valueTitle: "คุณจะได้รับทั้งหมดนี้ค่ะ:",
  valueSub: "รวมมูลค่าทั้งหมดที่คุณจะได้รับ",
  todayOnly: "วันนี้ราคาเพียง",
  cta: `สมัครเรียนเลยตอนนี้ — ${PRICE}\u00A0→`,
  terms: "ชำระครั้งเดียว • เรียนซ้ำได้ตลอดชีพ • เข้าถึงทันทีหลังชำระ",
  bottomNote: "ราคาพิเศษนี้อาจสิ้นสุดโดยไม่แจ้งล่วงหน้า • ชำระผ่าน PromptPay / โอนเงิน",
};

// รายการมูลค่า (ใช้ชุดเดียวกับ OfferSection)
export const valueStack = [
  { emoji: "🎬", label: "วิดีโอ 16 บทเรียน", value: "฿ 14,900" },
  { emoji: "📁", label: "ไฟล์ Indicator พร้อมใช้", value: "฿ 2,000" },
  { emoji: "👥", label: "กลุ่ม Discord ซิกแนล วางแผนเทรด", value: "฿ 3,000" },
  { emoji: "🔄", label: "เรียนซ้ำตลอดชีพ + อัปเดตฟรี", value: "฿ 5,000" },
];

export const testimonials = {
  tag: "รีวิวจากนักเรียน",
  h2: "นักเรียนของเราพูดว่าอะไร?",
  youtube: "ดูการวิเคราะห์จริงของเราบน YouTube ก่อนตัดสินใจ\u00A0→",
  rating: "4.9",
  students: "500 คน",
  studentsPre: "นักเรียนกว่า",
  proof: "เรียนแล้วเห็นผลจริง",
  items: [
    {
      name: "คุณ ธนกร พ.",
      role: "นักเทรด Forex & Gold",
      avatar: "👨‍💼",
      quote:
        "ก่อนเรียนเข้า-ออกผิดจังหวะตลอด พอเข้าใจ Volume Profile กับ Delta แล้ว รู้ว่า Smart Money อยู่ไหน เทรดมั่นใจขึ้นเยอะมากครับ คุ้ม\u2060ค่า\u2060มากๆ",
    },
    {
      name: "คุณ วิชัย ส.",
      role: "เทรด Futures พาร์ทไทม์",
      avatar: "👨‍🔬",
      quote:
        "Workshop วิเคราะห์ Gold และ Futures จากตลาดจริงนี่ดีมากเลยครับ ไฟล์ Indicator ก็ใช้งานได้จริง ตอนนี้อ่าน Footprint ออกแล้วครับ",
    },
    {
      name: "คุณ สมหญิง ร.",
      role: "พนักงานบริษัท เทรดพาร์ทไทม์",
      avatar: "👩‍💻",
      quote:
        "เรียนตอนเย็นหลังเลิกงาน ดูซ้ำได้ไม่จำกัดค่ะ 16 บทเรียนครบมาก แนะนำเพื่อนไปเรียนด้วยแล้ว 2 คนเลยนะคะ คุ้มมากค่ะ",
    },
  ],
  mini: [
    { text: "เข้าใจ Volume Profile แล้วครับ ขอบคุณมากๆ 🙏", name: "คุณ อนุชา ก." },
    { text: "ดีกว่าที่คิดไว้มากเลยครับ", name: "คุณ ปิยะ ม." },
    { text: "Footprint Chart อ่านออกแล้ว ปลื้มมากครับ!", name: "คุณ ณัฐวุฒิ ว." },
    { text: `คุ้มมากๆ ${PRICE} นี้ครับ`, name: "คุณ สิทธิชัย ร." },
    { text: "แนะนำเพื่อนไปเรียนด้วยแล้วค่ะ", name: "คุณ มินตรา ส." },
  ],
  cta: `สมัครเรียน ${PRICE}\u00A0→`,
  ctaNote: "เข้าถึงได้ทันทีหลังชำระ",
};

export const offer = {
  tag: "ข้อเสนอพิเศษ",
  h2a: "โอกาสสุดท้าย",
  h2b: `ที่ราคา ${PRICE}`,
  seatsLabel: `⚠️ ${BATCH} — ที่นั่งคงเหลือ`,
  seatsLabelText: `${BATCH} — ที่นั่งคงเหลือ`,
  seatsAfter: `ครบแล้วปรับเป็นราคาเต็ม ${FULL_PRICE}`,
  liveLabel: "Live ตอนนี้",
  liveSuffix: "คนกำลังดูหน้านี้อยู่",
  totalLabel: "รวมมูลค่า",
  todayOnly: "วันนี้ราคาเพียง",
  terms: "ชำระ\u2060ครั้ง\u2060เดียว • เรียน\u2060ตลอด\u2060ชีพ",
  cta: `สมัครเรียนเลยตอนนี้ — ${PRICE}\u00A0→`,
  payment: ["✅ ชำระผ่าน PromptPay / โอนเงิน", "✅ เข้าถึงได้ทันทีหลังชำระ"],
  trust: [
    { emoji: "🔒", text: "ปลอดภัย 100%" },
    { emoji: "📱", text: "ดูได้ทุกอุปกรณ์" },
    { emoji: "♾️", text: "เรียนซ้ำได้ตลอดชีพ" },
  ],
};

export const faq = {
  tag: "FAQ",
  h2: "ข้อสงสัยที่พบบ่อย",
  sub: "ก่อนตัดสินใจสมัคร — ตอบทุกข้อสงสัยเลยค่ะ",
  items: [
    {
      q: "ฉันไม่มีพื้นฐานเลย เรียนได้ไหม?",
      a: "ได้เลยค่ะ! Phase 1 ออกแบบมาสำหรับคนที่เริ่มต้นจากศูนย์ เริ่มจากพื้นฐานที่สุดก่อนค่ะ ไม่ต้องกังวลเลยนะคะ",
    },
    {
      q: "โปรแกรม Sierra Chart มีค่าใช้จ่ายไหม?",
      a: "สำหรับนักเรียนในคอร์สเรา มีสอนเทคนิคให้สามารถใช้งานได้ฟรีเลยค่ะ หากติดปัญหาการติดตั้ง มีทีมแอดมินคอยดูแลรีโมทช่วยได้เลยค่ะ",
    },
    {
      q: "ฉันทำงานประจำ จะมีเวลาเรียนไหม?",
      a: "วิดีโอดูได้ตอนไหนก็ได้ ไม่มีหมดเวลา เรียนช้าเร็วได้ตามสะดวกเลยค่ะ เรียนตอนเย็น วันหยุด หรือตอนดึกก็ได้ค่ะ",
    },
    {
      q: `ราคา ${PRICE} แพงเกินไปสำหรับ\u2060ฉัน`,
      a: `ลองคิดดูนะคะ ถ้าการเรียนรู้ครั้งนี้ช่วยให้หยุดขาดทุนได้แค่เดือนเดียว คุ้มกว่ามากค่ะ และเทียบกับ indicator ราคาแพงหรือ signal ที่ไม่ work ที่เคยซื้อไปแล้ว ${PRICE} นี้ถือว่าคุ้มมากๆ ค่ะ`,
    },
    {
      q: "มั่นใจได้แค่ไหนว่าจะใช้ได้จริง?",
      a: "เนื้อหาทุกบทมาจากการเทรดในตลาดจริง ไม่ใช่ทฤษฎีในห้องแล็บ และมี Workshop live จากตลาดจริงด้วยค่ะ ทั้ง Gold, Forex และ Futures",
    },
    {
      q: "ถ้าเรียนแล้วไม่เข้าใจทำอย่างไร?",
      a: "ถามได้ในกลุ่ม Discord ที่มีทั้งผู้สอนและเพื่อนนักเรียนคอยช่วยตอบค่ะ และดูวิดีโอซ้ำได้ไม่จำกัดค่ะ ไม่มีหมดอายุ",
    },
    {
      q: "ชำระเงินแล้วได้รับเนื้อหาเมื่อไหร่?",
      a: "ได้รับ link เข้าเรียนทันทีหลังยืนยันการชำระค่ะ ไม่ต้องรอค่ะ เข้าเรียนได้เลยภายในไม่กี่นาที",
    },
  ],
  moreTitle: "ยังมีคำถามเพิ่มเติม?",
  moreSub: "ทีมงานของเราพร้อมตอบทุกคำถาม ติดต่อผ่าน LINE ได้เลยค่ะ",
  ctaApply: `สมัครเรียนเลย ${PRICE}`,
  ctaLine: "ติดต่อผ่าน LINE",
};

export const finalCta = {
  kicker: "ถ้าคุณอ่านมาถึงตรงนี้แล้ว...",
  h2a: "แสดงว่าคุณพร้อมที่จะ",
  h2b: "เปลี่ยนแปลงการเทรด",
  h2c: "ของคุณจริงๆ ค่ะ",
  p1: "อย่าปล่อยให้ความลังเลทำให้คุณพลาดโอกาสนี้ไป\u2060นะคะ",
  p2a: "นักเทรดที่ประสบความสำเร็จ",
  p2b: "ต่างจากคนอื่นตรง\u2060ที่",
  p2c: "ลงมือทำ",
  p2d: "ค่ะ",
  highlight1: "💡 เริ่มเรียนได้ตอนนี้เลย — ไม่ต้องรอ",
  highlight2: "เข้าถึงได้ทันที\u2060หลัง\u2060ชำระ",
  cta: "เริ่มเรียน Volume Profile วันนี้เลย\u00A0→",
  priceTerms: ["ชำระครั้งเดียว", "เรียนตลอดชีพ"],
  lineCta: "สอบถามผ่าน LINE",
  reassurance: ["✅ ไม่มีความเสี่ยง", "✅ เรียนได้ทุกที่ทุกเวลา", "✅ ดูซ้ำได้ไม่จำกัด", "✅ มี Community คอยช่วย"],
};

export const footer = {
  brand: "Volume Trader Pro",
  tagline1: "สอน Volume Profile & Order Flow Trading",
  tagline2: "สำหรับตลาด Forex, Gold และ Futures",
  contact: "ติดต่อเรา",
  youtube: "ช่อง YouTube",
  hours: "ทักหาเราได้ 24 ชม.",
  copyright: "© 2025 Volume Trader Pro. สงวนลิขสิทธิ์",
  madeWith: "สร้างด้วย ♥ เพื่อนักเทรดไทย",
};

export const navCta = `สมัครเรียน ${PRICE}\u00A0→`;
