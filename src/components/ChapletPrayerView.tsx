import React, { useEffect, useMemo, useState } from "react";
import { Check, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import {
  CATHOLIC_PRAYERS,
  getRecommendedMysteryKey,
  ROSARY_MYSTERY_SETS,
} from "../data/prayers";
import type { LiturgicalDayInfo, MysteryKey, PrayerLog } from "../types";

interface ChapletPrayerViewProps {
  liturgicalInfo: LiturgicalDayInfo;
  onLogPrayer: (log: PrayerLog) => void;
}

interface PrayerStep {
  id: string;
  sectionLabel: string;
  prayerTitle: string;
  prayerText: string;
  meditation?: string;
  decadeIndex?: number; // 1..5
  beadIndex?: number; // 0 = large bead, 1..10 = small beads
  isIntroBead?: boolean;
}

function buildRosarySteps(mysteryKey: MysteryKey): PrayerStep[] {
  const set = ROSARY_MYSTERY_SETS[mysteryKey];
  const steps: PrayerStep[] = [
    {
      id: "cross-start",
      sectionLabel: "開始祈禱",
      prayerTitle: CATHOLIC_PRAYERS.signOfCross.title,
      prayerText: CATHOLIC_PRAYERS.signOfCross.text,
    },
    {
      id: "creed",
      sectionLabel: "苦像 · 宣認信仰",
      prayerTitle: CATHOLIC_PRAYERS.apostlesCreed.title,
      prayerText: CATHOLIC_PRAYERS.apostlesCreed.text,
    },
    {
      id: "intro-our-father",
      sectionLabel: "第一顆大珠 · 為教宗意向祈禱",
      prayerTitle: CATHOLIC_PRAYERS.ourFather.title,
      prayerText: CATHOLIC_PRAYERS.ourFather.text,
      isIntroBead: true,
    },
    {
      id: "intro-hail-1",
      sectionLabel: "信德小珠（1/3）· 求天主增進我們的信德",
      prayerTitle: CATHOLIC_PRAYERS.hailMary.title,
      prayerText: CATHOLIC_PRAYERS.hailMary.text,
      isIntroBead: true,
    },
    {
      id: "intro-hail-2",
      sectionLabel: "望德小珠（2/3）· 求天主堅固我們的望德",
      prayerTitle: CATHOLIC_PRAYERS.hailMary.title,
      prayerText: CATHOLIC_PRAYERS.hailMary.text,
      isIntroBead: true,
    },
    {
      id: "intro-hail-3",
      sectionLabel: "愛德小珠（3/3）· 求天主點燃我們的愛德",
      prayerTitle: CATHOLIC_PRAYERS.hailMary.title,
      prayerText: CATHOLIC_PRAYERS.hailMary.text,
      isIntroBead: true,
    },
    {
      id: "intro-glory",
      sectionLabel: "結束導言",
      prayerTitle: CATHOLIC_PRAYERS.gloryBe.title,
      prayerText: CATHOLIC_PRAYERS.gloryBe.text,
    },
  ];

  for (const mystery of set.mysteries) {
    steps.push({
      id: `d${mystery.index}-father`,
      sectionLabel: `${set.name}第 ${mystery.index} 端 · ${mystery.title}`,
      prayerTitle: `大珠 · ${CATHOLIC_PRAYERS.ourFather.title}`,
      prayerText: CATHOLIC_PRAYERS.ourFather.text,
      meditation: `${mystery.scriptureRef}（果實：${mystery.fruit}）— ${mystery.meditation}`,
      decadeIndex: mystery.index,
      beadIndex: 0,
    });

    for (let b = 1; b <= 10; b++) {
      steps.push({
        id: `d${mystery.index}-hail-${b}`,
        sectionLabel: `${set.name}第 ${mystery.index} 端 · ${mystery.title}`,
        prayerTitle: `聖母經（第 ${b} / 10 顆小珠）`,
        prayerText: CATHOLIC_PRAYERS.hailMary.text,
        meditation: mystery.meditation,
        decadeIndex: mystery.index,
        beadIndex: b,
      });
    }

    steps.push({
      id: `d${mystery.index}-glory`,
      sectionLabel: `第 ${mystery.index} 端結束禱詞`,
      prayerTitle: `${CATHOLIC_PRAYERS.gloryBe.title} 與 ${CATHOLIC_PRAYERS.fatimaPrayer.title}`,
      prayerText: `${CATHOLIC_PRAYERS.gloryBe.text}\n\n${CATHOLIC_PRAYERS.fatimaPrayer.text}`,
      decadeIndex: mystery.index,
    });
  }

  steps.push(
    {
      id: "hail-holy-queen",
      sectionLabel: "圓滿結束祈禱",
      prayerTitle: CATHOLIC_PRAYERS.hailHolyQueen.title,
      prayerText: CATHOLIC_PRAYERS.hailHolyQueen.text,
    },
    {
      id: "cross-end",
      sectionLabel: "結束聖號",
      prayerTitle: CATHOLIC_PRAYERS.signOfCross.title,
      prayerText: CATHOLIC_PRAYERS.signOfCross.text,
    }
  );

  return steps;
}

function buildDivineMercySteps(): PrayerStep[] {
  const steps: PrayerStep[] = [
    {
      id: "dm-cross",
      sectionLabel: "開始祈禱",
      prayerTitle: CATHOLIC_PRAYERS.signOfCross.title,
      prayerText: CATHOLIC_PRAYERS.signOfCross.text,
    },
    {
      id: "dm-opening",
      sectionLabel: "慈悲祈禱序幕",
      prayerTitle: CATHOLIC_PRAYERS.divineMercyOpening.title,
      prayerText: CATHOLIC_PRAYERS.divineMercyOpening.text,
    },
    {
      id: "dm-father",
      sectionLabel: "導言祈禱（1/3）",
      prayerTitle: CATHOLIC_PRAYERS.ourFather.title,
      prayerText: CATHOLIC_PRAYERS.ourFather.text,
    },
    {
      id: "dm-hail",
      sectionLabel: "導言祈禱（2/3）",
      prayerTitle: CATHOLIC_PRAYERS.hailMary.title,
      prayerText: CATHOLIC_PRAYERS.hailMary.text,
    },
    {
      id: "dm-creed",
      sectionLabel: "導言祈禱（3/3）",
      prayerTitle: CATHOLIC_PRAYERS.apostlesCreed.title,
      prayerText: CATHOLIC_PRAYERS.apostlesCreed.text,
    },
  ];

  for (let d = 1; d <= 5; d++) {
    steps.push({
      id: `dm-d${d}-large`,
      sectionLabel: `慈悲串經第 ${d} / 5 端`,
      prayerTitle: CATHOLIC_PRAYERS.divineMercyEternalFather.title,
      prayerText: CATHOLIC_PRAYERS.divineMercyEternalFather.text,
      decadeIndex: d,
      beadIndex: 0,
    });

    for (let b = 1; b <= 10; b++) {
      steps.push({
        id: `dm-d${d}-small-${b}`,
        sectionLabel: `慈悲串經第 ${d} / 5 端`,
        prayerTitle: `求垂憐禱詞（第 ${b} / 10 顆小珠）`,
        prayerText: CATHOLIC_PRAYERS.divineMercySorrowfulPassion.text,
        decadeIndex: d,
        beadIndex: b,
      });
    }
  }

  steps.push(
    {
      id: "dm-holy-god-1",
      sectionLabel: "結束三遍聖頌（1/3）",
      prayerTitle: CATHOLIC_PRAYERS.divineMercyHolyGod.title,
      prayerText: CATHOLIC_PRAYERS.divineMercyHolyGod.text,
    },
    {
      id: "dm-holy-god-2",
      sectionLabel: "結束三遍聖頌（2/3）",
      prayerTitle: CATHOLIC_PRAYERS.divineMercyHolyGod.title,
      prayerText: CATHOLIC_PRAYERS.divineMercyHolyGod.text,
    },
    {
      id: "dm-holy-god-3",
      sectionLabel: "結束三遍聖頌（3/3）",
      prayerTitle: CATHOLIC_PRAYERS.divineMercyHolyGod.title,
      prayerText: CATHOLIC_PRAYERS.divineMercyHolyGod.text,
    },
    {
      id: "dm-end-cross",
      sectionLabel: "結束聖號",
      prayerTitle: CATHOLIC_PRAYERS.signOfCross.title,
      prayerText: CATHOLIC_PRAYERS.signOfCross.text,
    }
  );

  return steps;
}

export const ChapletPrayerView: React.FC<ChapletPrayerViewProps> = ({
  liturgicalInfo,
  onLogPrayer,
}) => {
  const recommendedKey = useMemo(() => getRecommendedMysteryKey(), []);
  const [chapletMode, setChapletMode] = useState<"rosary" | "divine_mercy">("rosary");
  const [mysteryKey, setMysteryKey] = useState<MysteryKey>(recommendedKey);
  const [stepIndex, setStepIndex] = useState(0);
  const [intention, setIntention] = useState("");
  const [loggedSuccess, setLoggedSuccess] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const steps = useMemo(() => {
    return chapletMode === "rosary"
      ? buildRosarySteps(mysteryKey)
      : buildDivineMercySteps();
  }, [chapletMode, mysteryKey]);

  const safeIndex = Math.min(stepIndex, steps.length - 1);
  const currentStep = steps[safeIndex];
  const progressPct = Math.round(((safeIndex + 1) / steps.length) * 100);
  const isCompleted = safeIndex === steps.length - 1;

  function switchMode(mode: "rosary" | "divine_mercy") {
    setChapletMode(mode);
    setStepIndex(0);
    setLoggedSuccess(false);
  }

  function switchMystery(key: MysteryKey) {
    setMysteryKey(key);
    setStepIndex(0);
    setLoggedSuccess(false);
  }

  // Keyboard navigation for effortless nocturnal prayer
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) {
        return;
      }
      if (e.code === "Space" || e.key === "ArrowRight") {
        e.preventDefault();
        setStepIndex((i) => Math.min(steps.length - 1, i + 1));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setStepIndex((i) => Math.max(0, i - 1));
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [steps.length]);

  function handleRecordPrayer() {
    onLogPrayer({
      id: `prayer-${Date.now()}`,
      dateISO: liturgicalInfo.dateISO,
      createdAt: new Date().toISOString(),
      chapletType: chapletMode,
      mysteryName: chapletMode === "rosary" ? ROSARY_MYSTERY_SETS[mysteryKey].name : undefined,
      intention: intention.trim() || undefined,
    });
    setLoggedSuccess(true);
    window.setTimeout(() => setLoggedSuccess(false), 3000);
  }

  const activeDecade = currentStep.decadeIndex ?? 0;
  const activeBead = currentStep.beadIndex;

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 pb-16 space-y-8">
      {/* Top Intro & Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#EBE5D8]/10 pb-6">
        <div className="space-y-2">
          <p className="text-xs text-[#9E978B]">
            {liturgicalInfo.weekdayLabel} · 今日玫瑰經推薦：{ROSARY_MYSTERY_SETS[recommendedKey].name}
          </p>
          <h1 className="font-sacred text-3xl text-[#F5EFE2]">
            夜間串經引導祈禱
          </h1>
          <p className="text-sm text-[#9E978B]">
            可用滑鼠點擊「下一顆念珠」，或輕按空白鍵與方向鍵緩慢推進祈禱。
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#121620] border border-[#EBE5D8]/12 self-start">
          <button
            type="button"
            onClick={() => switchMode("rosary")}
            className={`px-4 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              chapletMode === "rosary"
                ? "bg-[#D9A74A] text-[#0B0E14]"
                : "text-[#9E978B] hover:text-[#EBE5D8]"
            }`}
          >
            玫瑰經 Rosary
          </button>
          <button
            type="button"
            onClick={() => switchMode("divine_mercy")}
            className={`px-4 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              chapletMode === "divine_mercy"
                ? "bg-[#D9A74A] text-[#0B0E14]"
                : "text-[#9E978B] hover:text-[#EBE5D8]"
            }`}
          >
            慈悲串經 Divine Mercy
          </button>
        </div>
      </div>

      {/* Rosary Mystery Selector */}
      {chapletMode === "rosary" && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {(Object.keys(ROSARY_MYSTERY_SETS) as MysteryKey[]).map((key) => {
            const set = ROSARY_MYSTERY_SETS[key];
            const isSelected = mysteryKey === key;
            const isTodayRec = key === recommendedKey;
            return (
              <button
                key={key}
                type="button"
                onClick={() => switchMystery(key)}
                className={`p-4 rounded-xl border text-left transition-colors ${
                  isSelected
                    ? "border-[#D9A74A]/70 bg-[#D9A74A]/10"
                    : "border-[#EBE5D8]/10 bg-[#121620] hover:border-[#EBE5D8]/25"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#9E978B]">
                  <span>{set.weekdaysLabel}</span>
                  {isTodayRec && <span className="text-[#D9A74A]">今日推薦</span>}
                </div>
                <p className="font-sacred text-lg text-[#F3EBD8] mt-1">{set.name}</p>
              </button>
            );
          })}
        </div>
      )}

      {/* Main Prayer Bead Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 rounded-xl border border-[#EBE5D8]/12 bg-[#121620] p-6 sm:p-8 space-y-7">
          {/* Progress Bar & Bead Counter */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs text-[#9E978B] tabular-nums">
              <span>{currentStep.sectionLabel}</span>
              <span>
                進度 {safeIndex + 1} / {steps.length}（{progressPct}%）
              </span>
            </div>
            <div className="h-1 w-full rounded-full bg-[#EBE5D8]/10 overflow-hidden">
              <div
                className="h-full bg-[#D9A74A] transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Interactive Bead Strand Visualization for Current Decade */}
          <div className="py-3 px-4 rounded-lg bg-[#0B0E14] border border-[#EBE5D8]/10">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="text-xs text-[#9E978B]">
                {activeDecade > 0
                  ? `第 ${activeDecade} 端念珠（1 大珠 + 10 小珠）`
                  : safeIndex < 7
                    ? "導言念珠"
                    : "結束禱詞"}
              </span>
              <div className="flex items-center gap-2 flex-wrap" aria-label="本端念珠位置">
                {/* Large Bead */}
                <span
                  className={`w-4 h-4 rounded-full border transition-all ${
                    activeBead === 0
                      ? "bg-[#D9A74A] border-[#F3E6CA] scale-110 shadow-[0_0_12px_rgba(217,167,74,0.55)]"
                      : activeBead !== undefined && activeBead > 0
                        ? "bg-[#D9A74A]/45 border-[#D9A74A]/60"
                        : "bg-transparent border-[#EBE5D8]/25"
                  }`}
                  title="大珠"
                />
                <span aria-hidden="true" className="w-2 h-[1px] bg-[#EBE5D8]/20" />
                {/* 10 Small Beads */}
                {Array.from({ length: 10 }, (_, idx) => {
                  const beadNum = idx + 1;
                  const isCurrent = activeBead === beadNum;
                  const isPassed = activeBead !== undefined && activeBead > beadNum;
                  return (
                    <span
                      key={beadNum}
                      className={`w-2.5 h-2.5 rounded-full border transition-all ${
                        isCurrent
                          ? "bg-[#D9A74A] border-[#F3E6CA] scale-125 shadow-[0_0_10px_rgba(217,167,74,0.65)]"
                          : isPassed
                            ? "bg-[#D9A74A]/50 border-[#D9A74A]/60"
                            : "bg-transparent border-[#EBE5D8]/25"
                      }`}
                      title={`第 ${beadNum} 顆小珠`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Mystery Meditation Callout (No thick left border — clean subtle top/bottom box) */}
          {currentStep.meditation && (
            <div className="rounded-lg border border-[#D9A74A]/25 bg-[#D9A74A]/6 px-5 py-4 space-y-1">
              <p className="text-xs text-[#D9A74A]">奧蹟默想</p>
              <p className="scripture-prose text-sm text-[#F3E6CA]">
                {currentStep.meditation}
              </p>
            </div>
          )}

          {/* Current Prayer Text */}
          <div className="space-y-4 py-2">
            <h2 className="font-sacred text-2xl text-[#F5EFE2]">
              {currentStep.prayerTitle}
            </h2>
            <p className="scripture-prose text-lg text-[#EBE5D8] whitespace-pre-line">
              {currentStep.prayerText}
            </p>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#EBE5D8]/10">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                disabled={safeIndex === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#EBE5D8]/15 text-sm text-[#EBE5D8] hover:border-[#EBE5D8]/35 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>上一顆</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStepIndex(0);
                  setLoggedSuccess(false);
                }}
                aria-label="重新開始這串祈禱"
                className="p-2.5 rounded-lg border border-[#EBE5D8]/15 text-[#9E978B] hover:text-[#EBE5D8] transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {!isCompleted ? (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.min(steps.length - 1, i + 1))}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#D9A74A] text-[#0B0E14] text-sm font-medium hover:bg-[#E5B964] transition-colors min-h-[46px]"
              >
                <span>下一顆念珠</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRecordPrayer}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#74A882] text-[#0B0E14] text-sm font-medium hover:bg-[#84B892] transition-colors min-h-[46px]"
              >
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>圓滿結束並記錄祈禱</span>
              </button>
            )}
          </div>

          {loggedSuccess && (
            <p className="text-xs text-[#74A882]">
              已將今晚的祈禱記錄保存於本機靈修紀錄中。願主垂聽你的意向。
            </p>
          )}
        </div>

        {/* Right 4 Columns: Rosary Visual, Intention & Quick Decade Jump */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="rounded-xl border border-[#EBE5D8]/12 bg-[#121620] overflow-hidden">
            <div className="aspect-[4/3] bg-[#171C28]">
              {!imgFailed ? (
                <img
                  src="/src/assets/images/wooden_rosary_beads_1797231888113.jpg"
                  alt="燭光下的橄欖木玫瑰念珠與十字苦像"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-6 text-xs text-[#9E978B]">
                  橄欖木玫瑰念珠
                </div>
              )}
            </div>
            <div className="p-5 space-y-3">
              <label htmlFor="prayer-intention" className="block text-xs text-[#9E978B]">
                今晚的祈禱意向（選填）
              </label>
              <input
                id="prayer-intention"
                type="text"
                value={intention}
                onChange={(e) => setIntention(e.target.value)}
                placeholder="例如：為家人的平安、為世界和平…"
                className="w-full rounded-lg border border-[#EBE5D8]/15 bg-[#0B0E14] px-3.5 py-2.5 text-sm text-[#EBE5D8] placeholder:text-[#9E978B]/60 focus:outline-none focus:border-[#D9A74A]/60"
              />
              {!isCompleted && (
                <button
                  type="button"
                  onClick={handleRecordPrayer}
                  className="w-full py-2 rounded-lg border border-[#EBE5D8]/15 text-xs text-[#EBE5D8]/85 hover:border-[#D9A74A]/50 transition-colors"
                >
                  提早記錄本次祈禱
                </button>
              )}
            </div>
          </div>

          {/* Quick Jump to Decade */}
          <div className="rounded-xl border border-[#EBE5D8]/10 bg-[#121620] p-5 space-y-3">
            <h3 className="font-sacred text-base text-[#F3EBD8]">
              {chapletMode === "rosary" ? `${ROSARY_MYSTERY_SETS[mysteryKey].name}一覽` : "慈悲串經五端"}
            </h3>
            <div className="space-y-1.5">
              {[1, 2, 3, 4, 5].map((d) => {
                const targetIdx = steps.findIndex((s) => s.decadeIndex === d && s.beadIndex === 0);
                const label =
                  chapletMode === "rosary"
                    ? `${d}. ${ROSARY_MYSTERY_SETS[mysteryKey].mysteries[d - 1].title}`
                    : `第 ${d} 端 · 永生之父`;
                const isCurrentDecade = activeDecade === d;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      if (targetIdx >= 0) setStepIndex(targetIdx);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors truncate ${
                      isCurrentDecade
                        ? "bg-[#D9A74A]/15 text-[#F3E6CA] border border-[#D9A74A]/40"
                        : "text-[#9E978B] hover:text-[#EBE5D8] hover:bg-[#EBE5D8]/5"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
