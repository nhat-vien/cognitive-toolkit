import { localCheckInHistoryStorageKey } from './checkin-history-storage.ts';
import { localPathwayProgressStorageKey } from './pathway-progress-storage.ts';
import { localSafetyPlanStorageKey, parseLocalSafetyPlan, serializeLocalSafetyPlan } from './safety-plan-storage.ts';

export const SUPPORT_NEED_STORAGE_KEY = 'haven.supportNeed.v1';
export const PENDING_GUEST_MIGRATION_STORAGE_KEY = 'haven.pendingGuestMigration.v1';

/** What the person said they need help with. `unsure` keeps the neutral, triage-first experience. */
export type SupportNeed = 'anxiety' | 'depression' | 'bipolar' | 'unsure';

export type GuestMigrationCategory = 'checkins' | 'safety_plan' | 'contacts';

export interface PendingGuestMigration {
  guestStorageNamespace: string;
  categories: GuestMigrationCategory[];
  /** Lower-cased email the guest is registering with. Empty for OAuth, where it is not known up front. */
  email: string;
  createdAtMs: number;
}

/** OAuth round trips are short; email sign-up may need a confirmation email first. */
export const PENDING_MIGRATION_TTL_OAUTH_MS = 15 * 60 * 1000;
export const PENDING_MIGRATION_TTL_EMAIL_MS = 24 * 60 * 60 * 1000;

type KV = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function browserStorage(): KV | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

function supportNeedKey(storageNamespace: string): string {
  return `${SUPPORT_NEED_STORAGE_KEY}:${storageNamespace}`;
}

export function loadSupportNeed(storageNamespace: string, storage: KV | null = browserStorage()): SupportNeed | null {
  if (!storage || !storageNamespace) return null;
  try {
    const raw = storage.getItem(supportNeedKey(storageNamespace));
    return raw === 'anxiety' || raw === 'depression' || raw === 'bipolar' || raw === 'unsure' ? raw : null;
  } catch {
    return null;
  }
}

export function saveSupportNeed(
  storageNamespace: string,
  need: SupportNeed,
  storage: KV | null = browserStorage(),
): boolean {
  if (!storage || !storageNamespace) return false;
  try {
    storage.setItem(supportNeedKey(storageNamespace), need);
    return true;
  } catch {
    return false;
  }
}

export function setPendingGuestMigration(
  pending: Omit<PendingGuestMigration, 'createdAtMs'>,
  nowMs: number = Date.now(),
  storage: KV | null = browserStorage(),
): boolean {
  if (!storage || !pending.guestStorageNamespace) return false;
  try {
    storage.setItem(
      PENDING_GUEST_MIGRATION_STORAGE_KEY,
      JSON.stringify({ ...pending, email: pending.email.trim().toLowerCase(), createdAtMs: nowMs }),
    );
    return true;
  } catch {
    return false;
  }
}

