export type PathwayConditionCode = 'RLLA' | 'TC' | 'RLLC';

export const LOCAL_PATHWAY_PROGRESS_STORAGE_KEY = 'haven.pathwayProgress.v1';

export type PathwayCompletedSteps = Record<PathwayConditionCode, number[]>;

type ReadableStorage = Pick<Storage, 'getItem'>;
type WritableStorage = Pick<Storage, 'setItem'>;

const CONDITIONS: readonly PathwayConditionCode[] = ['RLLA', 'TC', 'RLLC'];

export function emptyPathwayProgress(): PathwayCompletedSteps {
  return { RLLA: [], TC: [], RLLC: [] };
}

export function localPathwayProgressStorageKey(storageNamespace: string): string {
  return `${LOCAL_PATHWAY_PROGRESS_STORAGE_KEY}:${storageNamespace}`;
}

function browserStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function parsePathwayProgress(raw: string | null): PathwayCompletedSteps {
  const out = emptyPathwayProgress();
  if (!raw) return out;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return out;
  }
  if (!parsed || typeof parsed !== 'object') return out;
  for (const code of CONDITIONS) {
    const steps = (parsed as Record<string, unknown>)[code];
    if (!Array.isArray(steps)) continue;
    out[code] = [...new Set(steps.filter((s): s is number => Number.isInteger(s) && s >= 1 && s <= 4))].sort(
      (a, b) => a - b,
    );
  }
  return out;
}

export function loadPathwayProgress(
  storageNamespace: string,
  storage: ReadableStorage | null = browserStorage(),
): PathwayCompletedSteps {
  if (!storage) return emptyPathwayProgress();
  try {
    return parsePathwayProgress(storage.getItem(localPathwayProgressStorageKey(storageNamespace)));
  } catch {
    return emptyPathwayProgress();
  }
}

/** Returns false when the browser refused the write. */
export function savePathwayProgress(
  storageNamespace: string,
  progress: PathwayCompletedSteps,
  storage: WritableStorage | null = browserStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(localPathwayProgressStorageKey(storageNamespace), JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}
