// แบบ A "ตามแบรนด์" — เขียวป่าเข้ม + ทอง + งาช้าง  ลุคสถาบันการเงิน/ไพรเวตแบงก์
import Image from "next/image";
import { ChevronDown, ShieldCheck, Smartphone, Infinity as InfinityIcon, Star, ArrowRight, MessageCircle, Facebook } from "lucide-react";
import {
  PRICE, FULL_PRICE, TOTAL_VALUE, DISCOUNT_BADGE, SEATS_LEFT, TOTAL_SEATS, YOUTUBE_URL, FACEBOOK_URL,
  urgency, hero, pain, solution, courses, valueStack, instructor, testimonials, offer, faq, finalCta, footer, navCta,
} from "./data";
import { LineLink, OfferLineLink, HeroScrollButton, Viewers, YouTubeIcon } from "./shared";

const C = {
  ink: "#0A2418",
  panel: "#0F3122",
  ivory: "#F8F5EE",
  paper: "#FFFFFF",
  text: "#14261C",
  muted: "#4A5A50",
  gold: "#D9B565",
  goldText: "#7A5B14",
  green: "#1F6B3F",
  line: "rgba(217,181,101,0.28)",
};

const goldBtn =
  "inline-flex items-center justify-center gap-2 rounded-full px-7 py-4 text-base font-semibold text-[#0A2418] shadow-[0_10px_30px_-10px_rgba(217,181,101,0.7)] transition-transform hover:-translate-y-0.5 bg-[linear-gradient(135deg,#F0D893_0%,#D9B565_45%,#B8923F_100%)]";
const ghostBtnDark =
  "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium text-[#F3E7C6] border border-[rgba(217,181,101,0.45)] hover:bg-white/5 transition-colors";
const greenBtn =
  "inline-flex items-center justify-center gap-2 rounded-full px-7 py-4 text-base font-semibold text-white bg-[#0F3122] hover:bg-[#0A2418] transition-colors";

function Eyebrow({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <p className={`mb-4 flex items-center justify-center gap-3 text-sm font-medium ${dark ? "text-[#D9B565]" : "text-[#7A5B14]"}`}>
      <span aria-hidden className={`h-px w-8 ${dark ? "bg-[#D9B565]/60" : "bg-[#7A5B14]/50"}`} />
      {children}
      <span aria-hidden className={`h-px w-8 ${dark ? "bg-[#D9B565]/60" : "bg-[#7A5B14]/50"}`} />
    </p>
  );
}

function Mark({ size = 36 }: { size?: number }) {
  return <Image src="/preview/vt-mark.png" alt="" width={size} height={size} className="shrink-0" priority />;
}

