import { createContext, useContext, useState, useEffect, useCallback, useMemo, type ReactNode } from 'react';
import { INITIAL_PROGRAM_DAYS } from '../data/program';
import { INITIAL_RECIPES } from '../data/recipes';
import { INITIAL_DAILY_TIPS } from '../data/tips';
import { INITIAL_WORKOUTS } from '../data/workouts';
import {
  createDefaultPreferences,
  createDefaultProgress,
  generateId,
  hashPassword,
  loadDatabase,
  saveDatabase,
} from '../lib/storage';
import type {
  AppView,
  DailyTaskState,
  DailyTip,
  FitnessLevel,
  LocalDatabase,
  ProgramDay,
  ProgramProgress,
  Recipe,
  ToastMessage,
  UserPreferences,
  UserProfile,
  WaistMeasurementEntry,
  WorkoutHistoryEntry,
  WorkoutPlan,
} from '../types';

interface RegisterResult {
  ok: boolean;
  error?: string;
}

interface AppContextValue {
  view: AppView;
  navigate: (view: AppView) => void;
  authMode: 'login' | 'register' | 'recover';
  setAuthMode: (mode: 'login' | 'register' | 'recover') => void;
  isLoading: boolean;
  currentUser: UserProfile | null;
  preferences: UserPreferences | null;
  progress: ProgramProgress | null;
  recipes: Recipe[];
  workouts: WorkoutPlan[];
  tips: DailyTip[];
  programDays: ProgramDay[];
  savedRecipeIds: string[];
  workoutHistory: WorkoutHistoryEntry[];
  measurements: WaistMeasurementEntry[];
  activeWorkoutId: 'workout-a' | 'workout-b' | 'workout-c' | null;
  setActiveWorkoutId: (id: 'workout-a' | 'workout-b' | 'workout-c' | null) => void;
  selectedRecipeId: string | null;
  setSelectedRecipeId: (id: string | null) => void;
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;

  // Auth actions
  register: (firstName: string, email: string, password: string) => Promise<RegisterResult>;
  login: (email: string, password: string) => Promise<RegisterResult>;
  resetPasswordRequest: (email: string) => Promise<RegisterResult>;
  logout: () => void;

  // Onboarding & Preferences
  completeOnboarding: (firstName: string, prefs: Omit<UserPreferences, 'userId'>) => void;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  updateFirstName: (name: string) => void;

  // Program & Daily Tasks
  toggleTask: (day: number, task: keyof Pick<DailyTaskState, 'nutrition' | 'activity' | 'hydration' | 'habit'>) => void;
  markDayCompleted: (day: number) => void;
  setCurrentProgramDay: (day: number) => void;

  // Recipes
  toggleSaveRecipe: (recipeId: string) => void;

  // Workouts
  recordWorkout: (entry: Omit<WorkoutHistoryEntry, 'id' | 'userId' | 'completedAt'>) => void;

  // Measurements
  saveMeasurement: (entry: {
    programDay: number;
    waistCm: number | null;
    energyLevel: number;
    sleepHours: number;
    notes?: string;
  }) => void;

