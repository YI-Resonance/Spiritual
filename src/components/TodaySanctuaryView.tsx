import React, { useEffect, useRef, useState } from "react";
import { BookOpen, Check, Flame, Pause, Play, RotateCcw, Sparkles } from "lucide-react";
import { getAllGospelReadings } from "../data/liturgy";
import type {
  CompanionResponse,
  DailyGospel,
  JournalEntry,
  LectioFields,
  LiturgicalDayInfo,
  SaintInfo,
} from "../types";
import { CompanionCard } from "./CompanionCard";

interface TodaySanctuaryViewProps {
  liturgicalInfo: LiturgicalDayInfo;
  saint: SaintInfo;
  defaultGospel: DailyGospel;
  onSaveLectioEntry: (entry: JournalEntry) => void;
  onQuickGoExamen: () => void;
}

const LECTIO_STEPS = [
  { key: "lectio", index: "01", latin: "Lectio", title: "誦讀", subtitle: "細讀聖言，記下觸動你心靈的一句話" },
  { key: "meditatio", index: "02", latin: "Meditatio", title: "默想", subtitle: "反覆思量，天主透過這段話向今日的我說什麼" },
  { key: "oratio", index: "03", latin: "Oratio", title: "祈禱", subtitle: "把內心最真實的感恩、掙扎與渴望告訴天主" },
  { key: "contemplatio", index: "04", latin: "Contemplatio", title: "默觀", subtitle: "放下言語與思慮，在主前靜默安息" },
] as const;

