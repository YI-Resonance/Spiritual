export type LiturgicalColorKey = "violet" | "rose" | "white" | "green" | "red";

export interface LiturgicalDayInfo {
  dateISO: string;
  formattedDate: string;
  weekdayLabel: string;
  seasonName: string;
  seasonSubtitle: string;
  colorKey: LiturgicalColorKey;
  colorLabel: string;
  accentHex: string;
  glowRgba: string;
  seasonMeditation: string;
}

export interface SaintInfo {
  name: string;
  latinOrEnglish: string;
  title: string;
  feastDate: string;
  biography: string;
  quote: string;
  virtue: string;
}

export interface DailyGospel {
  id: string;
  title: string;
  reference: string;
  seasonTag: string;
  verses: string[];
  lectioPrompt: string;
  meditatioPrompt: string;
  oratioPrompt: string;
  contemplatioPrompt: string;
}

export type MysteryKey = "joyful" | "luminous" | "sorrowful" | "glorious";

export interface RosaryMystery {
  index: number;
  title: string;
  scriptureRef: string;
  fruit: string;
  meditation: string;
}

export interface RosaryMysterySet {
  key: MysteryKey;
  name: string;
  weekdaysLabel: string;
  mysteries: RosaryMystery[];
}

export interface CompanionResponse {
  encouragement: string;
  scriptureVerse: string;
  scriptureReference: string;
  shortPrayer: string;
  generatedAt: string;
}

export type JournalEntryType = "lectio" | "examen" | "free";

export interface ExamenFields {
  gratitude: string;
  reviewAndConsolation: string;
  contrition: string;
  resolution: string;
  consolationTone: "神慰平安" | "微光盼望" | "疲憊交託" | "神枯渴慕";
}

export interface LectioFields {
  lectioWord: string;
  meditatioNote: string;
  oratioPrayer: string;
  contemplatioRest: string;
}

export interface JournalEntry {
  id: string;
  dateISO: string;
  createdAt: string;
  updatedAt: string;
  type: JournalEntryType;
  title: string;
  liturgicalSeason: string;
  scriptureReference?: string;
  content: string;
  lectioFields?: LectioFields;
  examenFields?: ExamenFields;
  companion?: CompanionResponse;
}

export interface PrayerLog {
  id: string;
  dateISO: string;
  createdAt: string;
  chapletType: "rosary" | "divine_mercy";
  mysteryName?: string;
  intention?: string;
}

export interface CompanionChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  createdAt: string;
}