  // Admin stats & CRUD
  adminStats: {
    totalUsers: number;
    activeUsers: number;
    avgCompletionPct: number;
    totalWorkoutsLogged: number;
    usersSummary: Array<{
      id: string;
      firstName: string;
      email: string;
      role: string;
      completedDays: number;
      currentDay: number;
      lastActiveAt: string;
      medicalClearanceRequired: boolean;
    }>;
  };
  saveRecipeAdmin: (recipe: Recipe) => void;
  deleteRecipeAdmin: (recipeId: string) => void;
  saveTipAdmin: (tip: DailyTip) => void;
  deleteTipAdmin: (tipId: string) => void;
  updateProgramDayAdmin: (day: ProgramDay) => void;
  updateWorkoutAdmin: (workout: WorkoutPlan) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const EMPTY_TASK: DailyTaskState = {
  nutrition: false,
  activity: false,
  hydration: false,
  habit: false,
  dayCompleted: false,
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<LocalDatabase>(() => loadDatabase());
  const [view, setView] = useState<AppView>('landing');
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'recover'>('register');
  const [isLoading, setIsLoading] = useState(true);
  const [activeWorkoutId, setActiveWorkoutId] = useState<'workout-a' | 'workout-b' | 'workout-c' | null>(null);
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev.slice(-2), { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist DB whenever it changes
  useEffect(() => {
    saveDatabase(db);
  }, [db]);

  // Hydrate initial view based on stored session
  useEffect(() => {
    const active = db.users.find((u) => u.id === db.activeUserId) ?? null;
    if (active) {
      setView(active.onboardingCompleted ? 'dashboard' : 'onboarding');
    } else {
      setView('landing');
    }
    setIsLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentUser = useMemo(
    () => db.users.find((u) => u.id === db.activeUserId) ?? null,
    [db.users, db.activeUserId],
  );

  const preferences = useMemo(() => {
    if (!currentUser) return null;
    return db.preferencesByUser[currentUser.id] ?? createDefaultPreferences(currentUser.id);
  }, [currentUser, db.preferencesByUser]);

  const progress = useMemo(() => {
    if (!currentUser) return null;
    return db.progressByUser[currentUser.id] ?? createDefaultProgress(currentUser.id);
  }, [currentUser, db.progressByUser]);

  const recipes = db.contentOverrides.recipes ?? INITIAL_RECIPES;
  const workouts = db.contentOverrides.workouts ?? INITIAL_WORKOUTS;
  const tips = db.contentOverrides.tips ?? INITIAL_DAILY_TIPS;
  const programDays = db.contentOverrides.programDays ?? INITIAL_PROGRAM_DAYS;

  const savedRecipeIds = useMemo(
    () => (currentUser ? db.savedRecipesByUser[currentUser.id] ?? [] : []),
    [currentUser, db.savedRecipesByUser],
  );

  const workoutHistory = useMemo(
    () => (currentUser ? db.workoutHistoryByUser[currentUser.id] ?? [] : []),
    [currentUser, db.workoutHistoryByUser],
  );

  const measurements = useMemo(
    () =>
      currentUser
        ? [...(db.measurementsByUser[currentUser.id] ?? [])].sort((a, b) => a.programDay - b.programDay)
        : [],
    [currentUser, db.measurementsByUser],
  );

  const navigate = useCallback(
    (nextView: AppView) => {
      if (nextView === 'admin' && currentUser?.role !== 'admin') {
        showToast('Acesso restrito a administradores.', 'error');
        return;
      }
      if (
        !currentUser &&
        ['onboarding', 'dashboard', 'plan', 'nutrition', 'workouts', 'progress', 'tips', 'settings', 'admin'].includes(
          nextView,
        )
      ) {
        setAuthMode('login');
        setView('auth');
        return;
      }
      setView(nextView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [currentUser, showToast],
  );

  const register = useCallback(
    async (firstName: string, email: string, password: string): Promise<RegisterResult> => {
      const normalizedEmail = email.trim().toLowerCase();
      if (!firstName.trim()) {
        return { ok: false, error: 'Indique o seu primeiro nome.' };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return { ok: false, error: 'Introduza um endereço de e-mail válido.' };
      }
      if (password.length < 6) {
        return { ok: false, error: 'A palavra-passe deve ter pelo menos 6 caracteres.' };
      }
      if (db.users.some((u) => u.email === normalizedEmail)) {
        return { ok: false, error: 'Já existe uma conta registada com este e-mail.' };
      }

      const passwordHash = await hashPassword(password);
      const userId = generateId('usr');
      const now = new Date().toISOString();
      const newUser: UserProfile = {
        id: userId,
        email: normalizedEmail,
        passwordHash,
        // First registered local workspace owner receives admin access so the admin panel can be managed immediately.
        role: db.users.length === 0 ? 'admin' : 'user',
        firstName: firstName.trim(),
        createdAt: now,
        lastActiveAt: now,
        onboardingCompleted: false,
      };

      setDb((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        preferencesByUser: {
          ...prev.preferencesByUser,
          [userId]: createDefaultPreferences(userId),
        },
        progressByUser: {
          ...prev.progressByUser,
          [userId]: createDefaultProgress(userId),
        },
        savedRecipesByUser: { ...prev.savedRecipesByUser, [userId]: [] },
        workoutHistoryByUser: { ...prev.workoutHistoryByUser, [userId]: [] },
        measurementsByUser: { ...prev.measurementsByUser, [userId]: [] },
        activeUserId: userId,
      }));

      showToast(`Bem-vindo(a), ${newUser.firstName}! Vamos personalizar o seu plano.`);
      setView('onboarding');
      return { ok: true };
    },
    [db.users, showToast],
  );

  const login = useCallback(
    async (email: string, password: string): Promise<RegisterResult> => {
      const normalizedEmail = email.trim().toLowerCase();
      const user = db.users.find((u) => u.email === normalizedEmail);
      if (!user) {
        return { ok: false, error: 'Não encontrámos nenhuma conta com este e-mail.' };
      }
      const hash = await hashPassword(password);
      if (user.passwordHash !== hash) {
        return { ok: false, error: 'Palavra-passe incorreta. Tente novamente.' };
      }

      const now = new Date().toISOString();
      setDb((prev) => ({
        ...prev,
        activeUserId: user.id,
        users: prev.users.map((u) => (u.id === user.id ? { ...u, lastActiveAt: now } : u)),
      }));
      showToast(`Olá novamente, ${user.firstName}!`);
      setView(user.onboardingCompleted ? 'dashboard' : 'onboarding');
      return { ok: true };
    },
    [db.users, showToast],
  );

  const resetPasswordRequest = useCallback(
    async (email: string): Promise<RegisterResult> => {
      const normalizedEmail = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return { ok: false, error: 'Introduza um endereço de e-mail válido.' };
      }
      const exists = db.users.some((u) => u.email === normalizedEmail);
      if (!exists) {
        return { ok: false, error: 'Não encontrámos uma conta associada a este e-mail.' };
      }
      showToast('Pedido de recuperação registado. Configure o envio de e-mail no Supabase para links automáticos.', 'info');
      return { ok: true };
    },
    [db.users, showToast],
  );

  const logout = useCallback(() => {
    setDb((prev) => ({ ...prev, activeUserId: null }));
    setActiveWorkoutId(null);
    setSelectedRecipeId(null);
    setView('landing');
    showToast('Sessão terminada com segurança.', 'info');
  }, [showToast]);

  const completeOnboarding = useCallback(
    (firstName: string, prefs: Omit<UserPreferences, 'userId'>) => {
      if (!currentUser) return;
      const now = new Date().toISOString();
      const userId = currentUser.id;
      const existingMeasurements = db.measurementsByUser[userId] ?? [];
      const hasDay1 = existingMeasurements.some((m) => m.programDay === 1);
      const nextMeasurements =
        prefs.initialWaistCm && !hasDay1
          ? [
              ...existingMeasurements,
              {
                id: generateId('ms'),
                userId,
                programDay: 1,
                date: now.slice(0, 10),
                waistCm: prefs.initialWaistCm,
                energyLevel: 3,
                sleepHours: 7,
                notes: 'Registo inicial no onboarding.',
              },
            ]
          : existingMeasurements;

      setDb((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === userId
            ? { ...u, firstName: firstName.trim() || u.firstName, onboardingCompleted: true, lastActiveAt: now }
            : u,
        ),
        preferencesByUser: {
          ...prev.preferencesByUser,
          [userId]: { ...prefs, userId },
        },
        measurementsByUser: {
          ...prev.measurementsByUser,
          [userId]: nextMeasurements,
        },
      }));
      showToast(
        prefs.medicalClearanceRequired
          ? 'Perfil guardado. Recomendamos avaliação médica antes de iniciar os treinos.'
          : 'O seu plano de 20 dias está pronto!',
        prefs.medicalClearanceRequired ? 'info' : 'success',
      );
      setView('dashboard');
    },
    [currentUser, db.measurementsByUser, showToast],
  );

  const updatePreferences = useCallback(
    (patch: Partial<UserPreferences>) => {
      if (!currentUser) return;
      const userId = currentUser.id;
      setDb((prev) => {
        const current = prev.preferencesByUser[userId] ?? createDefaultPreferences(userId);
        const merged = { ...current, ...patch };
        if (patch.medicalScreening) {
          const s = patch.medicalScreening;
          merged.medicalClearanceRequired =
            s.isPregnant || s.isPostpartum || s.isBreastfeeding || s.hasMedicalCondition;
        }
        return {
          ...prev,
          preferencesByUser: {
            ...prev.preferencesByUser,
            [userId]: merged,
          },
          users: prev.users.map((u) =>
            u.id === userId ? { ...u, lastActiveAt: new Date().toISOString() } : u,
          ),
        };
      });
      showToast('Preferências atualizadas.');
    },
    [currentUser, showToast],
  );

  const updateFirstName = useCallback(
    (name: string) => {
      if (!currentUser || !name.trim()) return;
      setDb((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id ? { ...u, firstName: name.trim(), lastActiveAt: new Date().toISOString() } : u,
        ),
      }));
      showToast('Nome atualizado com sucesso.');
    },
    [currentUser, showToast],
  );

