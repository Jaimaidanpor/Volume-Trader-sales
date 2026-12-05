// แบบ B "ตามเพลย์บุ๊กคอร์สออนไลน์" — Navy authority + Amber
// ลำดับ: Hero สัญญาผลลัพธ์ → Pain → หลักสูตร → ผู้สอน → รีวิว → ราคา+สิ่งที่ได้รับ+ที่นั่งจำกัด → FAQ → CTA
import { Check, X, ChevronDown, Star, ShieldCheck, Smartphone, Infinity as InfinityIcon, MessageCircle, Facebook, PlayCircle, Users, Clock } from "lucide-react";
import Image from "next/image";
import {
  PRICE, FULL_PRICE, TOTAL_VALUE, DISCOUNT_BADGE, SEATS_LEFT, TOTAL_SEATS, YOUTUBE_URL, FACEBOOK_URL, BATCH,
  urgency, hero, pain, solution, courses, valueStack, instructor, testimonials, offer, faq, finalCta, footer, navCta,
} from "./data";
import { LineLink, OfferLineLink, HeroScrollButton, Viewers, YouTubeIcon } from "./shared";

const amberBtn =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#F5A524] px-7 py-4 text-base font-bold text-[#0B1530] shadow-[0_8px_0_0_#B87300] transition-all hover:translate-y-0.5 hover:shadow-[0_5px_0_0_#B87300] active:translate-y-1 active:shadow-[0_3px_0_0_#B87300]";
const navyBtn =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1530] px-7 py-4 text-base font-bold text-white hover:bg-[#13224A] transition-colors";

function Tag({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <span className={`inline-block rounded-md px-3 py-1 text-sm font-semibold ${dark ? "bg-[#F5A524]/15 text-[#FBC15E]" : "bg-[#0B1530] text-[#FBC15E]"}`}>
      {children}
    </span>
  );
}

function SectionCta({ dark = false, label = navCta }: { dark?: boolean; label?: string }) {
  return (
    <div className="mt-12 flex flex-col items-center gap-2 text-center">
      <LineLink className={amberBtn}>{label}</LineLink>
      <p className={`text-sm ${dark ? "text-[#CBD5E1]" : "text-[#475569]"}`}>
        ปกติ <span className="line-through">{FULL_PRICE}</span> · {urgency.seatsPrefix.replace("🔥 ", "")} {urgency.seats}
      </p>
    </div>
  );
}

export default function VariantB() {
  return (
    <div className="vt-preview min-h-screen bg-[#F7F8FB] pb-24 text-[#0F172A] md:pb-0" style={{ ["--vt-focus" as string]: "#F5A524" }}>
      {/* Urgency */}
      <div className="bg-[#F5A524] text-[#0B1530]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-2 text-center text-xs font-semibold sm:text-sm">
          <span>
            {urgency.seatsPrefix} <span className="rounded bg-[#0B1530] px-1.5 py-0.5 text-[#FBC15E]">{urgency.seats}</span>{" "}
            <span className="nowrap">{urgency.atPrice}</span> {urgency.suffix}
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="anim-pulse h-2 w-2 rounded-full bg-[#0B6B2E]" aria-hidden />
            <Viewers className="font-bold" /> {urgency.viewersSuffix}
          </span>
        </div>
      </div>

      {/* Nav */}
      <header className="sticky top-0 z-40 bg-[#0B1530]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <a href="#hero" className="flex items-center gap-2" aria-label="Volume Trader">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white"><Image src="/preview/vt-mark.png" alt="" width={30} height={30} priority /></span>
            <span className="font-bold text-white">Volume<span className="text-[#F5A524]">Trader</span> Pro</span>
          </a>
          <LineLink className="hidden rounded-lg bg-[#F5A524] px-5 py-2 text-sm font-bold text-[#0B1530] sm:inline-flex">{navCta}</LineLink>
        </div>
      </header>

      {/* 1. HERO — สัญญาผลลัพธ์ */}
      <section id="hero" className="relative overflow-hidden bg-[#0B1530] text-white">
        <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-[#F5A524]/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:pb-24 lg:pt-20">
          <div>
            <Tag dark>{solution.intro} {solution.h2a} {solution.h2b}</Tag>
            <h1 className="mt-5 text-[clamp(2.25rem,9.5vw,4rem)] font-extrabold">
              <span className="block">{hero.after.title.replace("✅ ", "")}</span>
              <span className="block text-[#F5A524]">{hero.after.desc}</span>
            </h1>
            <p className="mt-6 text-lg font-semibold text-white sm:text-xl">
              {hero.h1[0]} <span className="nowrap">{hero.h1[1]}</span> {hero.h1[2]}
            </p>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-[#CBD5E1] sm:text-lg">
              {hero.subPre} <strong className="text-white">{hero.subLine}</strong> {hero.subMid}{" "}
              <strong className="text-[#FBC15E]">{hero.subForce}</strong> {hero.subPost}
            </p>
            <ul className="mt-6 space-y-2">
              {solution.transformations.map((t) => (
                <li key={t.to} className="flex items-start gap-3 text-[0.98rem]">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F5A524] text-[#0B1530]"><Check className="h-4 w-4" strokeWidth={3} aria-hidden /></span>
                  <span><span className="text-[#94A3B8] line-through">{t.from}</span> → <strong>{t.to}</strong></span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center [&>*]:sm:whitespace-nowrap">
              <HeroScrollButton className={amberBtn}>{hero.cta}</HeroScrollButton>
              <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 px-5 py-3.5 text-sm font-medium text-white hover:bg-white/5">
                <YouTubeIcon className="h-4 w-4" fill="#FF4D4D" />{hero.youtube}
              </a>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#CBD5E1]">
              <span className="flex items-center gap-1"><Star className="h-4 w-4 fill-[#F5A524] text-[#F5A524]" aria-hidden /> <strong className="text-white">{testimonials.rating}</strong>/5</span>
              <span className="flex items-center gap-1.5"><Users className="h-4 w-4 text-[#F5A524]" aria-hidden />{testimonials.studentsPre} <strong className="text-white">{testimonials.students}</strong></span>
              <span className="flex items-center gap-1.5"><PlayCircle className="h-4 w-4 text-[#F5A524]" aria-hidden />{hero.floatBadge}</span>
            </div>
          </div>

          {/* Price card preview */}
          <div className="rounded-3xl bg-white p-6 text-[#0F172A] shadow-2xl sm:p-8">
            <div className="flex items-center justify-between">
              <p className="font-bold">{hero.cardTitle}</p>
              <span className="nowrap shrink-0 rounded-md bg-[#DC2626] px-2.5 py-1 text-xs font-bold text-white">{DISCOUNT_BADGE} 🔥</span>
            </div>
            <div className="mt-5 flex h-24 items-end gap-1" aria-hidden>
              {hero.bars.map((h, i) => (
                <div key={i} className="anim-rise flex-1 rounded-t" style={{ height: `${h}%`, animationDelay: `${i * 40}ms`, background: h > 75 ? "#F5A524" : "#1E3A8A" }} />
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {hero.metrics.map((m) => (
                <div key={m.label} className="rounded-lg bg-[#F1F5F9] px-3 py-2">
                  <div className="text-[11px] text-[#475569]">{m.label}</div>
                  <div className="font-bold">{m.value}</div>
                </div>
              ))}
            </div>
            <div className="mt-6 border-t border-dashed border-[#CBD5E1] pt-5 text-center">
              <p className="text-sm text-[#475569]">{hero.priceNote} <span className="line-through">(ปกติ {FULL_PRICE})</span></p>
              <p className="mt-1 font-head text-5xl font-extrabold text-[#0B1530]">{PRICE}</p>
              <p className="mt-2 text-sm font-semibold text-[#B91C1C]">🔥 เหลือเพียง {hero.urgencyStrip} ในราคา {PRICE}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PAIN */}
      <section id="pain" className="px-4 py-20 sm:px-6 lg:py-24">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <Tag>{pain.tag}</Tag>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl lg:text-5xl">{pain.h2}</h2>
            <p className="mt-3 text-lg text-[#475569]">{pain.sub}</p>
          </div>
          <div className="mt-10 grid gap-3 sm:grid-cols-2">
            {[...hero.bullets, ...pain.points].map((p) => (
              <div key={p.text} className="flex items-start gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
                <span aria-hidden className="text-2xl leading-7">{p.emoji}</span>
                <p className="font-medium leading-relaxed">“{p.text}”</p>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-3xl bg-[#0B1530] p-7 text-center text-white sm:p-10">
            <p className="text-2xl font-bold text-[#FBC15E] sm:text-3xl">{pain.empathy}</p>
            <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-[#CBD5E1] sm:text-lg">
              {pain.pivotPre} <strong className="text-white">{pain.pivotVolume}</strong> {pain.pivotMid} <strong className="text-[#FBC15E]">{pain.pivotEnd}</strong>
            </p>
            <p className="mt-4 font-semibold">{hero.transition}</p>
          </div>

          {/* Before/After */}
          <div className="mt-10 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
            <div className="grid grid-cols-[0.8fr_1fr_1fr] bg-[#F1F5F9] text-sm font-bold sm:text-base">
              <div className="px-3 py-3 sm:px-5">{solution.tableHead.label}</div>
              <div className="px-3 py-3 text-[#B91C1C] sm:px-5">{solution.tableHead.before}</div>
              <div className="px-3 py-3 text-[#15803D] sm:px-5">{solution.tableHead.after}</div>
            </div>
            {solution.rows.map((r) => (
              <div key={r.label} className="grid grid-cols-[0.8fr_1fr_1fr] border-t border-[#E2E8F0] text-sm sm:text-base">
                <div className="px-3 py-3.5 font-semibold sm:px-5">{r.label}</div>
                <div className="flex gap-1.5 px-3 py-3.5 text-[#475569] sm:px-5"><X className="mt-1 h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden />{r.before}</div>
                <div className="flex gap-1.5 px-3 py-3.5 font-medium sm:px-5"><Check className="mt-1 h-4 w-4 shrink-0 text-[#15803D]" aria-hidden />{r.after}</div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-center text-[#475569]">{solution.sub}</p>
          <SectionCta />
        </div>
      </section>

      {/* 3. CURRICULUM */}
      <section id="courses" className="bg-white px-4 py-20 sm:px-6 lg:py-24">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <Tag>{courses.tag}</Tag>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl lg:text-5xl">{courses.h2}</h2>
            <p className="mx-auto mt-3 max-w-xl text-lg text-[#475569]">
              {courses.subPre} <strong className="text-[#0B1530]">{courses.subStrong}</strong> {courses.subPost}
            </p>
          </div>
          <ol className="relative mt-12 space-y-6 border-l-2 border-[#E2E8F0] pl-6 sm:pl-10">
            {courses.phases.map((ph) => (
              <li key={ph.phase} className="relative">
                <span aria-hidden className="absolute -left-[2.15rem] top-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#F5A524] text-base sm:-left-[3.15rem]">{ph.emoji}</span>
                <div className="rounded-2xl border border-[#E2E8F0] bg-[#F7F8FB] p-5 sm:p-7">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="rounded bg-[#0B1530] px-2 py-0.5 text-xs font-bold text-[#FBC15E]">{ph.phase}</span>
                    <h3 className="text-xl font-bold sm:text-2xl">{ph.title}</h3>
                    <span className="text-sm text-[#475569]">{ph.lessons}</span>
                  </div>
                  <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                    {ph.modules.map((m) => (
                      <li key={m.num} className="flex items-start gap-2.5 rounded-xl bg-white px-3 py-2.5">
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#0B1530] text-xs font-bold text-white">{m.num}</span>
                        <span className="text-[0.95rem] leading-snug">{m.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
          <SectionCta />
        </div>
      </section>

      {/* 4. INSTRUCTOR */}
      <section id="instructor" className="bg-[#0B1530] px-4 py-20 text-white sm:px-6 lg:py-24">
        <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-[0.75fr_1.25fr]">
          <div className="mx-auto flex aspect-square w-56 flex-col items-center justify-center rounded-full border-4 border-[#F5A524] bg-[#13224A] sm:w-64">
            <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white"><Image loading="eager" src="/preview/vt-mark.png" alt="" width={80} height={80} /></span>
            <p className="mt-3 text-sm font-semibold text-[#FBC15E]">{instructor.markets}</p>
          </div>
          <div>
            <Tag dark>{instructor.tag}</Tag>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">{instructor.name}</h2>
            <div className="mt-4 space-y-3 leading-relaxed text-[#CBD5E1] sm:text-lg">
              <p>{instructor.bio1}</p>
              <p>{instructor.bio2}</p>
              <p>{instructor.bio3} {instructor.bio4}</p>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-3">
              {instructor.stats.map((s) => (
                <div key={s.label} className="rounded-xl bg-white/5 p-3 text-center">
                  <div className="font-head text-2xl font-extrabold text-[#F5A524]">{s.value}</div>
                  <div className="mt-0.5 text-xs text-[#CBD5E1]">{s.label}</div>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <LineLink className={amberBtn}>{instructor.cta}</LineLink>
              <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 px-5 py-3.5 text-sm font-medium hover:bg-white/5">
                <YouTubeIcon className="h-4 w-4" fill="#FF4D4D" />{footer.youtube}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 5. TESTIMONIALS */}
      <section id="testimonials" className="px-4 py-20 sm:px-6 lg:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <Tag>{testimonials.tag}</Tag>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl lg:text-5xl">{testimonials.h2}</h2>
            <div className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-semibold text-[#334155]">
              <span>⭐ {testimonials.rating}/5</span>
              <span>🎓 {testimonials.studentsPre} {testimonials.students}</span>
              <span>🏆 {testimonials.proof}</span>
            </div>
            <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium hover:border-[#F5A524]">
              <YouTubeIcon className="h-4 w-4" fill="#E00000" />{testimonials.youtube}
            </a>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {testimonials.items.map((t) => (
              <figure key={t.name} className="flex flex-col rounded-2xl border-t-4 border-[#F5A524] bg-white p-6 shadow-sm">
                <div className="flex gap-0.5" aria-label="5 ดาว">
                  {Array.from({ length: 5 }).map((_, j) => <Star key={j} className="h-4 w-4 fill-[#F5A524] text-[#F5A524]" aria-hidden />)}
                </div>
                <blockquote className="mt-3 flex-1 leading-relaxed">“{t.quote}”</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span aria-hidden className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FEF3C7] text-xl">{t.avatar}</span>
                  <span><span className="block text-sm font-bold"><span className="nowrap">{t.name}</span></span><span className="block text-xs text-[#475569]">{t.role}</span></span>
                </figcaption>
              </figure>
            ))}
          </div>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {testimonials.mini.map((r) => (
              <li key={r.name} className="rounded-xl bg-white p-4 text-sm shadow-sm">
                <p>{r.text}</p><p className="mt-1 text-xs text-[#475569]"><span className="nowrap">— {r.name}</span></p>
              </li>
            ))}
          </ul>
          <SectionCta label={testimonials.cta} />
        </div>
      </section>

      {/* 6. PRICE + VALUE + SEATS */}
      <section id="offer" className="bg-[#0B1530] px-4 py-20 text-white sm:px-6 lg:py-24">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <Tag dark>{offer.tag}</Tag>
            <h2 className="mt-4 text-3xl font-bold sm:text-5xl">
              {offer.h2a} <span className="nowrap text-[#F5A524]">{offer.h2b}</span>
            </h2>
          </div>
          <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-3xl bg-white p-6 text-[#0F172A] sm:p-8">
              <h3 className="text-xl font-bold">{courses.valueTitle}</h3>
              <ul className="mt-5 space-y-3">
                {valueStack.map((v) => (
                  <li key={v.label} className="flex items-center justify-between gap-3 rounded-xl bg-[#F7F8FB] px-4 py-3">
                    <span className="flex items-center gap-3 font-medium"><span aria-hidden className="text-xl">{v.emoji}</span>{v.label}</span>
                    <span className="nowrap text-sm text-[#475569]">มูลค่า {v.value}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex items-center justify-between border-t border-[#E2E8F0] pt-4 font-semibold">
                <span>{offer.totalLabel}</span><span className="text-[#B91C1C] line-through">{TOTAL_VALUE}</span>
              </div>
              <div className="mt-6 rounded-2xl bg-[#FEF3C7] p-5 text-center">
                <p className="text-sm font-semibold text-[#78350F]">{offer.todayOnly}</p>
                <p className="mt-1 font-head text-6xl font-extrabold text-[#0B1530]">{PRICE}</p>
                <p className="mt-1 text-sm text-[#78350F]">{offer.terms}</p>
              </div>
              <OfferLineLink className={`${amberBtn} mt-6 w-full text-base sm:text-lg`}>{offer.cta}</OfferLineLink>
              <p className="mt-4 text-center text-sm text-[#475569]">{offer.payment.map((t, i) => <span key={t}>{i > 0 && " · "}<span className="nowrap">{t}</span></span>)}</p>
            </div>

            <div className="flex flex-col gap-5">
              <div className="rounded-3xl border border-[#F5A524]/40 bg-[#13224A] p-6">
                <p className="flex items-center gap-2 text-sm font-semibold text-[#FCA5A5]"><Clock className="h-4 w-4" aria-hidden />{BATCH} — ที่นั่งคงเหลือ</p>
                <p className="mt-3 font-head text-3xl font-extrabold">เหลือ <span className="text-[#F5A524]">{SEATS_LEFT}</span> / {TOTAL_SEATS} ที่นั่ง</p>
                <div className="mt-3 h-3 rounded-full bg-white/10" aria-hidden>
                  <div className="h-3 rounded-full bg-[#F5A524]" style={{ width: `${((TOTAL_SEATS - SEATS_LEFT) / TOTAL_SEATS) * 100}%` }} />
                </div>
                <p className="mt-2 text-sm text-[#CBD5E1]">{offer.seatsAfter}</p>
                <p className="mt-2 text-sm text-[#CBD5E1]">{courses.bottomNote}</p>
              </div>
              <div className="rounded-3xl bg-[#13224A] p-6">
                <p className="text-sm font-semibold text-[#86EFAC]">🟢 {offer.liveLabel}</p>
                <p className="mt-2 flex items-center gap-2 text-3xl font-extrabold"><span className="anim-pulse h-3 w-3 rounded-full bg-[#22C55E]" aria-hidden /><Viewers /></p>
                <p className="text-sm text-[#CBD5E1]">{offer.liveSuffix}</p>
              </div>
              <ul className="space-y-3 rounded-3xl bg-[#13224A] p-6 text-[#E2E8F0]">
                <li className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-[#F5A524]" aria-hidden />{offer.trust[0].text}</li>
                <li className="flex items-center gap-3"><Smartphone className="h-5 w-5 text-[#F5A524]" aria-hidden />{offer.trust[1].text}</li>
                <li className="flex items-center gap-3"><InfinityIcon className="h-5 w-5 text-[#F5A524]" aria-hidden />{offer.trust[2].text}</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FAQ */}
      <section id="faq" className="bg-white px-4 py-20 sm:px-6 lg:py-24">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <Tag>{faq.tag}</Tag>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl lg:text-5xl">{faq.h2}</h2>
            <p className="mt-3 text-lg text-[#475569]">{faq.sub}</p>
          </div>
          <div className="mt-10 space-y-3">
            {faq.items.map((f, i) => (
              <details key={f.q} className="rounded-2xl border border-[#E2E8F0] bg-[#F7F8FB] px-5 open:border-[#F5A524] open:bg-white" open={i === 0}>
                <summary className="flex items-center justify-between gap-4 py-4 font-semibold">
                  <span className="flex items-start gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0B1530] text-sm text-[#FBC15E]">{i + 1}</span>{f.q}</span>
                  <ChevronDown className="faq-chevron h-5 w-5 shrink-0" aria-hidden />
                </summary>
                <p className="pb-5 pl-10 leading-relaxed text-[#475569]">{f.a}</p>
              </details>
            ))}
          </div>
          <div className="mt-10 rounded-2xl bg-[#F7F8FB] p-7 text-center">
            <p className="text-xl font-bold">{faq.moreTitle}</p>
            <p className="mt-1 text-sm text-[#475569]">{faq.moreSub}</p>
            <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
              <LineLink className={navyBtn}>{faq.ctaApply}</LineLink>
              <LineLink className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#06C755] px-7 py-4 font-bold text-[#06260F]"><MessageCircle className="h-5 w-5" aria-hidden />{faq.ctaLine}</LineLink>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FINAL CTA */}
      <section id="final-cta" className="relative overflow-hidden bg-[#F5A524] px-4 py-20 text-[#0B1530] sm:px-6 lg:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-2xl tracking-[0.3em]" aria-hidden>★★★★★</p>
          <p className="mt-3 text-lg font-medium">{finalCta.kicker}</p>
          <h2 className="mt-2 text-3xl font-extrabold leading-snug sm:text-5xl">
            {finalCta.h2a} <span className="nowrap underline decoration-[#0B1530]/30 decoration-4 underline-offset-8">{finalCta.h2b}</span> {finalCta.h2c}
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed">
            {finalCta.p1}<br /><strong>{finalCta.p2a}</strong> {finalCta.p2b} <strong>{finalCta.p2c}</strong> {finalCta.p2d}
          </p>
          <div className="mx-auto mt-6 inline-block rounded-xl bg-white/50 px-5 py-3 text-sm">
            {finalCta.highlight1} · <strong>{finalCta.highlight2}</strong>
          </div>
          <div className="mt-8 flex flex-col items-center gap-3">
            <LineLink className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1530] px-8 py-4 text-lg font-bold text-white shadow-[0_8px_0_0_#020617] hover:translate-y-0.5">{finalCta.cta}</LineLink>
            <p className="text-sm font-semibold">{PRICE} · {finalCta.priceTerms.join(" · ")}</p>
            <LineLink className="inline-flex items-center gap-2 rounded-xl bg-[#06C755] px-6 py-3 font-bold text-[#06260F]"><MessageCircle className="h-5 w-5" aria-hidden />{finalCta.lineCta}</LineLink>
          </div>
          <ul className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-medium">
            {finalCta.reassurance.map((r) => <li key={r}>{r}</li>)}
          </ul>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#060B1A] px-4 py-12 text-[#94A3B8] sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-8 md:flex-row md:items-start">
          <div className="text-center md:text-left">
            <p className="font-bold text-white">{footer.brand}</p>
            <p className="mt-2 text-sm leading-relaxed">{footer.tagline1}<br />{footer.tagline2}</p>
          </div>
          <div className="text-center md:text-right">
            <p className="text-sm font-semibold text-white">{footer.contact}</p>
            <div className="mt-3 flex items-center justify-center gap-3 md:justify-end">
              <LineLink className="inline-flex items-center gap-1.5 rounded-lg bg-[#06C755] px-4 py-2 text-sm font-bold text-[#06260F]"><MessageCircle className="h-4 w-4" aria-hidden />LINE</LineLink>
              <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white"><Facebook className="h-4 w-4" aria-hidden /></a>
              <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-4 py-2 text-sm text-white"><YouTubeIcon className="h-3.5 w-3.5" />{footer.youtube}</a>
            </div>
            <p className="mt-3 text-xs">{footer.hours}</p>
          </div>
        </div>
        <div className="mx-auto mt-10 flex max-w-6xl flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-xs sm:flex-row">
          <p>{footer.copyright}</p><p>{footer.madeWith}</p>
        </div>
      </footer>

      {/* Sticky mobile CTA */}
      <div data-sticky-cta className="fixed inset-x-0 bottom-0 z-50 border-t border-[#E2E8F0] bg-white px-4 py-3 shadow-[0_-8px_24px_rgba(11,21,48,0.12)] md:hidden" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
        <div className="flex items-center gap-3">
          <div className="leading-tight">
            <p className="text-lg font-extrabold text-[#0B1530]">{PRICE}</p>
            <p className="text-[11px] font-semibold text-[#B91C1C]">เหลือ {SEATS_LEFT} ที่นั่ง</p>
          </div>
          <LineLink className="flex-1 rounded-xl bg-[#F5A524] px-4 py-3 text-center font-bold text-[#0B1530]">สมัครเรียนเลย →</LineLink>
        </div>
      </div>
    </div>
  );
}
