export type AppView =
  | 'landing'
  | 'auth'
  | 'onboarding'
  | 'dashboard'
  | 'plan'
  | 'nutrition'
  | 'workouts'
  | 'progress'
  | 'tips'
  | 'settings'
  | 'admin';

export type FitnessLevel = 'Iniciante' | 'Intermédio' | 'Avançado';
export type WorkoutDuration = 10 | 20 | 30;
export type UserRole = 'user' | 'admin';

export type MainObjective =
  | 'Melhorar os hábitos alimentares.'
  | 'Fortalecer o abdómen.'
  | 'Melhorar a condição física.'
  | 'Cuidar melhor da cintura.';

export type GenderOption = 'Feminino' | 'Masculino' | 'Prefiro não dizer' | '';

export type ProgramPhaseId = 1 | 2 | 3 | 4;

export interface UserProfile {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  firstName: string;
  createdAt: string;
  lastActiveAt: string;
  onboardingCompleted: boolean;
}

export interface MedicalScreening {
  isPregnant: boolean;
  isPostpartum: boolean;
  isBreastfeeding: boolean;
  hasMedicalCondition: boolean;
  notes?: string;
}

export interface UserPreferences {
  userId: string;
  ageConfirmed: boolean;
  gender: GenderOption;
  heightCm: number;
  initialWaistCm: number | null;
  fitnessLevel: FitnessLevel;
  mainObjective: MainObjective;
  workoutDuration: WorkoutDuration;
  dietaryPreferences: string[];
  foodRestrictions: string;
  medicalScreening: MedicalScreening;
  medicalClearanceRequired: boolean;
  hideWaistNumbers: boolean;
}

export interface DailyTaskState {
  nutrition: boolean;
  activity: boolean;
  hydration: boolean;
  habit: boolean;
  dayCompleted: boolean;
  completedAt?: string;
}

export interface ProgramDay {
  day: number;
  phase: ProgramPhaseId;
  phaseName: 'Preparar' | 'Organizar' | 'Fortalecer' | 'Consolidar';
  title: string;
  nutritionTip: string;
  suggestedRecipeId: string;
  activityDescription: string;
  suggestedWorkoutId?: 'workout-a' | 'workout-b' | 'workout-c';
  hydrationGoal: string;
  healthyHabit: string;
  isMeasurementDay?: boolean;
}

export interface ProgramProgress {
  userId: string;
  currentDay: number;
  startedAt: string;
  tasksByDay: Record<number, DailyTaskState>;
}

export type RecipeCategory = 'Pequeno-almoço' | 'Almoço e Jantar';

export interface Recipe {
  id: string;
  name: string;
  category: RecipeCategory;
  prepTimeMin: number;
  image?: string;
  accentTone?: string;
  summary: string;
  ingredients: string[];
  steps: string[];
  portionGuidance: string;
  nutritionalTips: string;
  localHighlights: string[];
}

export type ExerciseSvgKey =
  | 'squat'
  | 'glute-bridge'
  | 'reverse-lunge'
  | 'dead-bug'
  | 'plank'
  | 'pushup'
  | 'backpack-row'
  | 'bird-dog'
  | 'overhead-raise'
  | 'side-plank'
  | 'march'
  | 'sit-to-stand'
  | 'step-up'
  | 'dance';

export interface ExerciseLevelSpec {
  durationSec?: number;
  repsLabel: string;
  restSec: number;
}

export interface Exercise {
  id: string;
  name: string;
  svgKey: ExerciseSvgKey;
  image?: string;
  instructions: string;
  modification: string;
  safetyTip: string;
  levels: Record<FitnessLevel, ExerciseLevelSpec>;
}

export interface WorkoutPlan {
  id: 'workout-a' | 'workout-b' | 'workout-c';
  code: 'A' | 'B' | 'C';
  name: string;
  subtitle: string;
  focus: string;
  image: string;
  baseDurationMin: number;
  exercises: Exercise[];
}

export interface WorkoutHistoryEntry {
  id: string;
  userId: string;
  workoutId: string;
  workoutName: string;
  level: FitnessLevel;
  durationSec: number;
  completedExercises: number;
  totalExercises: number;
  programDay: number;
  completedAt: string;
}

export interface WaistMeasurementEntry {
  id: string;
  userId: string;
  programDay: number;
  date: string;
  waistCm: number | null;
  energyLevel: number; // 1-5
  sleepHours: number;
  notes?: string;
}

export type TipCategory = 'Nutrição' | 'Hidratação' | 'Movimento' | 'Sono' | 'Motivação';

export interface DailyTip {
  id: string;
  dayNumber?: number;
  category: TipCategory;
  title: string;
  content: string;
  practicalStep: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export interface AdminContentOverrides {
  recipes?: Recipe[];
  workouts?: WorkoutPlan[];
  tips?: DailyTip[];
  programDays?: ProgramDay[];
}

export interface LocalDatabase {
  users: UserProfile[];
  preferencesByUser: Record<string, UserPreferences>;
  progressByUser: Record<string, ProgramProgress>;
  savedRecipesByUser: Record<string, string[]>;
  workoutHistoryByUser: Record<string, WorkoutHistoryEntry[]>;
  measurementsByUser: Record<string, WaistMeasurementEntry[]>;
  activeUserId: string | null;
  contentOverrides: AdminContentOverrides;
}