  const toggleTask = useCallback(
    (day: number, task: keyof Pick<DailyTaskState, 'nutrition' | 'activity' | 'hydration' | 'habit'>) => {
      if (!currentUser) return;
      const userId = currentUser.id;
      setDb((prev) => {
        const prog = prev.progressByUser[userId] ?? createDefaultProgress(userId);
        const prevDay = prog.tasksByDay[day] ?? { ...EMPTY_TASK };
        const updatedDay: DailyTaskState = {
          ...prevDay,
          [task]: !prevDay[task],
        };
        const allDone = updatedDay.nutrition && updatedDay.activity && updatedDay.hydration && updatedDay.habit;
        if (allDone && !updatedDay.dayCompleted) {
          updatedDay.dayCompleted = true;
          updatedDay.completedAt = new Date().toISOString();
        }
        let nextCurrent = prog.currentDay;
        if (updatedDay.dayCompleted && day === prog.currentDay && day < 20) {
          nextCurrent = day + 1;
        }
        return {
          ...prev,
          progressByUser: {
            ...prev.progressByUser,
            [userId]: {
              ...prog,
              currentDay: nextCurrent,
              tasksByDay: {
                ...prog.tasksByDay,
                [day]: updatedDay,
              },
            },
          },
          users: prev.users.map((u) =>
            u.id === userId ? { ...u, lastActiveAt: new Date().toISOString() } : u,
          ),
        };
      });
    },
    [currentUser],
  );

