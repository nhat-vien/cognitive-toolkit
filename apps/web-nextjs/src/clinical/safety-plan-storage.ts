export const LOCAL_SAFETY_PLAN_STORAGE_KEY = 'haven.safetyPlan.v1';

export interface LocalSafetyPlanDraft {
  warningSigns: string;
  internalCoping: string;
  distractionPlaces: string;
  trustedContactName: string;
  trustedContactPhone: string;
  professionalContact: string;
  environmentSafety: string;
  explicitContactConsent: boolean;
}

type ReadableStorage = Pick<Storage, 'getItem'>;
type WritableStorage = Pick<Storage, 'setItem'>;

/** Contact name/phone are only kept on the device when the user explicitly consented. */
export function serializeLocalSafetyPlan(draft: LocalSafetyPlanDraft): string {
  const consent = draft.explicitContactConsent === true;
  return JSON.stringify({
    ...draft,
    trustedContactName: consent ? draft.trustedContactName : '',
    trustedContactPhone: consent ? draft.trustedContactPhone : '',
    explicitContactConsent: consent,
  });
}

export function parseLocalSafetyPlan(raw: string | null): LocalSafetyPlanDraft | null {
  if (!raw) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== 'object') return null;
  const r = parsed as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === 'string' ? v : '');
  const consent = r.explicitContactConsent === true;
  return {
    warningSigns: str(r.warningSigns),
    internalCoping: str(r.internalCoping),
    distractionPlaces: str(r.distractionPlaces),
    trustedContactName: consent ? str(r.trustedContactName) : '',
    trustedContactPhone: consent ? str(r.trustedContactPhone) : '',
    professionalContact: str(r.professionalContact),
    environmentSafety: str(r.environmentSafety),
    explicitContactConsent: consent,
  };
}

function browserStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function loadLocalSafetyPlan(storage: ReadableStorage | null = browserStorage()): LocalSafetyPlanDraft | null {
  if (!storage) return null;
  try {
    return parseLocalSafetyPlan(storage.getItem(LOCAL_SAFETY_PLAN_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveLocalSafetyPlan(
  draft: LocalSafetyPlanDraft,
  storage: WritableStorage | null = browserStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(LOCAL_SAFETY_PLAN_STORAGE_KEY, serializeLocalSafetyPlan(draft));
    return true;
  } catch {
    return false;
  }
}
