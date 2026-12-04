import type { BipolarMultiAxisDayPoint } from './phase2-toolkit.ts';
import type { FeltNeedForSleep, MoodPole } from './types.ts';

export const LOCAL_CHECKIN_HISTORY_STORAGE_KEY = 'haven.checkinHistory.v1';
const MAX_STORED_DAYS = 90;

export interface DailyCheckInEntry {
  /** Local calendar day, YYYY-MM-DD. */
  date: string;
  moodPolarity: MoodPole;
  energyLevel: MoodPole;
  sleepHours: number;
  feltNeedForSleep: FeltNeedForSleep;
  distressIntensity: number;
  irritability?: number;
}

type ReadableStorage = Pick<Storage, 'getItem'>;
type WritableStorage = Pick<Storage, 'getItem' | 'setItem'>;

export function localCheckInHistoryStorageKey(storageNamespace: string): string {
  return `${LOCAL_CHECKIN_HISTORY_STORAGE_KEY}:${storageNamespace}`;
}

export function localDateKey(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

const FELT_NEED_VALUES: readonly FeltNeedForSleep[] = ['normal', 'exhausted', 'reduced_need', 'no_need_at_all'];
const clampPole = (v: number): MoodPole => Math.max(-5, Math.min(5, Math.round(v))) as MoodPole;

export function parseCheckInHistory(raw: string | null): DailyCheckInEntry[] {
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  const out: DailyCheckInEntry[] = [];
  for (const item of parsed) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Record<string, unknown>;
    if (typeof r.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r.date)) continue;
    const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
    const mood = num(r.moodPolarity);
    const energy = num(r.energyLevel);
    const sleep = num(r.sleepHours);
    if (mood === null || energy === null || sleep === null) continue;
    out.push({
      date: r.date,
      moodPolarity: clampPole(mood),
      energyLevel: clampPole(energy),
      sleepHours: Math.max(0, Math.min(24, sleep)),
      feltNeedForSleep: FELT_NEED_VALUES.includes(r.feltNeedForSleep as FeltNeedForSleep)
        ? (r.feltNeedForSleep as FeltNeedForSleep)
        : 'normal',
      distressIntensity: Math.max(0, Math.min(10, num(r.distressIntensity) ?? 0)),
      irritability: Math.max(0, Math.min(10, num(r.irritability) ?? 0)),
    });
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

/** Replaces any entry for the same day and keeps the most recent MAX_STORED_DAYS days. */
export function upsertCheckInEntry(history: DailyCheckInEntry[], entry: DailyCheckInEntry): DailyCheckInEntry[] {
  return [...history.filter((e) => e.date !== entry.date), entry]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-MAX_STORED_DAYS);
}

/** Real check-ins from the last 7 calendar days (today included), oldest first. No placeholder days. */
export function lastSevenDayChartPoints(
  history: DailyCheckInEntry[],
  today: Date,
  lang: 'vi' | 'en' = 'vi'
): BipolarMultiAxisDayPoint[] {
  const todayKey = localDateKey(today);
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6);
  const startKey = localDateKey(start);
  return history
    .filter((e) => e.date >= startKey && e.date <= todayKey)
    .map((e) => ({
      dateLabel: e.date === todayKey ? (lang === 'vi' ? 'Hôm nay' : 'Today') : `${e.date.slice(8, 10)}/${e.date.slice(5, 7)}`,
      moodPolarity: e.moodPolarity,
      energyLevel: e.energyLevel,
      sleepHours: e.sleepHours,
      feltNeedForSleep: e.feltNeedForSleep,
    }));
}

function browserStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function loadCheckInHistory(
  storageNamespace: string,
  storage: ReadableStorage | null = browserStorage()
): DailyCheckInEntry[] {
  if (!storage) return [];
  try {
    return parseCheckInHistory(storage.getItem(localCheckInHistoryStorageKey(storageNamespace)));
  } catch {
    return [];
  }
}

export interface CheckInSaveResult {
  history: DailyCheckInEntry[];
  /** False when the browser refused the write (storage disabled, blocked or full). */
  persisted: boolean;
}

export function saveCheckInEntryWithStatus(
  storageNamespace: string,
  entry: DailyCheckInEntry,
  storage: WritableStorage | null = browserStorage()
): CheckInSaveResult {
  const history = upsertCheckInEntry(loadCheckInHistory(storageNamespace, storage), entry);
  if (!storage) return { history, persisted: false };
  try {
    storage.setItem(localCheckInHistoryStorageKey(storageNamespace), JSON.stringify(history));
    return { history, persisted: true };
  } catch {
    return { history, persisted: false };
  }
}

export function saveCheckInEntry(
  storageNamespace: string,
  entry: DailyCheckInEntry,
  storage: WritableStorage | null = browserStorage()
): DailyCheckInEntry[] {
  return saveCheckInEntryWithStatus(storageNamespace, entry, storage).history;
}