  const markDayCompleted = useCallback(
    (day: number) => {
      if (!currentUser) return;
      const userId = currentUser.id;
      setDb((prev) => {
        const prog = prev.progressByUser[userId] ?? createDefaultProgress(userId);
        const prevDay = prog.tasksByDay[day] ?? { ...EMPTY_TASK };
        const willComplete = !prevDay.dayCompleted;
        const updatedDay: DailyTaskState = willComplete
          ? {
              nutrition: true,
              activity: true,
              hydration: true,
              habit: true,
              dayCompleted: true,
              completedAt: new Date().toISOString(),
            }
          : { ...prevDay, dayCompleted: false, completedAt: undefined };
        const nextCurrent =
          willComplete && day >= prog.currentDay && day < 20 ? day + 1 : prog.currentDay;

        return {
          ...prev,
          progressByUser: {
            ...prev.progressByUser,
            [userId]: {
              ...prog,
              currentDay: nextCurrent,
              tasksByDay: {
                ...prog.tasksByDay,
                [day]: updatedDay,
              },
            },
          },
          users: prev.users.map((u) =>
            u.id === userId ? { ...u, lastActiveAt: new Date().toISOString() } : u,
          ),
        };
      });
      showToast(`Dia ${day} atualizado no seu plano.`);
    },
    [currentUser, showToast],
  );

  const setCurrentProgramDay = useCallback(
    (day: number) => {
      if (!currentUser) return;
      const safeDay = Math.min(20, Math.max(1, day));
      setDb((prev) => {
        const prog = prev.progressByUser[currentUser.id] ?? createDefaultProgress(currentUser.id);
        return {
          ...prev,
          progressByUser: {
            ...prev.progressByUser,
            [currentUser.id]: { ...prog, currentDay: safeDay },
          },
        };
      });
    },
    [currentUser],
  );

  const toggleSaveRecipe = useCallback(
    (recipeId: string) => {
      if (!currentUser) return;
      const userId = currentUser.id;
      const exists = (db.savedRecipesByUser[userId] ?? []).includes(recipeId);
      setDb((prev) => {
        const list = prev.savedRecipesByUser[userId] ?? [];
        const nextList = exists ? list.filter((id) => id !== recipeId) : [...list, recipeId];
        return {
          ...prev,
          savedRecipesByUser: {
            ...prev.savedRecipesByUser,
            [userId]: nextList,
          },
        };
      });
      showToast(exists ? 'Receita removida das guardadas.' : 'Receita guardada com sucesso!');
    },
    [currentUser, db.savedRecipesByUser, showToast],
  );

