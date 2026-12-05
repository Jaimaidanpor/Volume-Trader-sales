// กราฟ "X-ray แท่งเทียน" แบบ Footprint / Order Flow ใน hero card
// ข้อมูลอยู่ที่ hero.footprint (data.ts) — ตัวเลขสมมติ ใช้ประกอบภาพเท่านั้น
// server component ล้วน (ไม่มี JS ฝั่ง client), animation = CSS .anim-fp ใน globals.css (ปิดเองเมื่อ reduced-motion)
import { hero } from "./data";

const ROW = 17; // ความสูงต่อ 1 ระดับราคา (px)
const IMBALANCE = 2; // ฝั่งหนึ่งมากกว่าอีกฝั่ง ≥ 2 เท่า = imbalance

const COL = {
  buy: "#9BE3B4", // เขียวสว่าง (buy ชนะขาด)
  buyBg: "rgba(79,163,111,0.30)",
  sell: "#F4AFB4", // แดงอมชมพูอ่อน (sell ชนะขาด)
  sellBg: "rgba(232,128,140,0.22)",
  num: "#C3CFC7",
  gold: "#D9B565",
};

const fmt = (n: number) => n.toLocaleString("en-US");
const fmtDelta = (n: number) => (n > 0 ? "+" : n < 0 ? "−" : "") + fmt(Math.abs(n));