export function clearPendingGuestMigration(storage: KV | null = browserStorage()): void {
  try {
    storage?.removeItem(PENDING_GUEST_MIGRATION_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

function readPending(storage: KV): PendingGuestMigration | null {
  try {
    const parsed: unknown = JSON.parse(storage.getItem(PENDING_GUEST_MIGRATION_STORAGE_KEY) ?? 'null');
    if (!parsed || typeof parsed !== 'object') return null;
    const r = parsed as Record<string, unknown>;
    if (typeof r.guestStorageNamespace !== 'string' || !r.guestStorageNamespace.startsWith('equilibria_guest_vault_')) {
      return null;
    }
    if (typeof r.createdAtMs !== 'number' || !Array.isArray(r.categories)) return null;
    const categories = r.categories.filter(
      (c): c is GuestMigrationCategory => c === 'checkins' || c === 'safety_plan' || c === 'contacts',
    );
    return {
      guestStorageNamespace: r.guestStorageNamespace,
      categories,
      email: typeof r.email === 'string' ? r.email : '',
      createdAtMs: r.createdAtMs,
    };
  } catch {
    return null;
  }
}

/** True while a guest's "continue with Google" upgrade is still waiting for its account. */
export function hasPendingOAuthGuestMigration(
  nowMs: number = Date.now(),
  storage: KV | null = browserStorage(),
): boolean {
  if (!storage) return false;
  const pending = readPending(storage);
  if (!pending || pending.email) return false;
  const age = nowMs - pending.createdAtMs;
  return age >= 0 && age <= PENDING_MIGRATION_TTL_OAUTH_MS;
}

/** Removes everything a guest stored on this device under their namespace. */
export function wipeGuestLocalNamespace(storageNamespace: string, storage: KV | null = browserStorage()): void {
  if (!storage || !storageNamespace.startsWith('equilibria_guest_vault_')) return;
  try {
    storage.removeItem(localCheckInHistoryStorageKey(storageNamespace));
    storage.removeItem(localSafetyPlanStorageKey(storageNamespace));
    storage.removeItem(supportNeedKey(storageNamespace));
    storage.removeItem(localPathwayProgressStorageKey(storageNamespace));
  } catch {
    // Ignore
  }
}

/**
 * Copies the categories the guest consented to into the signed-in account's namespace, then removes the
 * guest copy. Only runs for the account the guest asked for (matching email, or a short OAuth window), and
 * never overwrites data the account already has on this device.
 */
export function applyPendingGuestMigration(
  target: { storageNamespace: string; email: string; isAuthenticated: boolean; viaOAuthReturn?: boolean },
  nowMs: number = Date.now(),
  storage: KV | null = browserStorage(),
): { applied: boolean; categories: GuestMigrationCategory[]; guestUserId?: string } {
  const none = { applied: false, categories: [] as GuestMigrationCategory[] };
  if (!storage) return none;
  const pending = readPending(storage);
  if (!pending) {
    clearPendingGuestMigration(storage);
    return none;
  }
  const ttl = pending.email ? PENDING_MIGRATION_TTL_EMAIL_MS : PENDING_MIGRATION_TTL_OAUTH_MS;
  const age = nowMs - pending.createdAtMs;
  if (age < 0 || age > ttl) {
    clearPendingGuestMigration(storage);
    return none;
  }
  if (!target.isAuthenticated || !target.storageNamespace || target.storageNamespace === pending.guestStorageNamespace) {
    return none;
  }
  if (pending.email && pending.email !== target.email.trim().toLowerCase()) return none;
  // A Google upgrade has no email to match, so it only completes on the return from that Google sign-in.
  // Any other sign-in on this browser cancels it instead of receiving the guest's records.
  if (!pending.email && !target.viaOAuthReturn) {
    clearPendingGuestMigration(storage);
    return none;
  }

  const moved: GuestMigrationCategory[] = [];
  let blockedByExistingAccountData = false;
  try {
    const guestNs = pending.guestStorageNamespace;
    if (pending.categories.includes('checkins')) {
      const from = storage.getItem(localCheckInHistoryStorageKey(guestNs));
      const toKey = localCheckInHistoryStorageKey(target.storageNamespace);
      if (from && !storage.getItem(toKey)) {
        storage.setItem(toKey, from);
        moved.push('checkins');
      } else if (from) {
        blockedByExistingAccountData = true;
      }
    }
    if (pending.categories.includes('safety_plan')) {
      const draft = parseLocalSafetyPlan(storage.getItem(localSafetyPlanStorageKey(guestNs)));
      const toKey = localSafetyPlanStorageKey(target.storageNamespace);
      if (draft && !storage.getItem(toKey)) {
        const keepContacts = pending.categories.includes('contacts') && draft.explicitContactConsent;
        storage.setItem(toKey, serializeLocalSafetyPlan({ ...draft, explicitContactConsent: keepContacts }));
        moved.push('safety_plan');
        if (keepContacts) moved.push('contacts');
      } else if (draft) {
        blockedByExistingAccountData = true;
      }
    }
    const need = loadSupportNeed(guestNs, storage);
    if (need && !loadSupportNeed(target.storageNamespace, storage)) {
      saveSupportNeed(target.storageNamespace, need, storage);
    }
    // The account already had its own copy of something the guest asked to keep: leave the guest copy
    // (and the guest session) in place rather than deleting records that were never carried over.
    if (blockedByExistingAccountData) {
      clearPendingGuestMigration(storage);
      return { applied: true, categories: moved };
    }
    wipeGuestLocalNamespace(guestNs, storage);
  } catch {
    // Leave the guest copy in place if the device storage rejected the write.
    return { applied: false, categories: moved };
  }
  clearPendingGuestMigration(storage);
  return {
    applied: true,
    categories: moved,
    guestUserId: pending.guestStorageNamespace.slice('equilibria_guest_vault_'.length),
  };
}