  const recordWorkout = useCallback(
    (entry: Omit<WorkoutHistoryEntry, 'id' | 'userId' | 'completedAt'>) => {
      if (!currentUser) return;
      const userId = currentUser.id;
      const now = new Date().toISOString();
      const newEntry: WorkoutHistoryEntry = {
        ...entry,
        id: generateId('wk'),
        userId,
        completedAt: now,
      };
      setDb((prev) => {
        const prog = prev.progressByUser[userId] ?? createDefaultProgress(userId);
        const dayState = prog.tasksByDay[entry.programDay] ?? { ...EMPTY_TASK };
        return {
          ...prev,
          workoutHistoryByUser: {
            ...prev.workoutHistoryByUser,
            [userId]: [newEntry, ...(prev.workoutHistoryByUser[userId] ?? [])],
          },
          progressByUser: {
            ...prev.progressByUser,
            [userId]: {
              ...prog,
              tasksByDay: {
                ...prog.tasksByDay,
                [entry.programDay]: { ...dayState, activity: true },
              },
            },
          },
          users: prev.users.map((u) => (u.id === userId ? { ...u, lastActiveAt: now } : u)),
        };
      });
      showToast('Treino concluído e registado na sua evolução!');
    },
    [currentUser, showToast],
  );

  const saveMeasurement = useCallback(
    (entry: {
      programDay: number;
      waistCm: number | null;
      energyLevel: number;
      sleepHours: number;
      notes?: string;
    }) => {
      if (!currentUser) return;
      const userId = currentUser.id;
      const now = new Date().toISOString();
      setDb((prev) => {
        const list = prev.measurementsByUser[userId] ?? [];
        const existingIdx = list.findIndex((m) => m.programDay === entry.programDay);
        const record: WaistMeasurementEntry = {
          id: existingIdx >= 0 ? list[existingIdx].id : generateId('ms'),
          userId,
          programDay: entry.programDay,
          date: now.slice(0, 10),
          waistCm: entry.waistCm,
          energyLevel: entry.energyLevel,
          sleepHours: entry.sleepHours,
          notes: entry.notes?.trim() ?? '',
        };
        const nextList =
          existingIdx >= 0
            ? list.map((m, idx) => (idx === existingIdx ? record : m))
            : [...list, record];
        return {
          ...prev,
          measurementsByUser: {
            ...prev.measurementsByUser,
            [userId]: nextList,
          },
          users: prev.users.map((u) => (u.id === userId ? { ...u, lastActiveAt: now } : u)),
        };
      });
      showToast(`Check-in do Dia ${entry.programDay} guardado com sucesso.`);
    },
    [currentUser, showToast],
  );

  // Admin actions
  const saveRecipeAdmin = useCallback(
    (recipe: Recipe) => {
      setDb((prev) => {
        const current = prev.contentOverrides.recipes ?? INITIAL_RECIPES;
        const exists = current.some((r) => r.id === recipe.id);
        const next = exists ? current.map((r) => (r.id === recipe.id ? recipe : r)) : [recipe, ...current];
        return {
          ...prev,
          contentOverrides: { ...prev.contentOverrides, recipes: next },
        };
      });
      showToast('Receita atualizada no catálogo.');
    },
    [showToast],
  );

  const deleteRecipeAdmin = useCallback(
    (recipeId: string) => {
      setDb((prev) => {
        const current = prev.contentOverrides.recipes ?? INITIAL_RECIPES;
        return {
          ...prev,
          contentOverrides: {
            ...prev.contentOverrides,
            recipes: current.filter((r) => r.id !== recipeId),
          },
        };
      });
      showToast('Receita removida do catálogo.', 'info');
    },
    [showToast],
  );

  const saveTipAdmin = useCallback(
    (tip: DailyTip) => {
      setDb((prev) => {
        const current = prev.contentOverrides.tips ?? INITIAL_DAILY_TIPS;
        const exists = current.some((t) => t.id === tip.id);
        const next = exists ? current.map((t) => (t.id === tip.id ? tip : t)) : [tip, ...current];
        return {
          ...prev,
          contentOverrides: { ...prev.contentOverrides, tips: next },
        };
      });
      showToast('Dica diária guardada.');
    },
    [showToast],
  );

