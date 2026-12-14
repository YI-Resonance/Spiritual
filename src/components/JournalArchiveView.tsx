import React, { useMemo, useState } from "react";
import { Download, Plus, Search, Sparkles, Trash2 } from "lucide-react";
import type {
  CompanionResponse,
  JournalEntry,
  JournalEntryType,
  LiturgicalDayInfo,
  PrayerLog,
} from "../types";
import { CompanionCard } from "./CompanionCard";

interface JournalArchiveViewProps {
  liturgicalInfo: LiturgicalDayInfo;
  entries: JournalEntry[];
  prayerLogs: PrayerLog[];
  onSaveEntry: (entry: JournalEntry) => void;
  onDeleteEntry: (id: string) => void;
  onOpenBackup: () => void;
}

const FILTER_TABS: { key: "all" | JournalEntryType; label: string }[] = [
  { key: "all", label: "全部紀錄" },
  { key: "lectio", label: "聖言誦讀" },
  { key: "examen", label: "意識省察" },
  { key: "free", label: "自由隨筆" },
];

export const JournalArchiveView: React.FC<JournalArchiveViewProps> = ({
  liturgicalInfo,
  entries,
  prayerLogs,
  onSaveEntry,
  onDeleteEntry,
  onOpenBackup,
}) => {
  const [filter, setFilter] = useState<"all" | JournalEntryType>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(entries[0]?.id ?? null);

  // Free reflection composer
  const [showComposer, setShowComposer] = useState(false);
  const [freeTitle, setFreeTitle] = useState("");
  const [freeContent, setFreeContent] = useState("");

  // AI request for selected past entry
  const [loadingEntryAi, setLoadingEntryAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((item) => {
      if (filter !== "all" && item.type !== filter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q) ||
        (item.scriptureReference?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [entries, filter, searchQuery]);

  const activeEntry =
    filteredEntries.find((e) => e.id === selectedId) ?? filteredEntries[0] ?? null;

  function handleSaveFreeNote(e: React.FormEvent) {
    e.preventDefault();
    if (!freeContent.trim()) return;
    const now = new Date().toISOString();
    const newEntry: JournalEntry = {
      id: `free-${Date.now()}`,
      dateISO: liturgicalInfo.dateISO,
      createdAt: now,
      updatedAt: now,
      type: "free",
      title: freeTitle.trim() || `${liturgicalInfo.formattedDate} · 夜間靈修隨筆`,
      liturgicalSeason: liturgicalInfo.seasonName,
      content: freeContent.trim(),
    };
    onSaveEntry(newEntry);
    setSelectedId(newEntry.id);
    setFreeTitle("");
    setFreeContent("");
    setShowComposer(false);
  }

  async function handleRequestAiForEntry(entry: JournalEntry) {
    setAiError(null);
    setLoadingEntryAi(true);
    try {
      const res = await fetch("/api/companion/reflect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: entry.type,
          title: entry.title,
          scripture: entry.scriptureReference,
          reflectionText: entry.content,
          liturgicalSeason: entry.liturgicalSeason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "無法取得靈修回應，請稍後再試。");
      }
      const nextCompanion: CompanionResponse = {
        ...data,
        generatedAt: new Date().toISOString(),
      };
      onSaveEntry({
        ...entry,
        updatedAt: new Date().toISOString(),
        companion: nextCompanion,
      });
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "連線失敗，請稍後再試。");
    } finally {
      setLoadingEntryAi(false);
    }
  }

  function getTypeLabel(type: JournalEntryType): string {
    if (type === "lectio") return "聖言誦讀";
    if (type === "examen") return "意識省察";
    return "自由隨筆";
  }

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 pb-16 space-y-8">
      {/* Header & Summary Strip */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#EBE5D8]/10 pb-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#9E978B] tabular-nums">
            <span>靈修反思 {entries.length} 篇</span>
            <span aria-hidden="true">·</span>
            <span>串經祈禱 {prayerLogs.length} 次</span>
            <span aria-hidden="true">·</span>
            <span>純本機隱私保存</span>
          </div>
          <h1 className="font-sacred text-3xl text-[#F5EFE2]">靈修日記與祈禱足跡</h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowComposer((s) => !s)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#D9A74A] text-[#0B0E14] text-sm font-medium hover:bg-[#E5B964] transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>寫下自由隨筆</span>
          </button>

          <button
            type="button"
            onClick={onOpenBackup}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#EBE5D8]/15 text-sm text-[#EBE5D8] hover:border-[#D9A74A]/50 transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-[#D9A74A]" aria-hidden="true" />
            <span>匯出與備份</span>
          </button>
        </div>
      </div>

      {/* Free-Form Composer Drawer */}
      {showComposer && (
        <form
          onSubmit={handleSaveFreeNote}
          className="rounded-xl border border-[#D9A74A]/30 bg-[#121620] p-6 space-y-4"
        >
          <h2 className="font-sacred text-lg text-[#F3E6CA]">新增夜間自由靈修隨筆</h2>
          <input
            type="text"
            value={freeTitle}
            onChange={(e) => setFreeTitle(e.target.value)}
            placeholder="標題（選填，例如：寫給主耶穌的一封信）"
            className="w-full rounded-lg border border-[#EBE5D8]/15 bg-[#0B0E14] px-4 py-2.5 text-sm text-[#EBE5D8] placeholder:text-[#9E978B]/60 focus:outline-none focus:border-[#D9A74A]/60"
          />
          <textarea
            value={freeContent}
            onChange={(e) => setFreeContent(e.target.value)}
            rows={5}
            placeholder="寫下你今晚想向天主訴說的話、祈禱筆記或靈修體會…"
            className="w-full rounded-lg border border-[#EBE5D8]/15 bg-[#0B0E14] px-4 py-3 text-sm text-[#EBE5D8] leading-relaxed placeholder:text-[#9E978B]/60 focus:outline-none focus:border-[#D9A74A]/60"
          />
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={!freeContent.trim()}
              className="px-4 py-2 rounded-lg bg-[#D9A74A] text-[#0B0E14] text-sm font-medium hover:bg-[#E5B964] disabled:opacity-40 transition-colors"
            >
              儲存隨筆
            </button>
            <button
              type="button"
              onClick={() => setShowComposer(false)}
              className="px-4 py-2 rounded-lg border border-[#EBE5D8]/15 text-sm text-[#9E978B] hover:text-[#EBE5D8] transition-colors"
            >
              取消
            </button>
          </div>
        </form>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#121620] border border-[#EBE5D8]/12 self-start overflow-x-auto max-w-full">
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? "bg-[#D9A74A] text-[#0B0E14]"
                    : "text-[#9E978B] hover:text-[#EBE5D8]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="w-4 h-4 text-[#9E978B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜尋反思內容或聖經章節…"
            className="w-full rounded-lg border border-[#EBE5D8]/15 bg-[#121620] pl-10 pr-4 py-2 text-sm text-[#EBE5D8] placeholder:text-[#9E978B]/60 focus:outline-none focus:border-[#D9A74A]/60"
          />
        </div>
      </div>

      {/* Main Archive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left List */}
        <div className="lg:col-span-5 space-y-3">
          {filteredEntries.length === 0 ? (
            <div className="rounded-xl border border-[#EBE5D8]/10 bg-[#121620] p-8 text-center space-y-2">
              <p className="font-sacred text-lg text-[#F3EBD8]">尚未有符合的靈修紀錄</p>
              <p className="text-xs text-[#9E978B]">
                您可以從「今日聖言」開始一段聖言誦讀，或在「意識省察」記下今晚的感恩。
              </p>
            </div>
          ) : (
            filteredEntries.map((entry) => {
              const isSelected = activeEntry?.id === entry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(entry.id);
                    setAiError(null);
                  }}
                  className={`w-full text-left rounded-xl border p-4 space-y-2 transition-colors ${
                    isSelected
                      ? "border-[#D9A74A]/65 bg-[#171C28]"
                      : "border-[#EBE5D8]/10 bg-[#121620] hover:border-[#EBE5D8]/25"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#9E978B] tabular-nums">
                    <span>
                      {getTypeLabel(entry.type)} · {entry.dateISO}
                    </span>
                    {entry.companion && <span className="text-[#D9A74A]">已附靈修回應</span>}
                  </div>
                  <h3 className="font-sacred text-base text-[#F3EBD8] line-clamp-1">
                    {entry.title}
                  </h3>
                  <p className="text-xs text-[#9E978B] line-clamp-2 leading-relaxed">
                    {entry.content}
                  </p>
                </button>
              );
            })
          )}

          {/* Chaplet Prayer Log List */}
          {prayerLogs.length > 0 && (
            <div className="pt-6 space-y-3">
              <h3 className="text-xs text-[#9E978B] tracking-wide">最近串經祈禱紀錄</h3>
              <div className="rounded-xl border border-[#EBE5D8]/10 bg-[#121620] divide-y divide-[#EBE5D8]/8">
                {prayerLogs.slice(0, 6).map((log) => (
                  <div key={log.id} className="px-4 py-3 text-xs space-y-1">
                    <div className="flex items-center justify-between text-[#EBE5D8]">
                      <span>
                        {log.chapletType === "rosary"
                          ? `玫瑰經（${log.mysteryName ?? ""}）`
                          : "慈悲串經"}
                      </span>
                      <span className="text-[#9E978B] tabular-nums">{log.dateISO}</span>
                    </div>
                    {log.intention && (
                      <p className="text-[#9E978B]">意向：{log.intention}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Detail Reader */}
        <div className="lg:col-span-7">
          {activeEntry ? (
            <article className="rounded-xl border border-[#EBE5D8]/12 bg-[#121620] p-6 sm:p-8 space-y-6">
              <div className="flex items-start justify-between gap-4 border-b border-[#EBE5D8]/10 pb-5">
                <div className="space-y-1.5">
                  <p className="text-xs text-[#9E978B] tabular-nums">
                    {getTypeLabel(activeEntry.type)} · {activeEntry.dateISO} ·{" "}
                    {activeEntry.liturgicalSeason}
                  </p>
                  <h2 className="font-sacred text-2xl text-[#F5EFE2]">
                    {activeEntry.title}
                  </h2>
                  {activeEntry.scriptureReference && (
                    <p className="text-xs text-[#D9A74A]">{activeEntry.scriptureReference}</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteEntry(activeEntry.id)}
                  aria-label="刪除此篇日記"
                  className="p-2 rounded-lg text-[#9E978B] hover:text-[#C96868] hover:bg-[#C96868]/10 transition-colors shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="scripture-prose text-[15px] text-[#EBE5D8]/95 whitespace-pre-wrap leading-[1.9]">
                {activeEntry.content}
              </div>

              {!activeEntry.companion && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => handleRequestAiForEntry(activeEntry)}
                    disabled={loadingEntryAi}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#D9A74A]/45 bg-[#D9A74A]/10 text-sm text-[#F3E6CA] hover:bg-[#D9A74A]/20 disabled:opacity-40 transition-colors"
                  >
                    <Sparkles className="w-4 h-4 text-[#D9A74A]" aria-hidden="true" />
                    <span>
                      {loadingEntryAi ? "靜心聆聽回應中…" : "為這篇紀錄邀請 AI 靈修陪伴回應"}
                    </span>
                  </button>
                </div>
              )}

              {aiError && (
                <div className="rounded-lg border border-[#C96868]/40 bg-[#C96868]/10 px-4 py-3 text-xs text-[#F3D4D4]">
                  {aiError}
                </div>
              )}

              {activeEntry.companion && <CompanionCard companion={activeEntry.companion} />}
            </article>
          ) : (
            <div className="rounded-xl border border-[#EBE5D8]/10 bg-[#121620]/60 p-12 text-center space-y-2">
              <p className="font-sacred text-xl text-[#F3EBD8]">安靜的記憶書頁</p>
              <p className="text-sm text-[#9E978B]">
                選擇左側的靈修紀錄以重新閱讀，或寫下一段新的自由隨筆。
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