export const TodaySanctuaryView: React.FC<TodaySanctuaryViewProps> = ({
  liturgicalInfo,
  saint,
  defaultGospel,
  onSaveLectioEntry,
  onQuickGoExamen,
}) => {
  const allReadings = getAllGospelReadings();
  const [selectedGospelId, setSelectedGospelId] = useState(defaultGospel.id);
  const currentGospel =
    allReadings.find((g) => g.id === selectedGospelId) ?? defaultGospel;

  const [activeStep, setActiveStep] = useState<(typeof LECTIO_STEPS)[number]["key"]>("lectio");
  const [fields, setFields] = useState<LectioFields>({
    lectioWord: "",
    meditatioNote: "",
    oratioPrayer: "",
    contemplatioRest: "",
  });

  const [savedNotice, setSavedNotice] = useState(false);
  const [savedEntryId, setSavedEntryId] = useState<string | null>(null);
  const [companion, setCompanion] = useState<CompanionResponse | undefined>(undefined);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Silent contemplation 2-minute timer
  const [timerSeconds, setTimerSeconds] = useState(120);
  const [timerRunning, setTimerRunning] = useState(false);

  // Image fallback flags
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [marginImgFailed, setMarginImgFailed] = useState(false);

  const lectioSectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  function formatTimer(sec: number): string {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function buildCombinedContent(): string {
    const parts: string[] = [];
    if (fields.lectioWord.trim()) parts.push(`【誦讀】${fields.lectioWord.trim()}`);
    if (fields.meditatioNote.trim()) parts.push(`【默想】${fields.meditatioNote.trim()}`);
    if (fields.oratioPrayer.trim()) parts.push(`【祈禱】${fields.oratioPrayer.trim()}`);
    if (fields.contemplatioRest.trim()) parts.push(`【默觀】${fields.contemplatioRest.trim()}`);
    return parts.join("\n\n");
  }

  function persistCurrentEntry(nextCompanion?: CompanionResponse): JournalEntry | null {
    const combined = buildCombinedContent();
    if (!combined) return null;

    const now = new Date().toISOString();
    const id = savedEntryId ?? `lectio-${Date.now()}`;
    const entry: JournalEntry = {
      id,
      dateISO: liturgicalInfo.dateISO,
      createdAt: now,
      updatedAt: now,
      type: "lectio",
      title: currentGospel.title,
      liturgicalSeason: liturgicalInfo.seasonName,
      scriptureReference: currentGospel.reference,
      content: combined,
      lectioFields: { ...fields },
      companion: nextCompanion ?? companion,
    };

    onSaveLectioEntry(entry);
    setSavedEntryId(id);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2600);
    return entry;
  }

  async function handleAskCompanion() {
    const combined = buildCombinedContent();
    if (!combined) {
      setAiError("請至少在任一步驟寫下一段默想或祈禱，再邀請靈修陪伴回應。");
      return;
    }

    setAiError(null);
    setIsLoadingAi(true);
    try {
      const res = await fetch("/api/companion/reflect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "lectio",
          title: currentGospel.title,
          scripture: `${currentGospel.reference}：${currentGospel.verses.join(" ")}`,
          reflectionText: combined,
          liturgicalSeason: liturgicalInfo.seasonName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "無法取得靈修陪伴回應，請稍後再試。");
      }

      const nextCompanion: CompanionResponse = {
        ...data,
        generatedAt: new Date().toISOString(),
      };
      setCompanion(nextCompanion);
      persistCurrentEntry(nextCompanion);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "連線失敗，請稍後再試。");
    } finally {
      setIsLoadingAi(false);
    }
  }

  const hasAnyText =
    Boolean(fields.lectioWord.trim()) ||
    Boolean(fields.meditatioNote.trim()) ||
    Boolean(fields.oratioPrayer.trim()) ||
    Boolean(fields.contemplatioRest.trim());

  return (
    <div className="space-y-12 pb-16">
      {/* Subtle Liturgical Season Ambient Glow */}
      <section className="relative overflow-hidden border-b border-[#EBE5D8]/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/4 w-[520px] h-[320px] rounded-full blur-3xl opacity-70"
          style={{ background: liturgicalInfo.glowRgba }}
        />

        <div className="relative max-w-6xl mx-auto px-5 sm:px-8 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Hero Left Column */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#9E978B]">
                  <span className="tabular-nums">{liturgicalInfo.formattedDate}</span>
                  <span aria-hidden="true">·</span>
                  <span>{liturgicalInfo.weekdayLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span style={{ color: liturgicalInfo.accentHex }} className="font-medium">
                    {liturgicalInfo.seasonName}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>禮儀色：{liturgicalInfo.colorLabel}</span>
                </div>

                <h1 className="font-sacred text-3xl sm:text-4xl lg:text-[42px] font-medium leading-[1.28] text-[#F5EFE2]">
                  在靜夜燭光裡，聆聽今日臨近你的聖言
                </h1>

                <p className="scripture-prose text-base text-[#EBE5D8]/80 max-w-2xl">
                  {liturgicalInfo.seasonMeditation}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    lectioSectionRef.current?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="px-5 py-2.5 rounded-lg bg-[#D9A74A] text-[#0B0E14] text-sm font-medium hover:bg-[#E5B964] transition-colors whitespace-nowrap shrink-0"
                >
                  開始今晚的聖言誦讀
                </button>
                <button
                  type="button"
                  onClick={onQuickGoExamen}
                  className="px-5 py-2.5 rounded-lg border border-[#EBE5D8]/20 text-sm text-[#EBE5D8] hover:border-[#D9A74A]/60 hover:text-[#F3E6CA] transition-colors whitespace-nowrap shrink-0"
                >
                  進入睡前意識省察
                </button>
              </div>
            </div>

            {/* Hero Right Column */}
            <div className="lg:col-span-5">
              <figure className="relative h-full min-h-[240px] lg:min-h-[320px] rounded-xl overflow-hidden border border-[#EBE5D8]/12 bg-[#121620]">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/nocturnal_sanctuary_candle_1797231887956.jpg"
                    alt="靜謐夜間聖堂石桌上的蠟燭、翻開的聖經與木製玫瑰念珠"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full lg:h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-b from-[#171C28] to-[#0B0E14]">
                    <Flame className="w-8 h-8 text-[#D9A74A] mb-3" aria-hidden="true" />
                    <p className="font-sacred text-lg text-[#F3E6CA]">Vespera 夜間祈禱室</p>
                    <p className="text-xs text-[#9E978B] mt-1">{liturgicalInfo.seasonSubtitle}</p>
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0B0E14]/85 via-[#0B0E14]/20 to-transparent"
                />
                <figcaption className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs text-[#EBE5D8]/85">
                  <span>主說：我的言語就是神，就是生命。</span>
                  <span className="text-[#D9A74A]/90 font-display italic">Vespera</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Main Asymmetric Reading & Lectio Divina Workspace */}
      <section
        ref={lectioSectionRef}
        className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10"
      >
        {/* Left 8 Columns: Daily Gospel + Lectio Divina */}
        <div className="lg:col-span-8 space-y-8">
          {/* Scripture Card */}
          <article className="rounded-xl border border-[#EBE5D8]/12 bg-[#121620] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EBE5D8]/10 pb-5">
              <div className="space-y-1.5">
                <p className="text-xs text-[#D9A74A] tracking-wide">
                  {currentGospel.seasonTag} · 思高本聖經選讀
                </p>
                <h2 className="font-sacred text-2xl sm:text-[26px] text-[#F5EFE2]">
                  {currentGospel.title}
                </h2>
                <p className="text-xs text-[#9E978B]">{currentGospel.reference}</p>
              </div>

              <div className="shrink-0">
                <label htmlFor="gospel-selector" className="sr-only">
                  選擇默想經文
                </label>
                <select
                  id="gospel-selector"
                  value={currentGospel.id}
                  onChange={(e) => setSelectedGospelId(e.target.value)}
                  className="rounded-lg border border-[#EBE5D8]/15 bg-[#0B0E14] px-3 py-2 text-xs text-[#EBE5D8] focus:outline-none focus:border-[#D9A74A]"
                >
                  {allReadings.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.id === defaultGospel.id ? `今日推薦 · ${g.title}` : g.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-4 max-w-prose">
              {currentGospel.verses.map((verse, idx) => (
                <p
                  key={idx}
                  className={`scripture-prose text-[17px] text-[#EBE5D8]/95 ${
                    idx === 0
                      ? "first-letter:text-3xl first-letter:font-sacred first-letter:text-[#D9A74A] first-letter:mr-1"
                      : ""
                  }`}
                >
                  {verse}
                </p>
              ))}
            </div>
          </article>

          {/* Lectio Divina 4-Step Reflection Workspace */}
          <div className="rounded-xl border border-[#EBE5D8]/12 bg-[#121620] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#EBE5D8]/10 pb-5">
              <div>
                <p className="text-xs text-[#9E978B]">聖言誦讀四重階梯</p>
                <h3 className="font-sacred text-xl text-[#F3EBD8] mt-1">
                  Lectio Divina 夜間默想筆記
                </h3>
              </div>
              <span className="text-xs text-[#9E978B]">
                僅儲存於本機瀏覽器
              </span>
            </div>

            {/* 4-Step Interactive Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {LECTIO_STEPS.map((step) => {
                const isActive = activeStep === step.key;
                const hasText =
                  (step.key === "lectio" && fields.lectioWord.trim()) ||
                  (step.key === "meditatio" && fields.meditatioNote.trim()) ||
                  (step.key === "oratio" && fields.oratioPrayer.trim()) ||
                  (step.key === "contemplatio" && fields.contemplatioRest.trim());
                return (
                  <button
                    key={step.key}
                    type="button"
                    onClick={() => setActiveStep(step.key)}
                    className={`px-3.5 py-2.5 rounded-lg border text-left transition-colors ${
                      isActive
                        ? "border-[#D9A74A]/70 bg-[#D9A74A]/12 text-[#F3E6CA]"
                        : "border-[#EBE5D8]/10 bg-[#0B0E14]/60 text-[#9E978B] hover:text-[#EBE5D8] hover:border-[#EBE5D8]/25"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] tabular-nums">
                      <span>{step.index}. {step.latin}</span>
                      {hasText && <Check className="w-3 h-3 text-[#D9A74A]" aria-label="已填寫" />}
                    </div>
                    <div className="text-sm font-medium mt-0.5 whitespace-nowrap">
                      {step.title}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Step Active Prompt & Editor */}
            {activeStep === "lectio" && (
              <div className="space-y-3">
                <p className="text-sm text-[#D9A74A]/95 leading-relaxed">
                  {currentGospel.lectioPrompt}
                </p>
                <textarea
                  value={fields.lectioWord}
                  onChange={(e) => setFields((f) => ({ ...f, lectioWord: e.target.value }))}
                  rows={5}
                  placeholder="抄錄或記下今晚特別照亮你的那句聖經話語…"
                  className="w-full rounded-lg border border-[#EBE5D8]/15 bg-[#0B0E14] px-4 py-3.5 text-sm text-[#EBE5D8] leading-relaxed placeholder:text-[#9E978B]/60 focus:outline-none focus:border-[#D9A74A]/60"
                />
              </div>
            )}

            {activeStep === "meditatio" && (
              <div className="space-y-3">
                <p className="text-sm text-[#D9A74A]/95 leading-relaxed">
                  {currentGospel.meditatioPrompt}
                </p>
                <textarea
                  value={fields.meditatioNote}
                  onChange={(e) => setFields((f) => ({ ...f, meditatioNote: e.target.value }))}
                  rows={5}
                  placeholder="結合今天遇見的人事物，寫下主耶穌對你內心的溫柔提醒…"
                  className="w-full rounded-lg border border-[#EBE5D8]/15 bg-[#0B0E14] px-4 py-3.5 text-sm text-[#EBE5D8] leading-relaxed placeholder:text-[#9E978B]/60 focus:outline-none focus:border-[#D9A74A]/60"
                />
              </div>
            )}

            {activeStep === "oratio" && (
              <div className="space-y-3">
                <p className="text-sm text-[#D9A74A]/95 leading-relaxed">
                  {currentGospel.oratioPrompt}
                </p>
                <textarea
                  value={fields.oratioPrayer}
                  onChange={(e) => setFields((f) => ({ ...f, oratioPrayer: e.target.value }))}
                  rows={5}
                  placeholder="主啊，我願意向你呈上今晚的祈禱…"
                  className="w-full rounded-lg border border-[#EBE5D8]/15 bg-[#0B0E14] px-4 py-3.5 text-sm text-[#EBE5D8] leading-relaxed placeholder:text-[#9E978B]/60 focus:outline-none focus:border-[#D9A74A]/60"
                />
              </div>
            )}

            {activeStep === "contemplatio" && (
              <div className="space-y-4">
                <p className="text-sm text-[#D9A74A]/95 leading-relaxed">
                  {currentGospel.contemplatioPrompt}
                </p>

                {/* Quiet Contemplation Timer */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#EBE5D8]/12 bg-[#0B0E14] px-4 py-3">
                  <div className="space-y-0.5">
                    <p className="text-xs text-[#9E978B]">靜默默觀計時</p>
                    <p className="text-lg font-sacred text-[#F3E6CA] tabular-nums">
                      {formatTimer(timerSeconds)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTimerRunning((r) => !r)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D9A74A]/40 bg-[#D9A74A]/10 text-xs text-[#F3E6CA] hover:bg-[#D9A74A]/20 transition-colors"
                    >
                      {timerRunning ? (
                        <>
                          <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>暫停</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>開始靜默兩分鐘</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTimerRunning(false);
                        setTimerSeconds(120);
                      }}
                      aria-label="重設計時器"
                      className="p-2 rounded-lg border border-[#EBE5D8]/12 text-[#9E978B] hover:text-[#EBE5D8] transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <textarea
                  value={fields.contemplatioRest}
                  onChange={(e) => setFields((f) => ({ ...f, contemplatioRest: e.target.value }))}
                  rows={4}
                  placeholder="（選填）記下靜默祈禱後心中留存的平安或一句短禱…"
                  className="w-full rounded-lg border border-[#EBE5D8]/15 bg-[#0B0E14] px-4 py-3.5 text-sm text-[#EBE5D8] leading-relaxed placeholder:text-[#9E978B]/60 focus:outline-none focus:border-[#D9A74A]/60"
                />
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#EBE5D8]/10">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => persistCurrentEntry()}
                  disabled={!hasAnyText}
                  className="px-4 py-2.5 rounded-lg bg-[#D9A74A] text-[#0B0E14] text-sm font-medium hover:bg-[#E5B964] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                >
                  儲存聖言反思至本機
                </button>

                <button
                  type="button"
                  onClick={handleAskCompanion}
                  disabled={!hasAnyText || isLoadingAi}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#D9A74A]/45 bg-[#D9A74A]/10 text-sm text-[#F3E6CA] hover:bg-[#D9A74A]/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4 text-[#D9A74A]" aria-hidden="true" />
                  <span>{isLoadingAi ? "靜心聆聽回應中…" : "邀請 AI 靈修陪伴回應"}</span>
                </button>
              </div>

              {savedNotice && (
                <span className="text-xs text-[#74A882] inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  已儲存至本機靈修日記
                </span>
              )}
            </div>

            {aiError && (
              <div className="rounded-lg border border-[#C96868]/40 bg-[#C96868]/10 px-4 py-3 text-xs text-[#F3D4D4]">
                {aiError}
              </div>
            )}

            {companion && <CompanionCard companion={companion} />}
          </div>
        </div>

        {/* Right 4 Columns: Today's Saint & Nocturnal Reading Context */}
        <aside className="lg:col-span-4 space-y-8">
          <div className="rounded-xl border border-[#EBE5D8]/12 bg-[#121620] overflow-hidden">
            <div className="aspect-[4/3] bg-[#171C28] overflow-hidden">
              {!marginImgFailed ? (
                <img
                  src="/src/assets/images/sacred_scripture_lectio_1797231888398.jpg"
                  alt="燭光下翻開的古舊聖經"
                  referrerPolicy="no-referrer"
                  onError={() => setMarginImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                  <BookOpen className="w-7 h-7 text-[#D9A74A] mb-2" aria-hidden="true" />
                  <p className="text-xs text-[#9E978B]">思高本聖言默想</p>
                </div>
              )}
            </div>

            <div className="p-6 space-y-4">
              <div className="space-y-1">
                <p className="text-xs text-[#D9A74A]">
                  今日聖人 · {saint.feastDate}
                </p>
                <h3 className="font-sacred text-2xl text-[#F3EBD8]">{saint.name}</h3>
                <p className="text-xs text-[#9E978B]">
                  {saint.latinOrEnglish} · {saint.title}
                </p>
              </div>

              <p className="text-sm text-[#EBE5D8]/85 leading-[1.8]">
                {saint.biography}
              </p>

              <div className="pt-3 border-t border-[#EBE5D8]/10 space-y-2">
                <p className="scripture-prose text-sm text-[#F3E6CA] italic">
                  {saint.quote}
                </p>
                <p className="text-xs text-[#9E978B]">
                  靈修效法：{saint.virtue}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#EBE5D8]/10 bg-[#121620]/70 p-6 space-y-3">
            <h4 className="font-sacred text-base text-[#F3EBD8]">教會禮儀節期小記</h4>
            <p className="text-xs text-[#9E978B] leading-relaxed">
              今日為 <span className="text-[#EBE5D8]">{liturgicalInfo.seasonName}</span>，
              {liturgicalInfo.seasonSubtitle}。
            </p>
            <p className="text-xs text-[#9E978B] leading-relaxed">
              所有聖言筆記與省察紀錄皆以純本機形式保存在您的瀏覽器內，不需註冊或登入即可安心書寫。
            </p>
          </div>
        </aside>
      </section>
    </div>
  );
};
