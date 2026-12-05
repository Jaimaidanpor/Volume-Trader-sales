// แบบ C "แหวกแนว" — Trading Terminal: พื้นดำกราไฟต์ ตัวเลข mono, Volume Profile เป็นลวดลายหลัก
import { ChevronRight, Star, MessageCircle, Facebook, ShieldCheck, Smartphone, Infinity as InfinityIcon } from "lucide-react";
import Image from "next/image";
import {
  PRICE, FULL_PRICE, TOTAL_VALUE, DISCOUNT_BADGE, SEATS_LEFT, TOTAL_SEATS, YOUTUBE_URL, FACEBOOK_URL, BATCH,
  urgency, hero, pain, solution, courses, valueStack, instructor, testimonials, offer, faq, finalCta, footer, navCta,
} from "./data";
import { LineLink, OfferLineLink, HeroScrollButton, Viewers, YouTubeIcon } from "./shared";

// โทนสี (ผ่าน AA บนพื้น #07090D / #0D1117)
// text #E6EDF3 · muted #9AA7B4 · up #3DDC84 · down #FF6B81 · amber #FFC24B · cyan #5CC8FF

const buyBtn =
  "inline-flex items-center justify-center gap-2 rounded-md bg-[#3DDC84] px-6 py-3.5 text-base font-bold text-[#04130A] shadow-[0_0_0_1px_#3DDC84,0_0_24px_-4px_rgba(61,220,132,0.6)] transition-colors hover:bg-[#5BE69A]";
const outlineBtn =
  "inline-flex items-center justify-center gap-2 rounded-md border border-[#2A3441] px-5 py-3 text-sm font-medium text-[#E6EDF3] hover:border-[#3DDC84] hover:text-[#3DDC84] transition-colors";

// Volume Profile (แถบแนวนอน) — ค่าคงที่ ใช้เป็นลวดลาย ไม่ใช่ข้อมูลจริง
const PROFILE = [8, 14, 22, 30, 41, 55, 68, 82, 100, 91, 76, 64, 58, 47, 39, 33, 26, 18, 12, 7];
const POC = 8;

function Panel({ id, label, children, className = "" }: { id?: string; label: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`relative ${className}`}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="overflow-hidden rounded-xl border border-[#1F2933] bg-[#0D1117]">
          <div className="flex items-center justify-between border-b border-[#1F2933] bg-[#0A0E14] px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FF6B81]" aria-hidden />
              <span className="h-2.5 w-2.5 rounded-full bg-[#FFC24B]" aria-hidden />
              <span className="h-2.5 w-2.5 rounded-full bg-[#3DDC84]" aria-hidden />
              <span className="font-num ml-2 text-xs text-[#9AA7B4]">{label}</span>
            </div>
            <span className="font-num hidden text-xs text-[#9AA7B4] sm:inline">VT/THB</span>
          </div>
          <div className="p-5 sm:p-8 lg:p-10">{children}</div>
        </div>
      </div>
    </section>
  );
}

function H2({ kicker, children }: { kicker: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="font-num text-sm text-[#3DDC84]">{"// "}{kicker}</p>
      <h2 className="mt-2 text-3xl font-semibold leading-tight text-white sm:text-4xl">{children}</h2>
    </div>
  );
}

function PanelCta({ label = navCta }: { label?: string }) {
  return (
    <div className="mt-8 flex flex-col items-start gap-2 border-t border-dashed border-[#1F2933] pt-6 sm:flex-row sm:items-center sm:justify-between">
      <p className="font-num text-sm text-[#9AA7B4]">
        LAST <span className="text-[#3DDC84]">{PRICE}</span> <span className="line-through">{FULL_PRICE}</span> · SEATS <span className="text-[#FFC24B]">{SEATS_LEFT}/{TOTAL_SEATS}</span>
      </p>
      <LineLink className={buyBtn}>{label}</LineLink>
    </div>
  );
}

