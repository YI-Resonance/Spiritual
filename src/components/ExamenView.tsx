import React, { useState } from "react";
import { Check, Sparkles } from "lucide-react";
import type {
  CompanionResponse,
  ExamenFields,
  JournalEntry,
  LiturgicalDayInfo,
} from "../types";
import { CompanionCard } from "./CompanionCard";

interface ExamenViewProps {
  liturgicalInfo: LiturgicalDayInfo;
  onSaveExamen: (entry: JournalEntry) => void;
}

const CONSOLATION_TONES: ExamenFields["consolationTone"][] = [
  "神慰平安",
  "微光盼望",
  "疲憊交託",
  "神枯渴慕",
];

export const ExamenView: React.FC<ExamenViewProps> = ({
  liturgicalInfo,
  onSaveExamen,
}) => {
  const [fields, setFields] = useState<ExamenFields>({
    gratitude: "",
    reviewAndConsolation: "",
    contrition: "",
    resolution: "",
    consolationTone: "神慰平安",
  });

  const [savedEntryId, setSavedEntryId] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [companion, setCompanion] = useState<CompanionResponse | undefined>(undefined);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  function buildCombinedContent(): string {
    const parts: string[] = [`心靈狀態：${fields.consolationTone}`];
    if (fields.gratitude.trim()) parts.push(`【感恩今日恩典】\n${fields.gratitude.trim()}`);
    if (fields.reviewAndConsolation.trim()) {
      parts.push(`【回顧與神慰神枯】\n${fields.reviewAndConsolation.trim()}`);
    }
    if (fields.contrition.trim()) parts.push(`【懺悔與求恕】\n${fields.contrition.trim()}`);
    if (fields.resolution.trim()) parts.push(`【展望明日與託付】\n${fields.resolution.trim()}`);
    return parts.join("\n\n");
  }

  const hasContent =
    Boolean(fields.gratitude.trim()) ||
    Boolean(fields.reviewAndConsolation.trim()) ||
    Boolean(fields.contrition.trim()) ||
    Boolean(fields.resolution.trim());

  function persistExamen(nextCompanion?: CompanionResponse) {
    if (!hasContent) return;
    const now = new Date().toISOString();
    const id = savedEntryId ?? `examen-${Date.now()}`;
    const entry: JournalEntry = {
      id,
      dateISO: liturgicalInfo.dateISO,
      createdAt: now,
      updatedAt: now,
      type: "examen",
      title: `${liturgicalInfo.formattedDate} · 睡前意識省察`,
      liturgicalSeason: liturgicalInfo.seasonName,
      content: buildCombinedContent(),
      examenFields: { ...fields },
      companion: nextCompanion ?? companion,
    };

    onSaveExamen(entry);
    setSavedEntryId(id);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2600);
  }

  async function handleAskCompanion() {
    if (!hasContent) {
      setAiError("請先寫下至少一項省察或感恩內容，再邀請靈修陪伴回應。");
      return;
    }

    setAiError(null);
    setIsLoadingAi(true);
    try {
      const res = await fetch("/api/companion/reflect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "examen",
          title: `${liturgicalInfo.formattedDate} 睡前意識省察`,
          reflectionText: buildCombinedContent(),
          liturgicalSeason: liturgicalInfo.seasonName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "無法取得回應，請稍後再試。");
      }

      const nextCompanion: CompanionResponse = {
        ...data,
        generatedAt: new Date().toISOString(),
      };
      setCompanion(nextCompanion);
      persistExamen(nextCompanion);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "連線失敗，請稍後再試。");
    } finally {
      setIsLoadingAi(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-10 pb-16 space-y-10">
      <div className="space-y-2 border-b border-[#EBE5D8]/10 pb-6">
        <p className="text-xs text-[#9E978B]">
          依納爵靈修傳統 · {liturgicalInfo.formattedDate} · {liturgicalInfo.seasonName}
        </p>
        <h1 className="font-sacred text-3xl text-[#F5EFE2]">
          每日意識省察 Examen 與感恩日記
        </h1>
        <p className="text-sm text-[#9E978B] leading-relaxed max-w-2xl">
          意識省察不是嚴厲的自我審判，而是在聖神的溫柔光照下，回頭看見天主今天如何悄悄走過你的生活。
        </p>
      </div>

      {/* Step 1: Prayer for Light (Contemplative Pause) */}
      <section className="rounded-xl border border-[#EBE5D8]/12 bg-[#121620] p-6 sm:p-7 space-y-3">
        <div className="flex items-center justify-between text-xs text-[#D9A74A]">
          <span>01. 祈求天主光照</span>
          <span className="text-[#9E978B]">進入天主臨在</span>
        </div>
        <p className="scripture-prose text-base text-[#F3E6CA]">
          「主啊，我在你慈愛的注視下安靜下來。求你遣發聖神的光照亮我的記憶與心靈，讓我用你的眼光回看這一天。」
        </p>
        <div className="pt-2 flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#9E978B] mr-1">今晚內心的整體感受：</span>
          {CONSOLATION_TONES.map((tone) => {
            const active = fields.consolationTone === tone;
            return (
              <button
                key={tone}
                type="button"
                onClick={() => setFields((f) => ({ ...f, consolationTone: tone }))}
                className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                  active
                    ? "border-[#D9A74A] bg-[#D9A74A]/15 text-[#F3E6CA]"
                    : "border-[#EBE5D8]/12 bg-[#0B0E14] text-[#9E978B] hover:text-[#EBE5D8]"
                }`}
              >
                {tone}
              </button>
            );
          })}
        </div>
      </section>

      {/* Steps 2 - 5 Form */}
      <div className="space-y-6">
        <section className="rounded-xl border border-[#EBE5D8]/12 bg-[#121620] p-6 sm:p-7 space-y-3">
          <label htmlFor="examen-gratitude" className="block space-y-1">
            <span className="text-xs text-[#D9A74A]">02. 感恩今日恩典</span>
            <span className="block font-sacred text-lg text-[#F3EBD8]">
              今天有哪三個微小或具體的片刻，你想對天主說聲「謝謝」？
            </span>
          </label>
          <textarea
            id="examen-gratitude"
            value={fields.gratitude}
            onChange={(e) => setFields((f) => ({ ...f, gratitude: e.target.value }))}
            rows={4}
            placeholder="例如：早晨的一杯熱茶、同事一句善意的問候、在忙碌中仍能平靜完成工作…"
            className="w-full rounded-lg border border-[#EBE5D8]/15 bg-[#0B0E14] px-4 py-3 text-sm text-[#EBE5D8] leading-relaxed placeholder:text-[#9E978B]/60 focus:outline-none focus:border-[#D9A74A]/60"
          />
        </section>

        <section className="rounded-xl border border-[#EBE5D8]/12 bg-[#121620] p-6 sm:p-7 space-y-3">
          <label htmlFor="examen-review" className="block space-y-1">
            <span className="text-xs text-[#D9A74A]">03. 回顧思言行為與分辨神慰神枯</span>
            <span className="block font-sacred text-lg text-[#F3EBD8]">
              回想今天與人的相處與內心波動，何時感到生命有平安喜樂（神慰），何時感到煩躁或遠離天主（神枯）？
            </span>
          </label>
          <textarea
            id="examen-review"
            value={fields.reviewAndConsolation}
            onChange={(e) => setFields((f) => ({ ...f, reviewAndConsolation: e.target.value }))}
            rows={4}
            placeholder="誠實記錄今天的情緒起伏，不需要美化或批判自己…"
            className="w-full rounded-lg border border-[#EBE5D8]/15 bg-[#0B0E14] px-4 py-3 text-sm text-[#EBE5D8] leading-relaxed placeholder:text-[#9E978B]/60 focus:outline-none focus:border-[#D9A74A]/60"
          />
        </section>

        <section className="rounded-xl border border-[#EBE5D8]/12 bg-[#121620] p-6 sm:p-7 space-y-3">
          <label htmlFor="examen-contrition" className="block space-y-1">
            <span className="text-xs text-[#D9A74A]">04. 懺悔與求恕</span>
            <span className="block font-sacred text-lg text-[#F3EBD8]">
              有哪些言語、冷漠或失落耐心的時刻，願意交在慈悲的耶穌聖心前求祂寬恕與醫治？
            </span>
          </label>
          <textarea
            id="examen-contrition"
            value={fields.contrition}
            onChange={(e) => setFields((f) => ({ ...f, contrition: e.target.value }))}
            rows={3}
            placeholder="主耶穌，為我今天的軟弱與不夠愛人的地方，求你垂憐並醫治我…"
            className="w-full rounded-lg border border-[#EBE5D8]/15 bg-[#0B0E14] px-4 py-3 text-sm text-[#EBE5D8] leading-relaxed placeholder:text-[#9E978B]/60 focus:outline-none focus:border-[#D9A74A]/60"
          />
        </section>

        <section className="rounded-xl border border-[#EBE5D8]/12 bg-[#121620] p-6 sm:p-7 space-y-3">
          <label htmlFor="examen-resolution" className="block space-y-1">
            <span className="text-xs text-[#D9A74A]">05. 展望明日與交託</span>
            <span className="block font-sacred text-lg text-[#F3EBD8]">
              明天醒來後，你想懷著怎樣的心志面對新的一天？最想向主求什麼恩寵？
            </span>
          </label>
          <textarea
            id="examen-resolution"
            value={fields.resolution}
            onChange={(e) => setFields((f) => ({ ...f, resolution: e.target.value }))}
            rows={3}
            placeholder="例如：明天在對家人說話前先停頓三秒、在忙碌時保持信靠…"
            className="w-full rounded-lg border border-[#EBE5D8]/15 bg-[#0B0E14] px-4 py-3 text-sm text-[#EBE5D8] leading-relaxed placeholder:text-[#9E978B]/60 focus:outline-none focus:border-[#D9A74A]/60"
          />
        </section>
      </div>

      {/* Save & AI Companion */}
      <div className="rounded-xl border border-[#EBE5D8]/12 bg-[#121620] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => persistExamen()}
              disabled={!hasContent}
              className="px-5 py-2.5 rounded-lg bg-[#D9A74A] text-[#0B0E14] text-sm font-medium hover:bg-[#E5B964] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              儲存今晚意識省察
            </button>

            <button
              type="button"
              onClick={handleAskCompanion}
              disabled={!hasContent || isLoadingAi}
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
  );
};