export function FootprintChart() {
  const fp = hero.footprint;
  const H = fp.levels * ROW;
  const totals = fp.candles.reduce(
    (a, c) => {
      c.rows.forEach(([s, b]) => { a.sell += s; a.buy += b; });
      return a;
    },
    { sell: 0, buy: 0 },
  );

  return (
    <figure
      className="m-0"
      role="img"
      aria-label={`ภาพตัวอย่างกราฟ Footprint ${fp.candles.length} แท่ง (ตัวเลขสมมติ): แรงซื้อรวม ${fmt(totals.buy)} lot แรงขายรวม ${fmt(totals.sell)} lot Delta ${fmtDelta(totals.buy - totals.sell)} แรงซื้อชนะชัดเจนในแท่งท้าย ๆ`}
    >
      {/* หัวกราฟ: อธิบายว่าแต่ละแถวคือ Sell × Buy */}
      <div aria-hidden className="mb-2 flex items-center justify-center gap-2 text-[11px] font-semibold tracking-wide">
        <span style={{ color: COL.sell }}>{fp.sellLabel}</span>
        <span className="text-[#8FA597]">×</span>
        <span style={{ color: COL.buy }}>{fp.buyLabel}</span>
      </div>

      <div aria-hidden className="relative grid grid-cols-4 gap-1.5 rounded-xl border border-white/[0.06] bg-[#071B11]/60 px-1.5 pb-2 pt-2.5">
        {/* เส้นระดับราคาจางๆ */}
        <div className="pointer-events-none absolute inset-x-1.5 top-2.5" style={{ height: H }}>
          {Array.from({ length: fp.levels + 1 }).map((_, i) => (
            <div key={i} className="absolute inset-x-0 border-t border-dashed border-white/[0.05]" style={{ top: i * ROW }} />
          ))}
        </div>

        {fp.candles.map((c, ci) => {
          const low = c.high - c.rows.length + 1;
          const bull = c.close >= c.open;
          const top = (lvl: number) => (fp.levels - 1 - lvl) * ROW;
          const bodyTop = top(Math.max(c.open, c.close));
          const bodyH = (Math.abs(c.close - c.open) + 1) * ROW;
          const vols = c.rows.map(([s, b]) => s + b);
          const poc = vols.indexOf(Math.max(...vols));
          const delta = c.rows.reduce((a, [s, b]) => a + b - s, 0);
          const tone = bull ? "79,163,111" : "232,128,140";

          return (
            <div key={ci} className="min-w-0">
              <div className="relative" style={{ height: H }}>
                {/* ไส้เทียน (บน/ล่าง ไม่ลากผ่านตัวแท่งเพื่อให้อ่านตัวเลขง่าย) */}
                <div
                  className="absolute left-1/2 w-px -translate-x-1/2"
                  style={{ top: top(c.high) - 5, height: bodyTop - top(c.high) + 5, background: `rgba(${tone},0.75)` }}
                />
                <div
                  className="absolute left-1/2 w-px -translate-x-1/2"
                  style={{ top: bodyTop + bodyH, height: top(low) + ROW + 5 - (bodyTop + bodyH), background: `rgba(${tone},0.75)` }}
                />
                {/* ตัวแท่งโปร่งแสง (X-ray) */}
                <div
                  className="absolute inset-x-0 rounded-[5px]"
                  style={{
                    top: bodyTop,
                    height: bodyH,
                    background: `linear-gradient(180deg,rgba(${tone},0.16),rgba(${tone},0.07))`,
                    border: `1px solid rgba(${tone},0.7)`,
                    boxShadow: `0 0 14px -4px rgba(${tone},0.55), inset 0 0 10px rgba(${tone},0.12)`,
                  }}
                />
                {/* แถวตัวเลข Sell × Buy ตามระดับราคา */}
                {c.rows.map(([s, b], ri) => {
                  const lvl = c.high - ri;
                  const inBody = lvl <= Math.max(c.open, c.close) && lvl >= Math.min(c.open, c.close);
                  const buyImb = b >= s * IMBALANCE;
                  const sellImb = s >= b * IMBALANCE;
                  const isPoc = ri === poc;
                  return (
                    <div
                      key={ri}
                      className="anim-fp font-num absolute inset-x-[2px] grid grid-cols-[1fr_auto_1fr] items-center overflow-hidden rounded-[3px] text-[10.5px] leading-none"
                      style={{
                        top: top(lvl) + 1.5,
                        height: ROW - 3,
                        animationDelay: `${150 + ci * 160 + (c.rows.length - 1 - ri) * 55}ms`,
                        background: inBody ? "transparent" : "rgba(7,27,17,0.92)",
                        boxShadow: isPoc ? `inset 0 0 0 1px ${COL.gold}` : undefined,
                      }}
                    >
                      <span
                        className="h-full pr-[3px] text-right leading-[14px]"
                        style={{ color: sellImb ? COL.sell : COL.num, background: sellImb ? COL.sellBg : undefined, fontWeight: sellImb ? 700 : 500 }}
                      >
                        {s}
                      </span>
                      <span className="text-[8px] text-[#7D9386]">×</span>
                      <span
                        className="h-full pl-[3px] text-left leading-[14px]"
                        style={{ color: buyImb ? COL.buy : COL.num, background: buyImb ? COL.buyBg : undefined, fontWeight: buyImb ? 700 : 500 }}
                      >
                        {b}
                      </span>
                    </div>
                  );
                })}
              </div>
              {/* Delta ใต้แท่ง */}
              <div
                className="anim-fp font-num mt-2 text-center text-[12px] font-bold leading-none"
                style={{ color: delta >= 0 ? COL.buy : COL.sell, animationDelay: `${450 + ci * 160}ms` }}
              >
                {fmtDelta(delta)}
              </div>
            </div>
          );
        })}
      </div>

      {/* legend + caption */}
      <figcaption aria-hidden className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10.5px] leading-tight text-[#A9BBAF]">
        <span className="nowrap">{fp.deltaLabel}</span>
        <span className="nowrap inline-flex items-center gap-1">
          <i className="inline-block h-2 w-2 rounded-[2px]" style={{ background: COL.buyBg, boxShadow: `inset 0 0 0 1px ${COL.buy}` }} />
          {fp.legendBuy}
        </span>
        <span className="nowrap inline-flex items-center gap-1">
          <i className="inline-block h-2 w-2 rounded-[2px]" style={{ background: COL.sellBg, boxShadow: `inset 0 0 0 1px ${COL.sell}` }} />
          {fp.legendSell}
        </span>
        <span className="nowrap inline-flex items-center gap-1">
          <i className="inline-block h-2 w-2 rounded-[2px]" style={{ boxShadow: `inset 0 0 0 1px ${COL.gold}` }} />
          {fp.legendPoc}
        </span>
      </figcaption>
      <p className="mt-1 text-center text-[10px] leading-tight text-[#8FA597]">{fp.caption}</p>
    </figure>
  );
}