function ProfileArt({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col gap-[3px] ${className}`} aria-hidden>
      {PROFILE.map((v, i) => (
        <div
          key={i}
          className="min-h-[4px] flex-1 rounded-r-sm"
          style={{
            width: `${v}%`,
            background: i === POC ? "#FFC24B" : i >= 5 && i <= 12 ? "rgba(61,220,132,0.75)" : "rgba(92,200,255,0.35)",
          }}
        />
      ))}
    </div>
  );
}

export default function VariantC() {
  const tape = [
    ...hero.metrics.map((m) => `${m.label.toUpperCase()} ${m.value}`),
    `COURSE ${PRICE}`,
    `${BATCH} · SEATS ${SEATS_LEFT}/${TOTAL_SEATS}`,
    `${DISCOUNT_BADGE}`,
    "POC · VAH · VAL",
    "DELTA · FOOTPRINT · VWAP",
  ];
  return (
    <div className="vt-preview min-h-screen bg-[#07090D] pb-24 text-[#E6EDF3] md:pb-0" style={{ ["--vt-focus" as string]: "#3DDC84", backgroundImage: "radial-gradient(rgba(154,167,180,0.08) 1px, transparent 1px)", backgroundSize: "22px 22px" }}>
      {/* Ticker tape */}
      <div className="overflow-hidden border-b border-[#1F2933] bg-[#0A0E14]" aria-hidden>
        <div className="anim-ticker flex w-max gap-8 whitespace-nowrap py-1.5 font-num text-xs text-[#9AA7B4]">
          {[...tape, ...tape].map((t, i) => (
            <span key={i} className="flex items-center gap-2"><span className={i % 3 === 1 ? "text-[#FF6B81]" : "text-[#3DDC84]"}>{i % 3 === 1 ? "▼" : "▲"}</span>{t}</span>
          ))}
        </div>
      </div>

      {/* Status / urgency line */}
      <div className="border-b border-[#1F2933] bg-[#0D1117]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-5 gap-y-1 px-4 py-2 text-center text-xs sm:text-sm">
          <span>{urgency.seatsPrefix} <strong className="text-[#FFC24B]">{urgency.seats}</strong> <span className="nowrap">{urgency.atPrice}</span> {urgency.suffix}</span>
          <span className="inline-flex items-center gap-1.5 text-[#9AA7B4]"><span className="anim-pulse h-2 w-2 rounded-full bg-[#3DDC84]" aria-hidden /><Viewers className="font-num text-white" /> {urgency.viewersSuffix}</span>
        </div>
      </div>

      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-[#1F2933] bg-[#07090D]/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <a href="#hero" className="flex items-center gap-2" aria-label="Volume Trader">
            <Image src="/preview/vt-mark.png" alt="" width={30} height={30} priority />
            <span className="font-num text-sm font-semibold tracking-wider text-white">VOLUME_TRADER<span className="text-[#3DDC84]">.PRO</span></span>
          </a>
          <LineLink className="hidden rounded-md bg-[#3DDC84] px-4 py-2 text-sm font-bold text-[#04130A] sm:inline-flex">{navCta}</LineLink>
        </div>
      </header>

      {/* HERO */}
      <section id="hero" className="relative pb-14 pt-10 lg:pb-20 lg:pt-16">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="font-num inline-flex items-center gap-2 rounded border border-[#FFC24B]/40 bg-[#FFC24B]/10 px-3 py-1.5 text-xs text-[#FFC24B] sm:text-sm">
              <span aria-hidden>⚠</span> <span className="font-body">{hero.badgeText}</span>
            </p>
            <h1 className="mt-6 text-[2.2rem] font-semibold leading-[1.25] text-white sm:text-5xl lg:text-[3.5rem]">
              <span className="block">{hero.h1[0]}</span>
              <span className="block text-[#3DDC84]">{hero.h1[1]}</span>
              <span className="block">{hero.h1[2]}</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#B7C2CD] sm:text-lg">
              {hero.subPre} <strong className="text-white">{hero.subLine}</strong> {hero.subMid}{" "}
              <strong className="text-[#5CC8FF]">{hero.subForce}</strong> {hero.subPost}
            </p>
            <ul className="mt-6 space-y-2 font-medium">
              {hero.bullets.map((b) => (
                <li key={b.text} className="flex items-start gap-3 rounded-md border border-[#1F2933] bg-[#0D1117] px-4 py-3 text-[0.95rem]">
                  <span className="font-num pt-0.5 text-xs text-[#FF6B81]">ERR</span>
                  <span>{b.text}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-[#3DDC84]"><span className="font-num">&gt; </span>{hero.transition}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <HeroScrollButton className={buyBtn}>{hero.cta}</HeroScrollButton>
              <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className={outlineBtn}>
                <YouTubeIcon className="h-4 w-4" fill="#FF4D4D" />{hero.youtube}
              </a>
            </div>
            <p className="font-num mt-4 text-sm text-[#9AA7B4]">
              {hero.priceNote} <span className="text-lg text-[#3DDC84]">{PRICE}</span> <span className="line-through">(ปกติ {FULL_PRICE})</span>
            </p>
          </div>

          {/* Terminal chart window */}
          <div className="overflow-hidden rounded-xl border border-[#1F2933] bg-[#0D1117] shadow-[0_30px_80px_-30px_rgba(61,220,132,0.35)]">
            <div className="flex items-center justify-between border-b border-[#1F2933] px-4 py-2.5">
              <span className="font-num text-xs text-[#9AA7B4]">{hero.cardTitle}</span>
              <span className="font-num rounded bg-[#FFC24B] px-2 py-0.5 text-[11px] font-bold text-[#1A1200]">{DISCOUNT_BADGE}</span>
            </div>
            <div className="grid grid-cols-[1fr_88px] gap-0 sm:grid-cols-[1fr_120px]">
              {/* bars (time) */}
              <div className="relative h-56 border-r border-[#1F2933] p-4 sm:h-64">
                <div aria-hidden className="absolute inset-4 bg-[linear-gradient(#1F2933_1px,transparent_1px)] bg-[length:100%_25%] opacity-60" />
                <div className="relative flex h-full items-end gap-1.5" aria-hidden>
                  {hero.bars.map((h, i) => (
                    <div key={i} className="anim-rise flex-1 rounded-t-sm" style={{ height: `${h}%`, animationDelay: `${i * 45}ms`, background: i % 4 === 2 ? "#FF6B81" : "#3DDC84", opacity: 0.85 }} />
                  ))}
                </div>
                <span className="font-num absolute left-4 top-3 text-[10px] text-[#9AA7B4]">VOLUME</span>
              </div>
              {/* profile */}
              <div className="relative h-56 p-2 sm:h-64">
                <ProfileArt className="h-full" />
                <span className="font-num absolute right-2 top-[41%] rounded bg-[#FFC24B] px-1 text-[10px] font-bold text-[#1A1200]">POC</span>
                <span className="font-num absolute right-2 top-[24%] text-[10px] text-[#9AA7B4]">VAH</span>
                <span className="font-num absolute right-2 top-[64%] text-[10px] text-[#9AA7B4]">VAL</span>
              </div>
            </div>
            <div className="grid grid-cols-2 border-t border-[#1F2933] sm:grid-cols-4">
              {hero.metrics.map((m, i) => (
                <div key={m.label} className={`px-4 py-3 ${i % 2 ? "" : "border-r"} border-[#1F2933] sm:border-r ${i > 1 ? "border-t sm:border-t-0" : ""}`}>
                  <div className="font-num text-[10px] uppercase text-[#9AA7B4]">{m.label}</div>
                  <div className={`font-num mt-0.5 text-sm font-semibold ${m.label === "Sell Volume" ? "text-[#FF6B81]" : m.label === "VWAP" ? "text-white" : "text-[#3DDC84]"}`}>{m.value}</div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-px border-t border-[#1F2933] bg-[#1F2933] text-sm">
              <div className="bg-[#0D1117] p-4">
                <p className="font-num text-[11px] text-[#FF6B81]">{hero.before.tag}</p>
                <p className="mt-1 font-medium">{hero.before.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#9AA7B4]">{hero.before.desc}</p>
              </div>
              <div className="bg-[#0D1117] p-4">
                <p className="font-num text-[11px] text-[#3DDC84]">{hero.after.tag}</p>
                <p className="mt-1 font-medium">{hero.after.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#9AA7B4]">{hero.after.desc}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="space-y-10 pb-16 lg:space-y-14">
        {/* PAIN */}
        <Panel id="pain" label="pain.log">
          <H2 kicker={pain.tag}>{pain.h2}</H2>
          <p className="mt-2 text-[#9AA7B4]">{pain.sub}</p>
          <ul className="mt-8 divide-y divide-[#1F2933] border-y border-[#1F2933]">
            {pain.points.map((p, i) => (
              <li key={p.text} className="flex items-start gap-4 py-4">
                <span className="font-num w-14 shrink-0 pt-0.5 text-xs text-[#FF6B81]">L-{String(i + 1).padStart(2, "0")}</span>
                <span className="text-[1.02rem] leading-relaxed"><span aria-hidden className="mr-2">{p.emoji}</span>“{p.text}”</span>
              </li>
            ))}
          </ul>
          <div className="mt-8 rounded-lg border-l-4 border-[#3DDC84] bg-[#3DDC84]/[0.06] p-5 sm:p-6">
            <p className="text-xl font-semibold text-white sm:text-2xl">{pain.empathy}</p>
            <p className="mt-2 leading-relaxed text-[#B7C2CD]">
              {pain.pivotPre} <strong className="text-[#3DDC84]">{pain.pivotVolume}</strong> {pain.pivotMid} <strong className="text-white">{pain.pivotEnd}</strong>
            </p>
          </div>
          <PanelCta />
        </Panel>

        {/* SOLUTION */}
        <Panel id="solution" label="solution.diff">
          <H2 kicker={`${solution.tag} · ${solution.intro}`}>
            <span className="font-num nowrap">{solution.h2a}</span> <span className="font-num nowrap text-[#3DDC84]">{solution.h2b}</span>
          </H2>
          <p className="mt-3 text-[#B7C2CD]">{solution.sub}</p>
          <div className="mt-8 grid gap-3 md:grid-cols-3">
            {solution.transformations.map((t) => (
              <div key={t.from} className="font-num rounded-lg border border-[#1F2933] bg-[#0A0E14] p-4 text-sm">
                <p className="text-[#FF6B81]">- <span className="font-body">{t.from}</span></p>
                <p className="mt-1 text-[#3DDC84]">+ <span className="font-body">{t.to}</span></p>
              </div>
            ))}
          </div>
          <div className="mt-6 overflow-hidden rounded-lg border border-[#1F2933]">
            <div className="font-num grid grid-cols-[0.8fr_1fr_1fr] bg-[#0A0E14] text-xs text-[#9AA7B4] sm:text-sm">
              <div className="px-3 py-2.5 sm:px-4 font-body">{solution.tableHead.label}</div>
              <div className="px-3 py-2.5 text-[#FF6B81] sm:px-4 font-body">{solution.tableHead.before}</div>
              <div className="px-3 py-2.5 text-[#3DDC84] sm:px-4 font-body">{solution.tableHead.after}</div>
            </div>
            {solution.rows.map((r) => (
              <div key={r.label} className="grid grid-cols-[0.8fr_1fr_1fr] border-t border-[#1F2933] text-sm sm:text-base">
                <div className="px-3 py-3 font-semibold text-white sm:px-4">{r.label}</div>
                <div className="px-3 py-3 text-[#9AA7B4] sm:px-4">{r.before}</div>
                <div className="px-3 py-3 text-[#E6EDF3] sm:px-4">{r.after}</div>
              </div>
            ))}
          </div>
          <PanelCta />
        </Panel>

        {/* COURSES */}
        <Panel id="courses" label="curriculum.book">
          <H2 kicker={courses.tag}>{courses.h2}</H2>
          <p className="mt-2 text-[#B7C2CD]">{courses.subPre} <strong className="text-[#3DDC84]">{courses.subStrong}</strong> {courses.subPost}</p>
          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            {courses.phases.map((ph, i) => (
              <div key={ph.phase} className="overflow-hidden rounded-lg border border-[#1F2933]">
                <div className="flex items-center justify-between bg-[#0A0E14] px-4 py-3">
                  <p className="flex items-center gap-2 font-semibold text-white"><span aria-hidden>{ph.emoji}</span>{ph.title}</p>
                  <p className="font-num text-xs text-[#9AA7B4]">{ph.phase.toUpperCase()} · {ph.lessons}</p>
                </div>
                <div aria-hidden className="h-1 bg-[#1F2933]"><div className="h-1 bg-[#3DDC84]" style={{ width: `${(i + 1) * 25}%` }} /></div>
                <ul className="divide-y divide-[#1F2933]">
                  {ph.modules.map((m) => (
                    <li key={m.num} className="flex items-start gap-3 px-4 py-3 text-[0.95rem]">
                      <span className="font-num w-7 shrink-0 pt-0.5 text-xs text-[#5CC8FF]">#{String(m.num).padStart(2, "0")}</span>
                      <span className="leading-snug">{m.title}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <PanelCta />
        </Panel>

        {/* INSTRUCTOR */}
        <Panel id="instructor" label="trader.profile">
          <div className="grid gap-8 md:grid-cols-[220px_1fr] md:items-start">
            <div className="rounded-lg border border-[#1F2933] bg-[#0A0E14] p-5 text-center">
              <Image loading="eager" src="/preview/vt-mark.png" alt="" width={110} height={110} className="mx-auto" />
              <p className="font-num mt-3 text-xs text-[#9AA7B4]">MARKETS</p>
              <p className="text-sm text-white">{instructor.markets}</p>
              <p className="font-num mt-3 inline-flex items-center gap-1.5 text-xs text-[#3DDC84]"><span className="anim-pulse h-2 w-2 rounded-full bg-[#3DDC84]" aria-hidden />ACTIVE</p>
            </div>
            <div>
              <H2 kicker={instructor.tag}>{instructor.name}</H2>
              <div className="mt-4 space-y-3 leading-relaxed text-[#B7C2CD]">
                <p>{instructor.bio1}</p><p>{instructor.bio2}</p><p>{instructor.bio3} {instructor.bio4}</p>
              </div>
              <dl className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-[#1F2933] bg-[#1F2933]">
                {instructor.stats.map((s) => (
                  <div key={s.label} className="bg-[#0A0E14] p-3 text-center">
                    <dd className="font-num text-xl font-semibold text-[#3DDC84]">{s.value}</dd>
                    <dt className="mt-0.5 text-xs text-[#9AA7B4]">{s.label}</dt>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <PanelCta label={instructor.cta} />
        </Panel>

        {/* TESTIMONIALS */}
        <Panel id="testimonials" label="reviews.feed">
          <H2 kicker={testimonials.tag}>{testimonials.h2}</H2>
          <div className="font-num mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#9AA7B4]">
            <span>RATING <span className="text-[#FFC24B]">{testimonials.rating}</span>/5</span>
            <span className="font-body">🎓 {testimonials.studentsPre} <strong className="text-white">{testimonials.students}</strong></span>
            <span className="font-body">🏆 {testimonials.proof}</span>
          </div>
          <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className={`${outlineBtn} mt-5`}>
            <YouTubeIcon className="h-4 w-4" fill="#FF4D4D" />{testimonials.youtube}
          </a>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {testimonials.items.map((t) => (
              <figure key={t.name} className="flex flex-col rounded-lg border border-[#1F2933] bg-[#0A0E14] p-5">
                <div className="flex gap-0.5" aria-label="5 ดาว">{Array.from({ length: 5 }).map((_, j) => <Star key={j} className="h-3.5 w-3.5 fill-[#FFC24B] text-[#FFC24B]" aria-hidden />)}</div>
                <blockquote className="mt-3 flex-1 leading-relaxed text-[#D5DDE5]">“{t.quote}”</blockquote>
                <figcaption className="mt-4 flex items-center gap-3 border-t border-[#1F2933] pt-3">
                  <span aria-hidden className="text-xl">{t.avatar}</span>
                  <span><span className="block text-sm font-semibold text-white"><span className="nowrap">{t.name}</span></span><span className="block text-xs text-[#9AA7B4]">{t.role}</span></span>
                </figcaption>
              </figure>
            ))}
          </div>
          <ul className="mt-5 divide-y divide-[#1F2933] rounded-lg border border-[#1F2933] text-sm">
            {testimonials.mini.map((r) => (
              <li key={r.name} className="flex flex-wrap items-baseline gap-x-3 px-4 py-2.5">
                <span className="font-num text-xs text-[#3DDC84]">MSG</span>
                <span className="text-[#E6EDF3]">{r.text}</span>
                <span className="text-xs text-[#9AA7B4]"><span className="nowrap">— {r.name}</span></span>
              </li>
            ))}
          </ul>
          <PanelCta label={testimonials.cta} />
        </Panel>

        {/* OFFER — order ticket */}
        <section id="offer">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:items-stretch">
            <div className="flex flex-col justify-center">
              <p className="font-num text-sm text-[#3DDC84]">{"// "}{offer.tag}</p>
              <h2 className="mt-2 text-3xl font-semibold leading-tight text-white sm:text-5xl">
                {offer.h2a}<span className="block text-[#3DDC84]">{offer.h2b}</span>
              </h2>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-[#1F2933] bg-[#0D1117] p-4">
                  <p className="text-xs text-[#FF6B81]">⚠️ {offer.seatsLabelText}</p>
                  <p className="font-num mt-2 text-2xl font-semibold">{SEATS_LEFT}<span className="text-base text-[#9AA7B4]">/{TOTAL_SEATS}</span></p>
                  <div className="mt-2 flex gap-[2px]" aria-hidden>
                    {Array.from({ length: 25 }).map((_, i) => <span key={i} className={`h-2 flex-1 rounded-[1px] ${i < 25 - Math.ceil((SEATS_LEFT / TOTAL_SEATS) * 25) ? "bg-[#FF6B81]/70" : "bg-[#3DDC84]"}`} />)}
                  </div>
                  <p className="mt-2 text-xs text-[#9AA7B4]">{offer.seatsAfter}</p>
                </div>
                <div className="rounded-lg border border-[#1F2933] bg-[#0D1117] p-4">
                  <p className="text-xs text-[#3DDC84]">🟢 {offer.liveLabel}</p>
                  <p className="font-num mt-2 flex items-center gap-2 text-2xl font-semibold"><span className="anim-pulse h-2.5 w-2.5 rounded-full bg-[#3DDC84]" aria-hidden /><Viewers /></p>
                  <p className="mt-2 text-xs text-[#9AA7B4]">{offer.liveSuffix}</p>
                </div>
              </div>
              <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#B7C2CD]">
                <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[#3DDC84]" aria-hidden />{offer.trust[0].text}</li>
                <li className="flex items-center gap-2"><Smartphone className="h-4 w-4 text-[#3DDC84]" aria-hidden />{offer.trust[1].text}</li>
                <li className="flex items-center gap-2"><InfinityIcon className="h-4 w-4 text-[#3DDC84]" aria-hidden />{offer.trust[2].text}</li>
              </ul>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#3DDC84]/50 bg-[#0D1117] shadow-[0_0_60px_-20px_rgba(61,220,132,0.5)]">
              <div className="flex items-center justify-between border-b border-[#1F2933] bg-[#0A0E14] px-5 py-3">
                <span className="font-num text-sm font-semibold text-[#3DDC84]">ORDER TICKET · BUY</span>
                <span className="font-num text-xs text-[#9AA7B4]">{BATCH}</span>
              </div>
              <div className="p-5 sm:p-7">
                <p className="text-sm text-[#9AA7B4]">{courses.valueTitle}</p>
                <ul className="mt-3 divide-y divide-dashed divide-[#1F2933]">
                  {valueStack.map((v) => (
                    <li key={v.label} className="flex items-center justify-between gap-3 py-3">
                      <span className="flex items-center gap-2.5"><span aria-hidden>{v.emoji}</span>{v.label}</span>
                      <span className="font-num nowrap text-sm text-[#9AA7B4]">{v.value}</span>
                    </li>
                  ))}
                </ul>
                <div className="font-num mt-2 flex justify-between border-t border-[#1F2933] pt-3 text-sm text-[#9AA7B4]">
                  <span className="font-body">{offer.totalLabel}</span><span className="line-through">{TOTAL_VALUE}</span>
                </div>
                <div className="mt-5 flex items-end justify-between gap-3 rounded-lg bg-[#3DDC84]/[0.07] p-4">
                  <div>
                    <p className="text-sm text-[#B7C2CD]">{offer.todayOnly}</p>
                    <p className="text-xs text-[#9AA7B4]">{offer.terms}</p>
                  </div>
                  <p className="font-num text-4xl font-semibold text-[#3DDC84] sm:text-5xl">{PRICE}</p>
                </div>
                <OfferLineLink className={`${buyBtn} mt-5 w-full text-base sm:text-lg`}>{offer.cta}</OfferLineLink>
                <p className="mt-3 text-center text-xs leading-relaxed text-[#9AA7B4] sm:text-sm">{offer.payment.map((t, i) => <span key={t}>{i > 0 && " · "}<span className="nowrap">{t}</span></span>)}</p>
                <p className="mt-1 text-center text-xs text-[#9AA7B4]">{courses.bottomNote}</p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <Panel id="faq" label="faq.sh">
          <H2 kicker={faq.tag}>{faq.h2}</H2>
          <p className="mt-2 text-[#9AA7B4]">{faq.sub}</p>
          <div className="mt-8 divide-y divide-[#1F2933] border-y border-[#1F2933]">
            {faq.items.map((f, i) => (
              <details key={f.q} open={i === 0}>
                <summary className="flex items-start gap-3 py-4 font-medium text-white">
                  <ChevronRight className="faq-chevron mt-1 h-4 w-4 shrink-0 rotate-90 text-[#3DDC84]" aria-hidden />
                  <span><span className="font-num text-[#3DDC84]">$ </span>{f.q}</span>
                </summary>
                <p className="pb-5 pl-7 leading-relaxed text-[#B7C2CD]">{f.a}</p>
              </details>
            ))}
          </div>
          <div className="mt-8 flex flex-col gap-4 rounded-lg border border-[#1F2933] bg-[#0A0E14] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold text-white">{faq.moreTitle}</p>
              <p className="text-sm text-[#9AA7B4]">{faq.moreSub}</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <LineLink className={buyBtn}>{faq.ctaApply}</LineLink>
              <LineLink className="inline-flex items-center justify-center gap-2 rounded-md bg-[#06C755] px-5 py-3 text-sm font-bold text-[#04130A]"><MessageCircle className="h-4 w-4" aria-hidden />{faq.ctaLine}</LineLink>
            </div>
          </div>
        </Panel>

        {/* FINAL CTA */}
        <section id="final-cta" className="px-4 sm:px-6">
          <div className="relative mx-auto max-w-[69rem] overflow-hidden rounded-xl border border-[#1F2933] bg-[#0D1117] px-5 py-14 text-center sm:px-10">
            <ProfileArt className="pointer-events-none absolute inset-y-6 left-0 w-1/3 opacity-25" />
            <div className="relative mx-auto max-w-2xl">
              <p className="text-xl tracking-[0.3em] text-[#FFC24B]" aria-hidden>★★★★★</p>
              <p className="mt-3 text-[#9AA7B4]">{finalCta.kicker}</p>
              <h2 className="mt-2 text-3xl font-semibold leading-snug text-white sm:text-5xl">
                {finalCta.h2a} <span className="nowrap text-[#3DDC84]">{finalCta.h2b}</span> {finalCta.h2c}
              </h2>
              <p className="mt-5 leading-relaxed text-[#B7C2CD] sm:text-lg">
                {finalCta.p1}<br /><strong className="text-white">{finalCta.p2a}</strong> {finalCta.p2b} <strong className="text-[#3DDC84]">{finalCta.p2c}</strong> {finalCta.p2d}
              </p>
              <p className="mt-5 text-sm text-[#9AA7B4]">{finalCta.highlight1} · <span className="text-white">{finalCta.highlight2}</span></p>
              <div className="mt-7 flex flex-col items-center gap-3">
                <LineLink className={`${buyBtn} text-lg`}>{finalCta.cta}</LineLink>
                <p className="font-num text-sm text-[#9AA7B4]"><span className="text-[#3DDC84]">{PRICE}</span> · <span className="font-body">{finalCta.priceTerms.join(" · ")}</span></p>
                <LineLink className="inline-flex items-center gap-2 rounded-md bg-[#06C755] px-5 py-3 font-bold text-[#04130A]"><MessageCircle className="h-5 w-5" aria-hidden />{finalCta.lineCta}</LineLink>
              </div>
              <ul className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-[#9AA7B4]">{finalCta.reassurance.map((r) => <li key={r}>{r}</li>)}</ul>
            </div>
          </div>
        </section>
      </div>

      {/* FOOTER */}
      <footer className="border-t border-[#1F2933] bg-[#05070A] px-4 py-10 text-[#9AA7B4] sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 md:flex-row md:items-start">
          <div className="text-center md:text-left">
            <p className="font-num font-semibold text-white">{footer.brand}</p>
            <p className="mt-2 text-sm leading-relaxed">{footer.tagline1}<br />{footer.tagline2}</p>
          </div>
          <div className="text-center md:text-right">
            <p className="text-sm font-semibold text-white">{footer.contact}</p>
            <div className="mt-3 flex items-center justify-center gap-3 md:justify-end">
              <LineLink className="inline-flex items-center gap-1.5 rounded-md bg-[#06C755] px-4 py-2 text-sm font-bold text-[#04130A]"><MessageCircle className="h-4 w-4" aria-hidden />LINE</LineLink>
              <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex h-9 w-9 items-center justify-center rounded-md border border-[#2A3441] text-white"><Facebook className="h-4 w-4" aria-hidden /></a>
              <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-md border border-[#2A3441] px-4 py-2 text-sm text-white"><YouTubeIcon className="h-3.5 w-3.5" />{footer.youtube}</a>
            </div>
            <p className="mt-3 text-xs">{footer.hours}</p>
          </div>
        </div>
        <div className="mx-auto mt-8 flex max-w-6xl flex-col items-center justify-between gap-2 border-t border-[#1F2933] pt-5 text-xs sm:flex-row">
          <p>{footer.copyright}</p><p>{footer.madeWith}</p>
        </div>
      </footer>

      {/* Sticky mobile CTA */}
      <div data-sticky-cta className="fixed inset-x-0 bottom-0 z-50 border-t border-[#1F2933] bg-[#0A0E14]/95 px-4 py-3 backdrop-blur md:hidden" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
        <div className="flex items-center gap-3">
          <div className="font-num leading-tight">
            <p className="text-lg font-semibold text-[#3DDC84]">{PRICE}</p>
            <p className="text-[11px] text-[#FFC24B]">SEATS {SEATS_LEFT}/{TOTAL_SEATS}</p>
          </div>
          <LineLink className="flex-1 rounded-md bg-[#3DDC84] px-4 py-3 text-center font-bold text-[#04130A]">สมัครเรียนเลย →</LineLink>
        </div>
      </div>
    </div>
  );
}
