import type { LocalDatabase, UserPreferences, UserProfile, ProgramProgress } from '../types';

const STORAGE_KEY = 'aperte_a_cintura_db_v1';

export async function hashPassword(password: string): Promise<string> {
  const salt = 'aperte_a_cintura_ao_salt_2026';
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(`${salt}:${password}`);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Safe deterministic fallback for non-HTTPS local preview contexts
  let hash = 0;
  const input = `${salt}:${password}`;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return `fb_${Math.abs(hash).toString(16)}`;
}

export function createEmptyDatabase(): LocalDatabase {
  return {
    users: [],
    preferencesByUser: {},
    progressByUser: {},
    savedRecipesByUser: {},
    workoutHistoryByUser: {},
    measurementsByUser: {},
    activeUserId: null,
    contentOverrides: {},
  };
}

export function loadDatabase(): LocalDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyDatabase();
    const parsed = JSON.parse(raw) as Partial<LocalDatabase>;
    return {
      ...createEmptyDatabase(),
      ...parsed,
      preferencesByUser: parsed.preferencesByUser ?? {},
      progressByUser: parsed.progressByUser ?? {},
      savedRecipesByUser: parsed.savedRecipesByUser ?? {},
      workoutHistoryByUser: parsed.workoutHistoryByUser ?? {},
      measurementsByUser: parsed.measurementsByUser ?? {},
      contentOverrides: parsed.contentOverrides ?? {},
    };
  } catch {
    return createEmptyDatabase();
  }
}

export function saveDatabase(db: LocalDatabase): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function createDefaultProgress(userId: string): ProgramProgress {
  return {
    userId,
    currentDay: 1,
    startedAt: new Date().toISOString(),
    tasksByDay: {},
  };
}

export function createDefaultPreferences(userId: string): UserPreferences {
  return {
    userId,
    ageConfirmed: true,
    gender: '',
    heightCm: 165,
    initialWaistCm: null,
    fitnessLevel: 'Iniciante',
    mainObjective: 'Cuidar melhor da cintura.',
    workoutDuration: 20,
    dietaryPreferences: [],
    foodRestrictions: '',
    medicalScreening: {
      isPregnant: false,
      isPostpartum: false,
      isBreastfeeding: false,
      hasMedicalCondition: false,
      notes: '',
    },
    medicalClearanceRequired: false,
    hideWaistNumbers: false,
  };
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function sanitizeUserForPublic(user: UserProfile): Omit<UserProfile, 'passwordHash'> {
  const { passwordHash: _, ...rest } = user;
  return rest;
}
