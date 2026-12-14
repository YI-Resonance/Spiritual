import React from "react";
import type { CompanionResponse } from "../types";

interface CompanionCardProps {
  companion: CompanionResponse;
}

export const CompanionCard: React.FC<CompanionCardProps> = ({ companion }) => {
  return (
    <div className="mt-6 border border-[#D9A74A]/25 bg-[#121620]/90 rounded-xl p-6 space-y-5">
      <div className="flex items-center justify-between gap-4 border-b border-[#EBE5D8]/10 pb-3">
        <span className="text-xs tracking-widest text-[#D9A74A]">
          靈修陪伴回應 · 思高本聖言光照
        </span>
        <span className="text-xs text-[#9E978B] tabular-nums">
          {new Date(companion.generatedAt).toLocaleTimeString("zh-Hant", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>

      <p className="scripture-prose text-[15px] text-[#EBE5D8]/95 leading-[1.85]">
        {companion.encouragement}
      </p>

      <div className="py-4 border-y border-[#EBE5D8]/10 space-y-2">
        <p className="scripture-prose text-base text-[#F3E6CA]">
          「{companion.scriptureVerse}」
        </p>
        <p className="text-xs text-[#D9A74A]/90 tracking-wide">
          —— {companion.scriptureReference}（思高本）
        </p>
      </div>

      <div className="space-y-1.5">
        <p className="text-xs text-[#9E978B]">夜間簡短祈禱</p>
        <p className="scripture-prose text-sm text-[#EBE5D8]/90 italic">
          {companion.shortPrayer}
        </p>
      </div>

      <p className="text-[11px] text-[#9E978B]/80 pt-1">
        此回應僅供個人祈禱默想輔助，無法取代司鐸的修和聖事或真實牧靈指導。
      </p>
    </div>
  );
};
