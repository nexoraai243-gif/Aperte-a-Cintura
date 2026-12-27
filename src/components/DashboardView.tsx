import {
  AlertTriangle,
  ArrowRight,
  Check,
  Clock,
  Dumbbell,
  Play,
  Ruler,
  TrendingUp,
  Utensils,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DAILY_MOTIVATIONS } from '../data/tips';
import type { DailyTaskState } from '../types';

export function DashboardView() {
  const {
    currentUser,
    preferences,
    progress,
    programDays,
    recipes,
    workouts,
    tips,
    toggleTask,
    navigate,
    setActiveWorkoutId,
    setSelectedRecipeId,
  } = useApp();

  const currentDayNum = progress?.currentDay ?? 1;
  const dayData = programDays.find((d) => d.day === currentDayNum) ?? programDays[0];
  const dayTasks: DailyTaskState = progress?.tasksByDay[currentDayNum] ?? {
    nutrition: false,
    activity: false,
    hydration: false,
    habit: false,
    dayCompleted: false,
  };

  const completedTasksCount = [
    dayTasks.nutrition,
    dayTasks.activity,
    dayTasks.hydration,
    dayTasks.habit,
  ].filter(Boolean).length;
  const dailyPct = Math.round((completedTasksCount / 4) * 100);
  const completedDaysCount = Object.values(progress?.tasksByDay ?? {}).filter((t) => t.dayCompleted).length;

  const motivation = DAILY_MOTIVATIONS[(new Date().getDate() + currentDayNum) % DAILY_MOTIVATIONS.length];
  const dailyTip = tips.find((t) => t.dayNumber === currentDayNum) ?? tips[currentDayNum % tips.length];
  const suggestedRecipe = recipes.find((r) => r.id === dayData.suggestedRecipeId) ?? recipes[0];
  const nextWorkout =
    workouts.find((w) => w.id === (dayData.suggestedWorkoutId ?? 'workout-a')) ?? workouts[0];

  const medicalBlocked = preferences?.medicalClearanceRequired ?? false;

  const tasks: Array<{
    key: 'nutrition' | 'activity' | 'hydration' | 'habit';
    label: string;
    detail: string;
    checked: boolean;
  }> = [
    {
      key: 'nutrition',
      label: 'Alimentação',
      detail: dayData.nutritionTip,
      checked: dayTasks.nutrition,
    },
    {
      key: 'activity',
      label: 'Actividade física',
      detail: medicalBlocked
        ? 'Aguarde orientação médica antes de iniciar exercícios físicos.'
        : dayData.activityDescription,
      checked: dayTasks.activity,
    },
    {
      key: 'hydration',
      label: 'Hidratação',
      detail: dayData.hydrationGoal,
      checked: dayTasks.hydration,
    },
    {
      key: 'habit',
      label: 'Hábito saudável',
      detail: dayData.healthyHabit,
      checked: dayTasks.habit,
    },
  ];

  const handleOpenRecipe = () => {
    if (suggestedRecipe) {
      setSelectedRecipeId(suggestedRecipe.id);
    }
    navigate('nutrition');
  };

  const handleStartWorkout = () => {
    if (medicalBlocked) {
      navigate('workouts');
      return;
    }
    setActiveWorkoutId(nextWorkout.id);
    navigate('workouts');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Greeting */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display-heading text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            Olá, {currentUser?.firstName}! Vamos cuidar da sua saúde hoje?
          </h1>
          <p className="mt-1 text-sm text-[#666666]">
            Fase {dayData.phase} · {dayData.phaseName} · {dayData.title}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('plan')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C8102E] transition-colors hover:text-[#A90E27] whitespace-nowrap shrink-0"
        >
          <span>Ver os 20 dias</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Medical safety alert if applicable */}
      {medicalBlocked && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#C8102E]/30 bg-[#C8102E]/5 p-5">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#C8102E]" aria-hidden="true" />
          <div className="text-sm text-[#222222]">
            <p className="font-semibold text-[#A90E27]">Recomendação de avaliação médica ativa</p>
            <p className="mt-1 text-xs leading-relaxed text-[#444444]">
              Como indicou uma condição que requer orientação profissional, os treinos automáticos estão bloqueados até obter autorização médica. Continue a aproveitar as receitas equilibradas, dicas diárias e hábitos de hidratação.
            </p>
          </div>
        </div>
      )}

      {/* A. DAILY PROGRESS CARD */}
      <section className="rounded-2xl bg-[#111111] p-6 text-white sm:p-7">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-wider text-white/60 uppercase">
              Fase {dayData.phase} · {dayData.phaseName}
            </p>
            <h2 className="font-display-heading mt-1 text-4xl font-bold tracking-tight tabular-nums">
              Dia {currentDayNum} de 20
            </h2>
            <p className="mt-1.5 text-sm text-white/80">
              {dailyPct === 100
                ? 'Excelente trabalho! Cumpriu todas as tarefas de hoje.'
                : 'Está a construir bons hábitos!'}
            </p>
          </div>

          <div className="flex items-center gap-8 border-t border-white/10 pt-4 sm:border-t-0 sm:pt-0">
            <div>
              <p className="text-xs text-white/55">Dias concluídos</p>
              <p className="mt-0.5 font-mono text-2xl font-semibold tabular-nums text-white">
                {completedDaysCount}
                <span className="text-sm font-normal text-white/50">/20</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-white/55">Progresso de hoje</p>
              <p className="mt-0.5 font-mono text-2xl font-semibold tabular-nums text-[#C8102E]">
                {dailyPct}%
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-[#C8102E] transition-all duration-300"
              style={{ width: `${dailyPct}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-white/55">
            <span className="tabular-nums">{completedTasksCount} de 4 tarefas concluídas hoje</span>
            <span className="tabular-nums">Jornada total: {Math.round((completedDaysCount / 20) * 100)}%</span>
          </div>
        </div>
      </section>

      {/* Main grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* B. TODAY'S TASKS */}
        <section className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-7">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#111111]">Tarefas de hoje</h2>
            <span className="font-mono text-xs text-[#8A8A8A] tabular-nums">
              {completedTasksCount}/4
            </span>
          </div>

          <div className="divide-y divide-black/6">
            {tasks.map((task) => (
              <label
                key={task.key}
                className="flex cursor-pointer items-start gap-4 py-4 first:pt-1 last:pb-1"
              >
                <span className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
                  <input
                    type="checkbox"
                    checked={task.checked}
                    onChange={() => toggleTask(currentDayNum, task.key)}
                    className="peer sr-only"
                  />
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
                      task.checked
                        ? 'border-[#C8102E] bg-[#C8102E] text-white'
                        : 'border-black/25 bg-white hover:border-[#C8102E]'
                    }`}
                  >
                    {task.checked && <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />}
                  </span>
                </span>
                <span className="flex-1">
                  <span
                    className={`block text-sm font-semibold transition-colors ${
                      task.checked ? 'text-[#8A8A8A] line-through' : 'text-[#111111]'
                    }`}
                  >
                    {task.label}
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-[#666666]">
                    {task.detail}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </section>

        {/* Right column: Motivation + Next Workout */}
        <div className="space-y-6 lg:col-span-5">
          {/* C. DAILY MOTIVATION */}
          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold tracking-wider text-[#C8102E] uppercase">
              Motivação do dia
            </p>
            <p className="mt-2.5 text-base font-medium leading-relaxed text-[#111111]">
              “{motivation}”
            </p>
            {dailyTip && (
              <div className="mt-4 border-t border-black/8 pt-4">
                <p className="text-xs text-[#8A8A8A]">
                  Dica · {dailyTip.category}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#444444]">{dailyTip.content}</p>
              </div>
            )}
          </section>

          {/* D. NEXT WORKOUT */}
          <section className="rounded-2xl bg-[#1B1B1B] p-6 text-white">
            <p className="text-xs font-medium tracking-wider text-white/60 uppercase">
              Próximo treino
            </p>
            <h2 className="mt-2 text-lg font-semibold text-white">
              {nextWorkout.name}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-white/70">
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {preferences?.workoutDuration ?? nextWorkout.baseDurationMin} min
              </span>
              <span aria-hidden="true">·</span>
              <span>{preferences?.fitnessLevel ?? 'Iniciante'}</span>
              <span aria-hidden="true">·</span>
              <span>{nextWorkout.exercises.length} exercícios</span>
            </div>

            {medicalBlocked ? (
              <button
                type="button"
                onClick={() => navigate('workouts')}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Ver orientações de segurança
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStartWorkout}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#C8102E] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#A90E27]"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>Começar treino</span>
              </button>
            )}
          </section>
        </div>
      </div>

      {/* E. QUICK ACTIONS */}
      <section>
        <h2 className="mb-3 text-sm font-semibold text-[#555555]">Ações rápidas</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Ver receita do dia', icon: Utensils, onClick: handleOpenRecipe },
            { label: 'Começar treino', icon: Dumbbell, onClick: handleStartWorkout },
            { label: 'Registar cintura', icon: Ruler, onClick: () => navigate('progress') },
            { label: 'Ver progresso', icon: TrendingUp, onClick: () => navigate('progress') },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                type="button"
                onClick={action.onClick}
                className="flex flex-col items-start gap-3 rounded-xl bg-white p-4 text-left shadow-sm transition-colors hover:bg-[#111111] hover:text-white group"
              >
                <Icon
                  className="h-5 w-5 text-[#C8102E] transition-colors group-hover:text-white"
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold sm:text-sm">{action.label}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
