import { useMemo, useState } from "react";
import { BackupModal } from "./components/BackupModal";
import { ChapletPrayerView } from "./components/ChapletPrayerView";
import { CompanionDrawer } from "./components/CompanionDrawer";
import { ExamenView } from "./components/ExamenView";
import { Header, type AppSection } from "./components/Header";
import { JournalArchiveView } from "./components/JournalArchiveView";
import { TodaySanctuaryView } from "./components/TodaySanctuaryView";
import { getDailyGospel, getLiturgicalDayInfo, getSaintForDate } from "./data/liturgy";
import type { CompanionChatMessage, JournalEntry, PrayerLog } from "./types";
import {
  clearAllLocalDevotionData,
  exportAsJsonString,
  exportAsPlainText,
  loadCompanionChat,
  loadJournalEntries,
  loadPrayerLogs,
  saveCompanionChat,
  saveJournalEntries,
  savePrayerLogs,
} from "./utils/storage";

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>("today");
  const [isCompanionOpen, setIsCompanionOpen] = useState(false);
  const [isBackupOpen, setIsBackupOpen] = useState(false);

  const [entries, setEntries] = useState<JournalEntry[]>(() => loadJournalEntries());
  const [prayerLogs, setPrayerLogs] = useState<PrayerLog[]>(() => loadPrayerLogs());
  const [chatMessages, setChatMessages] = useState<CompanionChatMessage[]>(() =>
    loadCompanionChat()
  );

  const today = useMemo(() => new Date(), []);
  const liturgicalInfo = useMemo(() => getLiturgicalDayInfo(today), [today]);
  const todaySaint = useMemo(() => getSaintForDate(today), [today]);
  const dailyGospel = useMemo(
    () => getDailyGospel(today, liturgicalInfo),
    [today, liturgicalInfo]
  );

  function handleSaveEntry(entry: JournalEntry) {
    setEntries((prev) => {
      const exists = prev.some((item) => item.id === entry.id);
      const next = exists
        ? prev.map((item) => (item.id === entry.id ? entry : item))
        : [entry, ...prev];
      saveJournalEntries(next);
      return next;
    });
  }

  function handleDeleteEntry(id: string) {
    setEntries((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveJournalEntries(next);
      return next;
    });
  }

  function handleLogPrayer(log: PrayerLog) {
    setPrayerLogs((prev) => {
      const next = [log, ...prev];
      savePrayerLogs(next);
      return next;
    });
  }

  function handleAddChatMessages(
    userMsg: CompanionChatMessage,
    assistantMsg: CompanionChatMessage
  ) {
    setChatMessages((prev) => {
      const next = [...prev, userMsg, assistantMsg];
      saveCompanionChat(next);
      return next;
    });
  }

  function handleClearChat() {
    setChatMessages([]);
    saveCompanionChat([]);
  }

  function handleExportJson() {
    const content = exportAsJsonString(entries, prayerLogs);
    triggerDownload(
      `vespera-backup-${liturgicalInfo.dateISO}.json`,
      content,
      "application/json;charset=utf-8"
    );
  }

  function handleExportText() {
    const content = exportAsPlainText(entries, prayerLogs);
    triggerDownload(
      `vespera-journal-${liturgicalInfo.dateISO}.txt`,
      content,
      "text/plain;charset=utf-8"
    );
  }

  function handleClearAll() {
    clearAllLocalDevotionData();
    setEntries([]);
    setPrayerLogs([]);
    setChatMessages([]);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0E14] text-[#EBE5D8]">
      <Header
        activeSection={activeSection}
        onNavigate={(section) => {
          setActiveSection(section);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onOpenCompanion={() => setIsCompanionOpen(true)}
      />

      <main className="flex-1">
        {activeSection === "today" && (
          <TodaySanctuaryView
            liturgicalInfo={liturgicalInfo}
            saint={todaySaint}
            defaultGospel={dailyGospel}
            onSaveLectioEntry={handleSaveEntry}
            onQuickGoExamen={() => {
              setActiveSection("examen");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}

        {activeSection === "chaplet" && (
          <ChapletPrayerView
            liturgicalInfo={liturgicalInfo}
            onLogPrayer={handleLogPrayer}
          />
        )}

        {activeSection === "examen" && (
          <ExamenView
            liturgicalInfo={liturgicalInfo}
            onSaveExamen={handleSaveEntry}
          />
        )}

        {activeSection === "journal" && (
          <JournalArchiveView
            liturgicalInfo={liturgicalInfo}
            entries={entries}
            prayerLogs={prayerLogs}
            onSaveEntry={handleSaveEntry}
            onDeleteEntry={handleDeleteEntry}
            onOpenBackup={() => setIsBackupOpen(true)}
          />
        )}
      </main>

      <footer className="border-t border-[#EBE5D8]/10 bg-[#0B0E14]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9E978B]">
          <p>
            Vespera 晚禱靜室 · 採用思高本聖經與天主教傳統祈禱文 · 所有反思僅儲存在本機裝置
          </p>
          <button
            type="button"
            onClick={() => setIsBackupOpen(true)}
            className="text-[#EBE5D8]/80 hover:text-[#D9A74A] transition-colors whitespace-nowrap"
          >
            匯出與資料備份
          </button>
        </div>
      </footer>

      <CompanionDrawer
        isOpen={isCompanionOpen}
        liturgicalSeason={liturgicalInfo.seasonName}
        messages={chatMessages}
        onClose={() => setIsCompanionOpen(false)}
        onAddMessages={handleAddChatMessages}
        onClearChat={handleClearChat}
      />

      <BackupModal
        isOpen={isBackupOpen}
        entryCount={entries.length}
        prayerCount={prayerLogs.length}
        onClose={() => setIsBackupOpen(false)}
        onExportJson={handleExportJson}
        onExportText={handleExportText}
        onClearAll={handleClearAll}
      />
    </div>
  );
}
