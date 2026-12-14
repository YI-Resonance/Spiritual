import React from "react";
import { MessageCircleHeart } from "lucide-react";

export type AppSection = "today" | "chaplet" | "examen" | "journal";

interface HeaderProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  onOpenCompanion: () => void;
}

const NAV_ITEMS: { key: AppSection; label: string }[] = [
  { key: "today", label: "今日聖言" },
  { key: "chaplet", label: "串經祈禱" },
  { key: "examen", label: "意識省察" },
  { key: "journal", label: "靈修日記" },
];

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  onNavigate,
  onOpenCompanion,
}) => {
  return (
    <header className="border-b border-[#EBE5D8]/10 bg-[#0B0E14]/95">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onNavigate("today")}
          className="font-sacred text-lg sm:text-xl font-medium tracking-wide text-[#F3EBD8] hover:text-[#D9A74A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9A74A]"
        >
          Vespera 晚禱靜室
        </button>

        <nav className="hidden md:flex items-center gap-7" aria-label="主要靈修導覽">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                className={`relative py-2 text-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9A74A] ${
                  isActive
                    ? "text-[#F3E6CA] font-medium"
                    : "text-[#9E978B] hover:text-[#EBE5D8]"
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1px] h-[1.5px] bg-[#D9A74A]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenCompanion}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#D9A74A]/40 bg-[#D9A74A]/10 text-xs sm:text-sm font-medium text-[#F3E6CA] hover:bg-[#D9A74A]/20 hover:border-[#D9A74A]/70 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A74A]"
          >
            <MessageCircleHeart className="w-4 h-4 text-[#D9A74A]" aria-hidden="true" />
            <span>靈修伴侶</span>
          </button>
        </div>
      </div>

      {/* Mobile single-line navigation strip */}
      <nav
        className="md:hidden border-t border-[#EBE5D8]/8 px-4 flex items-center justify-between gap-2 overflow-x-auto"
        aria-label="行動版導覽"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onNavigate(item.key)}
              className={`py-2.5 px-2 text-xs whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                isActive
                  ? "border-[#D9A74A] text-[#F3E6CA] font-medium"
                  : "border-transparent text-[#9E978B] hover:text-[#EBE5D8]"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