  const deleteTipAdmin = useCallback(
    (tipId: string) => {
      setDb((prev) => {
        const current = prev.contentOverrides.tips ?? INITIAL_DAILY_TIPS;
        return {
          ...prev,
          contentOverrides: {
            ...prev.contentOverrides,
            tips: current.filter((t) => t.id !== tipId),
          },
        };
      });
      showToast('Dica removida.', 'info');
    },
    [showToast],
  );

  const updateProgramDayAdmin = useCallback(
    (day: ProgramDay) => {
      setDb((prev) => {
        const current = prev.contentOverrides.programDays ?? INITIAL_PROGRAM_DAYS;
        const next = current.map((d) => (d.day === day.day ? day : d));
        return {
          ...prev,
          contentOverrides: { ...prev.contentOverrides, programDays: next },
        };
      });
      showToast(`Dia ${day.day} atualizado.`);
    },
    [showToast],
  );

  const updateWorkoutAdmin = useCallback(
    (workout: WorkoutPlan) => {
      setDb((prev) => {
        const current = prev.contentOverrides.workouts ?? INITIAL_WORKOUTS;
        const next = current.map((w) => (w.id === workout.id ? workout : w));
        return {
          ...prev,
          contentOverrides: { ...prev.contentOverrides, workouts: next },
        };
      });
      showToast(`Treino ${workout.code} atualizado.`);
    },
    [showToast],
  );

  const adminStats = useMemo(() => {
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const usersSummary = db.users.map((u) => {
      const prog = db.progressByUser[u.id];
      const completedDays = prog
        ? Object.values(prog.tasksByDay).filter((t) => t.dayCompleted).length
        : 0;
      const pref = db.preferencesByUser[u.id];
      return {
        id: u.id,
        firstName: u.firstName,
        email: u.email,
        role: u.role,
        completedDays,
        currentDay: prog?.currentDay ?? 1,
        lastActiveAt: u.lastActiveAt,
        medicalClearanceRequired: pref?.medicalClearanceRequired ?? false,
      };
    });
    const activeUsers = db.users.filter((u) => new Date(u.lastActiveAt).getTime() >= sevenDaysAgo).length;
    const totalPct = usersSummary.reduce((acc, u) => acc + (u.completedDays / 20) * 100, 0);
    const totalWorkoutsLogged = Object.values(db.workoutHistoryByUser).reduce(
      (acc, list) => acc + list.length,
      0,
    );
    return {
      totalUsers: db.users.length,
      activeUsers,
      avgCompletionPct: usersSummary.length ? Math.round(totalPct / usersSummary.length) : 0,
      totalWorkoutsLogged,
      usersSummary,
    };
  }, [db.users, db.progressByUser, db.preferencesByUser, db.workoutHistoryByUser]);

  const value: AppContextValue = {
    view,
    navigate,
    authMode,
    setAuthMode,
    isLoading,
    currentUser,
    preferences,
    progress,
    recipes,
    workouts,
    tips,
    programDays,
    savedRecipeIds,
    workoutHistory,
    measurements,
    activeWorkoutId,
    setActiveWorkoutId,
    selectedRecipeId,
    setSelectedRecipeId,
    toasts,
    showToast,
    dismissToast,
    register,
    login,
    resetPasswordRequest,
    logout,
    completeOnboarding,
    updatePreferences,
    updateFirstName,
    toggleTask,
    markDayCompleted,
    setCurrentProgramDay,
    toggleSaveRecipe,
    recordWorkout,
    saveMeasurement,
    adminStats,
    saveRecipeAdmin,
    deleteRecipeAdmin,
    saveTipAdmin,
    deleteTipAdmin,
    updateProgramDayAdmin,
    updateWorkoutAdmin,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp deve ser utilizado dentro de AppProvider.');
  return ctx;
}

export function getExerciseCountLabel(level: FitnessLevel): string {
  switch (level) {
    case 'Iniciante':
      return 'Ritmo confortável e adaptações';
    case 'Intermédio':
      return 'Controlo e resistência moderada';
    case 'Avançado':
      return 'Maior tempo sob tensão';
  }
}
