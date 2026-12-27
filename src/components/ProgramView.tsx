import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Droplets,
  Dumbbell,
  HeartHandshake,
  Play,
  Utensils,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PROGRAM_PHASES } from '../data/program';
import type { DailyTaskState } from '../types';

export function ProgramView() {
  const {
    programDays,
    progress,
    recipes,
    workouts,
    preferences,
    toggleTask,
    markDayCompleted,
    setCurrentProgramDay,
    setSelectedRecipeId,
    setActiveWorkoutId,
    navigate,
  } = useApp();

  const [selectedDayNum, setSelectedDayNum] = useState<number>(progress?.currentDay ?? 1);
  const selectedDay = programDays.find((d) => d.day === selectedDayNum) ?? programDays[0];
  const dayState: DailyTaskState = progress?.tasksByDay[selectedDayNum] ?? {
    nutrition: false,
    activity: false,
    hydration: false,
    habit: false,
    dayCompleted: false,
  };

  const completedCount = Object.values(progress?.tasksByDay ?? {}).filter((t) => t.dayCompleted).length;
  const linkedRecipe = recipes.find((r) => r.id === selectedDay.suggestedRecipeId);
  const linkedWorkout = selectedDay.suggestedWorkoutId
    ? workouts.find((w) => w.id === selectedDay.suggestedWorkoutId)
    : null;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display-heading text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            Meu plano de 20 dias
          </h1>
          <p className="mt-1 text-sm text-[#666666]">
            Se falhou um dia, continue com calma no dia seguinte — sem punição e sem dobrar treinos.
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-[#8A8A8A]">Total concluído</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-[#111111]">
            {completedCount}
            <span className="text-sm font-normal text-[#8A8A8A]">/20 dias</span>
          </p>
        </div>
      </div>

      {/* 4 Phases Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {PROGRAM_PHASES.map((phase) => {
          const daysInPhase = programDays.filter((d) => d.phase === phase.id);
          const doneInPhase = daysInPhase.filter((d) => progress?.tasksByDay[d.day]?.dayCompleted).length;
          return (
            <div key={phase.id} className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs text-[#8A8A8A]">
                <span className="font-semibold text-[#C8102E]">{phase.daysLabel}</span>
                <span className="font-mono tabular-nums">
                  {doneInPhase}/{daysInPhase.length}
                </span>
              </div>
              <h2 className="mt-1.5 text-lg font-semibold text-[#111111]">
                Fase {phase.id} — {phase.name}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#666666]">{phase.goal}</p>

              <div className="mt-4 grid grid-cols-5 gap-1.5">
                {daysInPhase.map((d) => {
                  const isDone = Boolean(progress?.tasksByDay[d.day]?.dayCompleted);
                  const isCurrent = progress?.currentDay === d.day;
                  const isSelected = selectedDayNum === d.day;
                  return (
                    <button
                      key={d.day}
                      type="button"
                      onClick={() => setSelectedDayNum(d.day)}
                      aria-label={`Abrir Dia ${d.day}`}
                      className={`flex h-9 items-center justify-center rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                        isSelected
                          ? 'bg-[#111111] text-white ring-2 ring-[#C8102E] ring-offset-1'
                          : isDone
                            ? 'bg-[#C8102E] text-white'
                            : isCurrent
                              ? 'border border-[#C8102E] bg-[#C8102E]/10 text-[#C8102E]'
                              : 'bg-[#F3F1F1] text-[#333333] hover:bg-black/10'
                      }`}
                    >
                      {d.day}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Day Details */}
      <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-black/8 pb-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium text-[#8A8A8A]">
              Fase {selectedDay.phase} · {selectedDay.phaseName}
              {selectedDay.isMeasurementDay ? ' · Dia de registo opcional' : ''}
            </p>
            <h2 className="font-display-heading mt-1 text-3xl font-bold text-[#111111]">
              Dia {selectedDay.day} — {selectedDay.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {progress?.currentDay !== selectedDay.day && (
              <button
                type="button"
                onClick={() => setCurrentProgramDay(selectedDay.day)}
                className="rounded-lg border border-black/15 px-4 py-2 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#F3F1F1] whitespace-nowrap shrink-0"
              >
                Definir como dia atual
              </button>
            )}
            <button
              type="button"
              onClick={() => markDayCompleted(selectedDay.day)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 ${
                dayState.dayCompleted
                  ? 'bg-[#111111] hover:bg-[#1B1B1B]'
                  : 'bg-[#C8102E] hover:bg-[#A90E27]'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{dayState.dayCompleted ? 'Dia concluído' : 'Marcar dia concluído'}</span>
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {/* Nutrition */}
          <div className="flex flex-col justify-between rounded-xl bg-[#F3F1F1] p-5">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#111111]">
                  <Utensils className="h-4 w-4 text-[#C8102E]" aria-hidden="true" />
                  <span>1. Recomendação alimentar</span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleTask(selectedDay.day, 'nutrition')}
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                    dayState.nutrition
                      ? 'border-[#C8102E] bg-[#C8102E] text-white'
                      : 'border-black/25 bg-white'
                  }`}
                  aria-label="Marcar alimentação como concluída"
                >
                  {dayState.nutrition && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#444444]">{selectedDay.nutritionTip}</p>
            </div>
            {linkedRecipe && (
              <button
                type="button"
                onClick={() => {
                  setSelectedRecipeId(linkedRecipe.id);
                  navigate('nutrition');
                }}
                className="mt-4 text-left text-xs font-semibold text-[#C8102E] hover:underline"
              >
                Ver receita sugerida: {linkedRecipe.name}
              </button>
            )}
          </div>

          {/* Physical activity */}
          <div className="flex flex-col justify-between rounded-xl bg-[#F3F1F1] p-5">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#111111]">
                  <Dumbbell className="h-4 w-4 text-[#C8102E]" aria-hidden="true" />
                  <span>2. Actividade física</span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleTask(selectedDay.day, 'activity')}
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                    dayState.activity
                      ? 'border-[#C8102E] bg-[#C8102E] text-white'
                      : 'border-black/25 bg-white'
                  }`}
                  aria-label="Marcar actividade física como concluída"
                >
                  {dayState.activity && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#444444]">
                {preferences?.medicalClearanceRequired
                  ? 'Consulte um profissional de saúde antes de iniciar os exercícios físicos sugeridos.'
                  : selectedDay.activityDescription}
              </p>
            </div>
            {linkedWorkout && !preferences?.medicalClearanceRequired && (
              <button
                type="button"
                onClick={() => {
                  setActiveWorkoutId(linkedWorkout.id);
                  navigate('workouts');
                }}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#C8102E] hover:underline"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Abrir {linkedWorkout.name}</span>
              </button>
            )}
          </div>

          {/* Hydration */}
          <div className="rounded-xl bg-[#F3F1F1] p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#111111]">
                <Droplets className="h-4 w-4 text-[#C8102E]" aria-hidden="true" />
                <span>3. Lembrete de hidratação</span>
              </div>
              <button
                type="button"
                onClick={() => toggleTask(selectedDay.day, 'hydration')}
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                  dayState.hydration
                    ? 'border-[#C8102E] bg-[#C8102E] text-white'
                    : 'border-black/25 bg-white'
                }`}
                aria-label="Marcar hidratação como concluída"
              >
                {dayState.hydration && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#444444]">{selectedDay.hydrationGoal}</p>
          </div>

          {/* Healthy habit */}
          <div className="rounded-xl bg-[#F3F1F1] p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#111111]">
                <HeartHandshake className="h-4 w-4 text-[#C8102E]" aria-hidden="true" />
                <span>4. Hábito saudável</span>
              </div>
              <button
                type="button"
                onClick={() => toggleTask(selectedDay.day, 'habit')}
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                  dayState.habit
                    ? 'border-[#C8102E] bg-[#C8102E] text-white'
                    : 'border-black/25 bg-white'
                }`}
                aria-label="Marcar hábito saudável como concluído"
              >
                {dayState.habit && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#444444]">{selectedDay.healthyHabit}</p>
            {selectedDay.isMeasurementDay && (
              <button
                type="button"
                onClick={() => navigate('progress')}
                className="mt-4 text-xs font-semibold text-[#C8102E] hover:underline"
              >
                Ir para registo de evolução (Dia {selectedDay.day})
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
