import type { CompanionChatMessage, JournalEntry, PrayerLog } from "../types";

const JOURNAL_STORAGE_KEY = "vespera_catholic_journal_v1";
const PRAYER_LOG_STORAGE_KEY = "vespera_prayer_logs_v1";
const CHAT_STORAGE_KEY = "vespera_companion_chat_v1";

export function loadJournalEntries(): JournalEntry[] {
  try {
    const raw = localStorage.getItem(JOURNAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveJournalEntries(entries: JournalEntry[]): void {
  localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(entries));
}

export function loadPrayerLogs(): PrayerLog[] {
  try {
    const raw = localStorage.getItem(PRAYER_LOG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePrayerLogs(logs: PrayerLog[]): void {
  localStorage.setItem(PRAYER_LOG_STORAGE_KEY, JSON.stringify(logs));
}

export function loadCompanionChat(): CompanionChatMessage[] {
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCompanionChat(messages: CompanionChatMessage[]): void {
  localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
}

export function clearAllLocalDevotionData(): void {
  localStorage.removeItem(JOURNAL_STORAGE_KEY);
  localStorage.removeItem(PRAYER_LOG_STORAGE_KEY);
  localStorage.removeItem(CHAT_STORAGE_KEY);
}

export function exportAsJsonString(entries: JournalEntry[], logs: PrayerLog[]): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      source: "Vespera 晚禱靜室",
      journalEntries: entries,
      prayerLogs: logs,
    },
    null,
    2
  );
}

export function exportAsPlainText(entries: JournalEntry[], logs: PrayerLog[]): string {
  const lines: string[] = [
    "========================================",
    "Vespera 晚禱靜室 — 個人靈修與省察備份",
    `匯出時間：${new Date().toLocaleString("zh-Hant")}`,
    "========================================",
    "",
  ];

  if (entries.length === 0) {
    lines.push("（尚無靈修與省察紀錄）");
  } else {
    for (const entry of entries) {
      const typeLabel =
        entry.type === "lectio"
          ? "聖言誦讀"
          : entry.type === "examen"
            ? "每日意識省察"
            : "靈修隨筆";
      lines.push(`【${typeLabel}】${entry.title}`);
      lines.push(`日期：${entry.dateISO} · 禮儀節期：${entry.liturgicalSeason}`);
      if (entry.scriptureReference) {
        lines.push(`經文出處：${entry.scriptureReference}`);
      }
      lines.push("");

      if (entry.type === "lectio" && entry.lectioFields) {
        if (entry.lectioFields.lectioWord) lines.push(`1. 誦讀（觸動字句）：\n${entry.lectioFields.lectioWord}\n`);
        if (entry.lectioFields.meditatioNote) lines.push(`2. 默想（內心省思）：\n${entry.lectioFields.meditatioNote}\n`);
        if (entry.lectioFields.oratioPrayer) lines.push(`3. 祈禱（向主回應）：\n${entry.lectioFields.oratioPrayer}\n`);
        if (entry.lectioFields.contemplatioRest) lines.push(`4. 默觀（靜默安息）：\n${entry.lectioFields.contemplatioRest}\n`);
      } else if (entry.type === "examen" && entry.examenFields) {
        lines.push(`心靈狀態：${entry.examenFields.consolationTone}`);
        if (entry.examenFields.gratitude) lines.push(`感恩今日恩典：\n${entry.examenFields.gratitude}\n`);
        if (entry.examenFields.reviewAndConsolation) lines.push(`回顧與神慰神枯：\n${entry.examenFields.reviewAndConsolation}\n`);
        if (entry.examenFields.contrition) lines.push(`懺悔與求恕：\n${entry.examenFields.contrition}\n`);
        if (entry.examenFields.resolution) lines.push(`明日立志與託付：\n${entry.examenFields.resolution}\n`);
      } else {
        lines.push(entry.content);
        lines.push("");
      }

      if (entry.companion) {
        lines.push("— AI 靈修陪伴回應 —");
        lines.push(entry.companion.encouragement);
        lines.push(`「${entry.companion.scriptureVerse}」（${entry.companion.scriptureReference}）`);
        lines.push(`祈禱：${entry.companion.shortPrayer}`);
        lines.push("");
      }

      lines.push("----------------------------------------");
      lines.push("");
    }
  }

  if (logs.length > 0) {
    lines.push("【串經祈禱紀錄】");
    for (const log of logs) {
      const chapletName = log.chapletType === "rosary" ? `玫瑰經（${log.mysteryName ?? ""}）` : "慈悲串經";
      lines.push(`- ${log.dateISO} · ${chapletName}${log.intention ? ` · 意向：${log.intention}` : ""}`);
    }
  }

  return lines.join("\n");
}