export default function VariantA() {
  return (
    <div className="vt-preview min-h-screen pb-24 md:pb-0" style={{ background: C.ivory, color: C.text }}>
      {/* Urgency strip */}
      <div className="bg-[#061A10] text-[#F3E7C6] text-xs sm:text-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-2 text-center">
          <span>
            {urgency.seatsPrefix} <strong className="text-[#D9B565]">{urgency.seats}</strong>{" "}
            <span className="nowrap">{urgency.atPrice}</span> {urgency.suffix}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#CFE3D5]">
            <span className="anim-pulse h-2 w-2 rounded-full bg-[#5BD08A]" aria-hidden />
            <Viewers className="font-semibold text-white" /> {urgency.viewersSuffix}
          </span>
        </div>
      </div>

      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-[rgba(217,181,101,0.18)] bg-[#0A2418]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <a href="#hero" className="flex items-center gap-2.5" aria-label="Volume Trader">
            <Mark size={34} />
            <span className="text-[0.95rem] font-semibold tracking-[0.18em] text-[#F3E7C6]" style={{ fontFamily: "var(--font-playfair)" }}>
              VOLUME<span className="text-[#D9B565]"> TRADER</span>
            </span>
          </a>
          <LineLink className="hidden sm:inline-flex items-center gap-1 rounded-full border border-[#D9B565]/60 px-5 py-2 text-sm font-medium text-[#F3E7C6] hover:bg-[#D9B565] hover:text-[#0A2418] transition-colors">
            {navCta}
          </LineLink>
        </div>
      </header>

      {/* HERO */}
      <section id="hero" className="relative overflow-hidden text-[#F3EEE0]" style={{ background: `radial-gradient(120% 80% at 85% 0%, #1A4A31 0%, ${C.ink} 55%, #061A10 100%)` }}>
        {/* fine grid */}
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "linear-gradient(#D9B565 1px,transparent 1px),linear-gradient(90deg,#D9B565 1px,transparent 1px)", backgroundSize: "56px 56px" }} />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:py-24">
          <div>
            <p className="mb-6 inline-flex max-w-full items-start gap-2 rounded-full border border-[#D9B565]/35 bg-white/5 px-4 py-2 text-[0.8rem] leading-snug text-[#F3E7C6] sm:text-sm">
              <span aria-hidden>⚠️</span>
              <span>{hero.badgeText}</span>
            </p>
            <h1 className="text-[2.15rem] font-semibold leading-[1.25] sm:text-5xl lg:text-[3.6rem]">
              <span className="block">{hero.h1[0]}</span>
              <span className="block"><span className="clip-text bg-[linear-gradient(120deg,#F6E3A8,#D9B565_50%,#B8923F)]">{hero.h1[1]}</span></span>
              <span className="block">{hero.h1[2]}</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#D5DDD6] sm:text-lg">
              {hero.subPre} <strong className="text-white">{hero.subLine}</strong> {hero.subMid}{" "}
              <strong className="text-[#D9B565]">{hero.subForce}</strong> {hero.subPost}
            </p>
            <ul className="mt-7 max-w-xl space-y-2.5">
              {hero.bullets.map((b) => (
                <li key={b.text} className="flex items-start gap-3 border-l-2 border-[#D9B565]/60 bg-white/[0.04] px-4 py-3 text-[0.95rem] text-[#E8EDE8]">
                  <span aria-hidden className="text-lg leading-6">{b.emoji}</span>
                  <span>{b.text}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-xl font-medium text-[#F3E7C6]">{hero.transition}</p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <HeroScrollButton className={goldBtn}>{hero.cta}</HeroScrollButton>
              <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className={ghostBtnDark}>
                <YouTubeIcon className="h-4 w-4" fill="#FF4D4D" />
                {hero.youtube}
              </a>
            </div>
            <p className="mt-4 text-sm text-[#CFD8D1]">
              {hero.priceNote} <strong className="text-[#D9B565] text-base">{PRICE}</strong>{" "}
              <span className="line-through opacity-70">(ปกติ {FULL_PRICE})</span>
              <span className="mx-2 opacity-40">|</span>
              <span className="nowrap">🔥 เหลือเพียง <strong className="text-white">{hero.urgencyStrip}</strong></span>
            </p>
          </div>

          {/* Statement card */}
          <div className="relative mx-auto w-full max-w-md">
            <div className="rounded-[28px] border border-[#D9B565]/30 bg-[linear-gradient(160deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02))] p-6 shadow-2xl backdrop-blur-sm sm:p-7">
              <div className="mb-5 flex items-center justify-between">
                <p className="text-sm font-semibold tracking-wide text-[#F3E7C6]" style={{ fontFamily: "var(--font-playfair)" }}>{hero.cardTitle}</p>
                <span className="rounded-full bg-[#D9B565] px-3 py-1 text-xs font-bold text-[#0A2418]">{DISCOUNT_BADGE}</span>
              </div>
              <div className="flex h-28 items-end gap-1.5" aria-hidden>
                {hero.bars.map((h, i) => (
                  <div key={i} className="anim-rise flex-1 rounded-t-sm" style={{ height: `${h}%`, animationDelay: `${i * 50}ms`, background: h > 75 ? "linear-gradient(to top,#B8923F,#F0D893)" : "linear-gradient(to top,#1F6B3F,#4FA36F)" }} />
                ))}
              </div>
              <div className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-[#D9B565]/20">
                {hero.metrics.map((m) => (
                  <div key={m.label} className="bg-[#0C2A1C] px-4 py-3">
                    <div className="text-[11px] uppercase tracking-wider text-[#A9BBAF]">{m.label}</div>
                    <div className="mt-0.5 text-lg font-semibold text-white" style={{ fontFamily: "var(--font-playfair)" }}>{m.value}</div>
                  </div>
                ))}
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="text-[11px] font-bold tracking-wider text-[#F2A0A0]">{hero.before.tag}</div>
                  <div className="mt-1 font-medium text-white">{hero.before.title}</div>
                  <div className="mt-1 text-xs leading-relaxed text-[#B9C6BD]">{hero.before.desc}</div>
                </div>
                <div className="rounded-xl border border-[#D9B565]/40 bg-[#D9B565]/10 p-3">
                  <div className="text-[11px] font-bold tracking-wider text-[#D9B565]">{hero.after.tag}</div>
                  <div className="mt-1 font-medium text-white">{hero.after.title}</div>
                  <div className="mt-1 text-xs leading-relaxed text-[#D8E2DA]">{hero.after.desc}</div>
                </div>
              </div>
              <p className="mt-5 text-center text-xs text-[#CFD8D1]">🎓 {hero.floatBadge}</p>
            </div>
          </div>
        </div>
      </section>

      {/* PAIN */}
      <section id="pain" className="px-4 py-20 sm:px-6 lg:py-28">
        <div className="mx-auto max-w-3xl">
          <Eyebrow>{pain.tag}</Eyebrow>
          <h2 className="text-center text-3xl font-semibold sm:text-4xl lg:text-5xl">{pain.h2}</h2>
          <p className="mt-3 text-center text-lg" style={{ color: C.muted }}>{pain.sub}</p>
          <ol className="mt-12 divide-y divide-[#14261C]/10 border-y border-[#14261C]/10">
            {pain.points.map((p, i) => (
              <li key={p.text} className="flex items-start gap-5 py-5">
                <span className="w-8 shrink-0 pt-0.5 text-2xl text-[#7A5B14]" style={{ fontFamily: "var(--font-playfair)" }}>0{i + 1}</span>
                <span className="text-lg leading-relaxed">
                  <span aria-hidden className="mr-2">{p.emoji}</span>“{p.text}”
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-12 rounded-3xl bg-[#0F3122] px-6 py-10 text-center text-[#F3EEE0] sm:px-10">
            <p className="text-2xl font-semibold leading-snug text-[#D9B565] sm:text-3xl">{pain.empathy}</p>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#D5DDD6] sm:text-lg">
              {pain.pivotPre} <strong className="text-white">{pain.pivotVolume}</strong> {pain.pivotMid}{" "}
              <strong className="text-[#D9B565]">{pain.pivotEnd}</strong>
            </p>
            <LineLink className={`${goldBtn} mt-8`}>{navCta}</LineLink>
          </div>
        </div>
      </section>

      {/* SOLUTION */}
      <section id="solution" className="bg-white px-4 py-20 sm:px-6 lg:py-28">
        <div className="mx-auto max-w-5xl">
          <Eyebrow>{solution.tag}</Eyebrow>
          <p className="text-center text-sm font-medium" style={{ color: C.muted }}>{solution.intro}</p>
          <h2 className="mt-2 text-center text-3xl font-semibold leading-tight sm:text-5xl" style={{ fontFamily: "var(--font-playfair)" }}>
            <span className="nowrap">{solution.h2a}</span>{" "}
            <span className="nowrap text-[#1F6B3F]">{solution.h2b}</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-lg" style={{ color: C.muted }}>{solution.sub}</p>

          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            {solution.transformations.map((t) => (
              <div key={t.from} className="rounded-2xl border border-[#14261C]/10 bg-[#F8F5EE] p-6">
                <p className="text-sm text-[#8A3B3B] line-through decoration-[#8A3B3B]/40">❌ {t.from}</p>
                <div aria-hidden className="my-3 h-px w-10 bg-[#7A5B14]/40" />
                <p className="text-lg font-semibold text-[#14261C]">✅ {t.to}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 overflow-hidden rounded-2xl border border-[#14261C]/10">
            <div className="grid grid-cols-[0.9fr_1fr_1fr] bg-[#0F3122] text-sm font-semibold text-[#F3E7C6] sm:text-base">
              <div className="px-3 py-3 sm:px-5">{solution.tableHead.label}</div>
              <div className="px-3 py-3 sm:px-5">{solution.tableHead.before}</div>
              <div className="px-3 py-3 text-[#D9B565] sm:px-5">{solution.tableHead.after}</div>
            </div>
            {solution.rows.map((r, i) => (
              <div key={r.label} className={`grid grid-cols-[0.9fr_1fr_1fr] text-sm sm:text-base ${i % 2 ? "bg-[#F8F5EE]" : "bg-white"}`}>
                <div className="px-3 py-3.5 font-semibold sm:px-5">{r.label}</div>
                <div className="px-3 py-3.5 sm:px-5" style={{ color: C.muted }}>{r.before}</div>
                <div className="px-3 py-3.5 font-medium text-[#1F6B3F] sm:px-5">{r.after}</div>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <LineLink className={greenBtn}>{navCta}</LineLink>
          </div>
        </div>
      </section>

      {/* COURSES */}
      <section id="courses" className="px-4 py-20 sm:px-6 lg:py-28">
        <div className="mx-auto max-w-6xl">
          <Eyebrow>{courses.tag}</Eyebrow>
          <h2 className="text-center text-3xl font-semibold sm:text-4xl lg:text-5xl">{courses.h2}</h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-lg" style={{ color: C.muted }}>
            {courses.subPre} <strong className="text-[#1F6B3F]">{courses.subStrong}</strong> {courses.subPost}
          </p>
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {courses.phases.map((ph, i) => (
              <article key={ph.phase} className={`rounded-3xl border p-6 sm:p-8 ${i === 1 ? "border-[#D9B565]/60 bg-[#0F3122] text-[#F3EEE0]" : "border-[#14261C]/10 bg-white"}`}>
                <div className="flex items-baseline justify-between gap-3">
                  <p className={`text-sm font-medium ${i === 1 ? "text-[#D9B565]" : "text-[#7A5B14]"}`}>{ph.phase} — {ph.lessons}</p>
                  <span aria-hidden className="text-2xl">{ph.emoji}</span>
                </div>
                <h3 className="mt-1 text-2xl font-semibold">{ph.title}</h3>
                <ul className="mt-5 space-y-3">
                  {ph.modules.map((m) => (
                    <li key={m.num} className="flex items-start gap-3">
                      <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${i === 1 ? "bg-[#D9B565] text-[#0A2418]" : "bg-[#0F3122] text-[#F3E7C6]"}`}>{m.num}</span>
                      <span className={`leading-relaxed ${i === 1 ? "text-[#E3EAE4]" : "text-[#2C3B32]"}`}>{m.title}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          {/* Value stack */}
          <div className="mt-14 overflow-hidden rounded-[32px] bg-[#0A2418] text-[#F3EEE0]">
            <div className="grid gap-10 p-7 sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
              <div>
                <h3 className="text-2xl font-semibold sm:text-3xl">{courses.valueTitle}</h3>
                <p className="mt-1 text-sm text-[#B9C6BD]">{courses.valueSub}</p>
                <ul className="mt-6 divide-y divide-white/10">
                  {valueStack.map((v) => (
                    <li key={v.label} className="flex items-center justify-between gap-4 py-3.5">
                      <span className="flex items-center gap-3"><span aria-hidden className="text-xl">{v.emoji}</span>{v.label}</span>
                      <span className="nowrap text-sm text-[#D9B565]">มูลค่า {v.value}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-3xl border border-[#D9B565]/40 bg-white/[0.03] p-7 text-center">
                <p className="text-sm text-[#B9C6BD] line-through">รวมมูลค่า {TOTAL_VALUE}</p>
                <p className="mt-2 text-sm">{courses.todayOnly}</p>
                <p className="mt-1 text-6xl font-semibold text-[#D9B565]" style={{ fontFamily: "var(--font-playfair)" }}>{PRICE}</p>
                <LineLink className={`${goldBtn} mt-6 w-full`}>{courses.cta}</LineLink>
                <p className="mt-4 text-xs leading-relaxed text-[#B9C6BD]">{courses.terms}</p>
              </div>
            </div>
          </div>
          <p className="mt-5 text-center text-sm" style={{ color: C.muted }}>{courses.bottomNote}</p>
        </div>
      </section>

      {/* INSTRUCTOR */}
      <section id="instructor" className="bg-white px-4 py-20 sm:px-6 lg:py-28">
        <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="relative mx-auto w-full max-w-xs">
            <div className="aspect-[4/5] rounded-[32px] bg-[radial-gradient(120%_80%_at_50%_0%,#1A4A31,#0A2418)] p-8 text-center text-[#F3EEE0] flex flex-col items-center justify-center">
              <Mark size={120} />
              <p className="mt-6 text-xl font-semibold">{instructor.name}</p>
              <p className="mt-1 text-sm text-[#D9B565]">📈 {instructor.markets}</p>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-[#7A5B14]">{instructor.tag}</p>
            <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">{instructor.name}</h2>
            <div className="mt-5 space-y-3 text-lg leading-relaxed" style={{ color: C.muted }}>
              <p>{instructor.bio1}</p>
              <p>{instructor.bio2}</p>
              <p>{instructor.bio3} {instructor.bio4}</p>
            </div>
            <dl className="mt-7 grid grid-cols-3 gap-3">
              {instructor.stats.map((s) => (
                <div key={s.label} className="rounded-2xl border border-[#14261C]/10 bg-[#F8F5EE] p-4 text-center">
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="text-2xl font-semibold text-[#1F6B3F]" style={{ fontFamily: "var(--font-playfair)" }}>{s.value}</dd>
                  <dd className="mt-1 text-xs" style={{ color: C.muted }}>{s.label}</dd>
                </div>
              ))}
            </dl>
            <LineLink className={`${greenBtn} mt-8`}>{instructor.cta}</LineLink>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" className="px-4 py-20 sm:px-6 lg:py-28">
        <div className="mx-auto max-w-6xl">
          <Eyebrow>{testimonials.tag}</Eyebrow>
          <h2 className="text-center text-3xl font-semibold sm:text-4xl lg:text-5xl">{testimonials.h2}</h2>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm" style={{ color: C.muted }}>
            <span>⭐ <strong className="text-[#14261C]">{testimonials.rating}</strong>/5</span>
            <span>🎓 {testimonials.studentsPre} <strong className="text-[#1F6B3F]">{testimonials.students}</strong></span>
            <span>🏆 {testimonials.proof}</span>
          </div>
          <div className="mt-4 text-center">
            <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-medium text-[#14261C] underline decoration-[#7A5B14]/40 underline-offset-4 hover:decoration-[#7A5B14]">
              <YouTubeIcon className="h-4 w-4" fill="#E00000" />{testimonials.youtube}
            </a>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {testimonials.items.map((t) => (
              <figure key={t.name} className="flex flex-col rounded-3xl border border-[#14261C]/10 bg-white p-7">
                <div className="flex gap-0.5" aria-label="5 ดาว">
                  {Array.from({ length: 5 }).map((_, j) => <Star key={j} className="h-4 w-4 fill-[#C9A24A] text-[#C9A24A]" aria-hidden />)}
                </div>
                <blockquote className="mt-4 flex-1 leading-relaxed text-[#2C3B32]">“{t.quote}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-[#14261C]/10 pt-4">
                  <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F1ECDF] text-xl">{t.avatar}</span>
                  <span>
                    <span className="block text-sm font-semibold"><span className="nowrap">{t.name}</span></span>
                    <span className="block text-xs" style={{ color: C.muted }}>{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
          <ul className="mt-8 flex flex-wrap justify-center gap-3">
            {testimonials.mini.map((r) => (
              <li key={r.name} className="rounded-full border border-[#14261C]/10 bg-white px-4 py-2 text-sm">
                {r.text} <span className="text-xs" style={{ color: C.muted }}><span className="nowrap">— {r.name}</span></span>
              </li>
            ))}
          </ul>
          <div className="mt-10 text-center">
            <LineLink className={greenBtn}>{testimonials.cta}</LineLink>
            <p className="mt-2 text-xs" style={{ color: C.muted }}>{testimonials.ctaNote}</p>
          </div>
        </div>
      </section>

      {/* OFFER */}
      <section id="offer" className="relative overflow-hidden px-4 py-20 text-[#F3EEE0] sm:px-6 lg:py-28" style={{ background: `radial-gradient(90% 60% at 50% 0%, #1A4A31, ${C.ink} 70%)` }}>
        <div className="relative mx-auto max-w-3xl text-center">
          <Eyebrow dark>{offer.tag}</Eyebrow>
          <h2 className="text-3xl font-semibold leading-tight sm:text-5xl">
            {offer.h2a}
            <span className="block text-[#D9B565]">{offer.h2b}</span>
          </h2>

          <div className="mx-auto mt-10 max-w-xl rounded-[32px] border border-[#D9B565]/50 bg-[#0C2A1C] p-6 text-left shadow-2xl sm:p-9">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-white/[0.04] p-4">
                <p className="text-xs font-medium text-[#F2B8B8]">⚠️ {offer.seatsLabelText}</p>
                <div className="mt-3 h-2 rounded-full bg-white/10" aria-hidden>
                  <div className="h-2 rounded-full bg-[linear-gradient(90deg,#F0D893,#D9B565)]" style={{ width: `${((TOTAL_SEATS - SEATS_LEFT) / TOTAL_SEATS) * 100}%` }} />
                </div>
                <p className="mt-2 font-semibold">เหลือ <span className="text-2xl text-[#D9B565]">{SEATS_LEFT}</span> / {TOTAL_SEATS} ที่นั่ง</p>
                <p className="mt-1 text-xs text-[#B9C6BD]">{offer.seatsAfter}</p>
              </div>
              <div className="rounded-2xl bg-white/[0.04] p-4">
                <p className="text-xs font-medium text-[#9FE3B8]">🟢 {offer.liveLabel}</p>
                <p className="mt-3 flex items-center gap-2 text-3xl font-semibold">
                  <span className="anim-pulse h-3 w-3 rounded-full bg-[#5BD08A]" aria-hidden />
                  <Viewers />
                </p>
                <p className="mt-1 text-xs text-[#B9C6BD]">{offer.liveSuffix}</p>
              </div>
            </div>

            <ul className="mt-6 divide-y divide-white/10 border-y border-white/10">
              {valueStack.map((v) => (
                <li key={v.label} className="flex items-center justify-between gap-4 py-3 text-sm sm:text-base">
                  <span className="flex items-center gap-3"><span aria-hidden className="text-lg">{v.emoji}</span>{v.label}</span>
                  <span className="nowrap text-[#B9C6BD]">{v.value}</span>
                </li>
              ))}
              <li className="flex items-center justify-between py-3 text-sm text-[#B9C6BD]">
                <span>{offer.totalLabel}</span><span className="line-through">{TOTAL_VALUE}</span>
              </li>
            </ul>

            <div className="mt-6 text-center">
              <p className="text-sm text-[#B9C6BD]">{offer.todayOnly}</p>
              <p className="mt-1 text-6xl font-semibold text-[#D9B565] sm:text-7xl" style={{ fontFamily: "var(--font-playfair)" }}>{PRICE}</p>
              <p className="mt-2 text-sm text-[#B9C6BD]">{offer.terms}</p>
              <OfferLineLink className={`${goldBtn} mt-6 w-full text-base sm:text-lg`}>{offer.cta}</OfferLineLink>
              <p className="mt-4 text-xs leading-relaxed text-[#CFD8D1] sm:text-sm">{offer.payment.map((t, i) => <span key={t}>{i > 0 && "  •  "}<span className="nowrap">{t}</span></span>)}</p>
            </div>
          </div>

          <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-[#CFD8D1]">
            <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[#D9B565]" aria-hidden />{offer.trust[0].text}</li>
            <li className="flex items-center gap-2"><Smartphone className="h-4 w-4 text-[#D9B565]" aria-hidden />{offer.trust[1].text}</li>
            <li className="flex items-center gap-2"><InfinityIcon className="h-4 w-4 text-[#D9B565]" aria-hidden />{offer.trust[2].text}</li>
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="px-4 py-20 sm:px-6 lg:py-28">
        <div className="mx-auto max-w-3xl">
          <Eyebrow>{faq.tag}</Eyebrow>
          <h2 className="text-center text-3xl font-semibold sm:text-4xl lg:text-5xl">{faq.h2}</h2>
          <p className="mt-3 text-center text-lg" style={{ color: C.muted }}>{faq.sub}</p>
          <div className="mt-10 divide-y divide-[#14261C]/10 border-y border-[#14261C]/10">
            {faq.items.map((f, i) => (
              <details key={f.q} className="group py-1" open={i === 0}>
                <summary className="flex items-center justify-between gap-4 py-4 text-left text-lg font-medium">
                  <span className="flex items-start gap-4">
                    <span className="w-6 shrink-0 text-[#7A5B14]" style={{ fontFamily: "var(--font-playfair)" }}>{i + 1}.</span>
                    {f.q}
                  </span>
                  <ChevronDown className="faq-chevron h-5 w-5 shrink-0 text-[#7A5B14]" aria-hidden />
                </summary>
                <p className="pb-5 pl-10 leading-relaxed" style={{ color: C.muted }}>{f.a}</p>
              </details>
            ))}
          </div>
          <div className="mt-12 rounded-3xl border border-[#14261C]/10 bg-white p-8 text-center">
            <p className="text-xl font-semibold">{faq.moreTitle}</p>
            <p className="mt-2 text-sm" style={{ color: C.muted }}>{faq.moreSub}</p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <LineLink className={greenBtn}>{faq.ctaApply}</LineLink>
              <LineLink className="inline-flex items-center justify-center gap-2 rounded-full border border-[#06C755] px-7 py-4 font-semibold text-[#047A35] hover:bg-[#06C755]/5">
                <MessageCircle className="h-5 w-5" aria-hidden />{faq.ctaLine}
              </LineLink>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section id="final-cta" className="bg-white px-4 py-20 sm:px-6 lg:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-2xl tracking-[0.3em] text-[#C9A24A]" aria-hidden>★★★★★</p>
          <p className="mt-4 text-lg" style={{ color: C.muted }}>{finalCta.kicker}</p>
          <h2 className="mt-3 text-3xl font-semibold leading-snug sm:text-5xl">
            <span className="block">{finalCta.h2a}</span>
            <span className="block text-[#1F6B3F]">{finalCta.h2b}</span>
            <span className="block">{finalCta.h2c}</span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed" style={{ color: C.muted }}>
            {finalCta.p1}<br />
            <strong className="text-[#14261C]">{finalCta.p2a}</strong> {finalCta.p2b} <strong className="text-[#1F6B3F]">{finalCta.p2c}</strong> {finalCta.p2d}
          </p>
          <div className="mx-auto mt-8 inline-block rounded-2xl border border-[#C9A24A]/40 bg-[#F8F5EE] px-6 py-4">
            <p className="text-sm" style={{ color: C.muted }}>{finalCta.highlight1}</p>
            <p className="mt-1 font-semibold">{finalCta.highlight2}</p>
          </div>
          <div className="mt-8 flex flex-col items-center gap-4">
            <LineLink className={`${goldBtn} text-lg`}>{finalCta.cta} </LineLink>
            <p className="text-sm" style={{ color: C.muted }}>
              <strong className="text-[#1F6B3F]">{PRICE}</strong> • {finalCta.priceTerms.join(" • ")}
            </p>
            <LineLink className="inline-flex items-center gap-2 rounded-full bg-[#06C755] px-7 py-3.5 font-semibold text-[#06260F] hover:brightness-95">
              <MessageCircle className="h-5 w-5" aria-hidden />{finalCta.lineCta}
            </LineLink>
          </div>
          <ul className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm" style={{ color: C.muted }}>
            {finalCta.reassurance.map((r) => <li key={r}>{r}</li>)}
          </ul>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#061A10] px-4 py-12 text-[#B9C6BD] sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-8 md:flex-row md:items-start">
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center gap-2.5 md:justify-start">
              <Mark size={40} />
              <span className="font-semibold text-[#F3E7C6]">{footer.brand}</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed">{footer.tagline1}<br />{footer.tagline2}</p>
          </div>
          <div className="text-center md:text-right">
            <p className="text-sm font-semibold text-[#F3E7C6]">{footer.contact}</p>
            <div className="mt-3 flex items-center justify-center gap-3 md:justify-end">
              <LineLink className="inline-flex items-center gap-1.5 rounded-full bg-[#06C755] px-4 py-2 text-sm font-semibold text-[#06260F]"><MessageCircle className="h-4 w-4" aria-hidden />LINE</LineLink>
              <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"><Facebook className="h-4 w-4" aria-hidden /></a>
              <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-sm text-white hover:bg-white/20"><YouTubeIcon className="h-3.5 w-3.5" />{footer.youtube}</a>
            </div>
            <p className="mt-3 text-xs">{footer.hours}</p>
          </div>
        </div>
        <div className="mx-auto mt-10 flex max-w-6xl flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-xs sm:flex-row">
          <p>{footer.copyright}</p>
          <p>{footer.madeWith}</p>
        </div>
      </footer>

      {/* Sticky mobile CTA */}
      <div data-sticky-cta className="fixed inset-x-0 bottom-0 z-50 border-t border-[#D9B565]/30 bg-[#0A2418]/95 px-4 py-3 backdrop-blur md:hidden" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
        <div className="flex items-center justify-between gap-3">
          <div className="leading-tight">
            <p className="text-lg font-semibold text-[#D9B565]" style={{ fontFamily: "var(--font-playfair)" }}>{PRICE}</p>
            <p className="text-[11px] text-[#B9C6BD] line-through">{FULL_PRICE}</p>
          </div>
          <LineLink className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[linear-gradient(135deg,#F0D893,#D9B565_45%,#B8923F)] px-5 py-3 text-[0.95rem] font-semibold text-[#0A2418]">
            สมัครเรียนเลย <ArrowRight className="h-4 w-4" aria-hidden />
          </LineLink>
        </div>
      </div>
    </div>
  );
}
