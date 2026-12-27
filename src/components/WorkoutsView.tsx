import { useState, useEffect, useCallback } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { FitnessLevel, WorkoutPlan } from '../types';
import { ExerciseSvg } from './ui/ExerciseSvg';
import { SafeImage } from './ui/SafeImage';

export function WorkoutsView() {
  const {
    workouts,
    preferences,
    progress,
    workoutHistory,
    activeWorkoutId,
    setActiveWorkoutId,
    updatePreferences,
    recordWorkout,
  } = useApp();

  const [level, setLevel] = useState<FitnessLevel>(preferences?.fitnessLevel ?? 'Iniciante');
  const [playerWorkout, setPlayerWorkout] = useState<WorkoutPlan | null>(null);
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [isRest, setIsRest] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(35);
  const [isRunning, setIsRunning] = useState(false);
  const [showMod, setShowMod] = useState(level === 'Iniciante');
  const [elapsedTotal, setElapsedTotal] = useState(0);

  const medicalBlocked = preferences?.medicalClearanceRequired ?? false;

  const startWorkout = useCallback(
    (plan: WorkoutPlan) => {
      if (medicalBlocked) return;
      const firstSpec = plan.exercises[0].levels[level];
      setPlayerWorkout(plan);
      setExerciseIdx(0);
      setIsRest(false);
      setSecondsLeft(firstSpec.durationSec ?? 35);
      setElapsedTotal(0);
      setShowMod(level === 'Iniciante');
      setIsRunning(true);
    },
    [level, medicalBlocked],
  );

  // Sync if opened directly from dashboard/program quick link
  useEffect(() => {
    if (activeWorkoutId && !medicalBlocked) {
      const target = workouts.find((w) => w.id === activeWorkoutId);
      if (target) {
        startWorkout(target);
      }
      setActiveWorkoutId(null);
    }
  }, [activeWorkoutId, medicalBlocked, workouts, startWorkout, setActiveWorkoutId]);

  const handleFinishWorkout = useCallback(() => {
    if (!playerWorkout) return;
    recordWorkout({
      workoutId: playerWorkout.id,
      workoutName: playerWorkout.name,
      level,
      durationSec: Math.max(elapsedTotal, 60),
      completedExercises: exerciseIdx + 1,
      totalExercises: playerWorkout.exercises.length,
      programDay: progress?.currentDay ?? 1,
    });
    setIsRunning(false);
    setPlayerWorkout(null);
  }, [playerWorkout, level, elapsedTotal, exerciseIdx, progress?.currentDay, recordWorkout]);

  // Countdown timer
  useEffect(() => {
    if (!playerWorkout || !isRunning) return;
    const timer = window.setInterval(() => {
      setElapsedTotal((t) => t + 1);
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        const currentEx = playerWorkout.exercises[exerciseIdx];
        const spec = currentEx.levels[level];
        if (!isRest) {
          // Move to rest before next exercise
          if (exerciseIdx < playerWorkout.exercises.length - 1) {
            setIsRest(true);
            return spec.restSec;
          }
          setIsRunning(false);
          return 0;
        }
        // Rest complete -> move to next exercise
        const nextIdx = exerciseIdx + 1;
        if (nextIdx < playerWorkout.exercises.length) {
          setExerciseIdx(nextIdx);
          setIsRest(false);
          return playerWorkout.exercises[nextIdx].levels[level].durationSec ?? 35;
        }
        setIsRunning(false);
        return 0;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playerWorkout, isRunning, exerciseIdx, isRest, level]);

  const handleLevelChange = (nextLevel: FitnessLevel) => {
    setLevel(nextLevel);
    updatePreferences({ fitnessLevel: nextLevel });
  };

  const handleNextExercise = () => {
    if (!playerWorkout) return;
    const nextIdx = exerciseIdx + 1;
    if (nextIdx < playerWorkout.exercises.length) {
      setExerciseIdx(nextIdx);
      setIsRest(false);
      setSecondsLeft(playerWorkout.exercises[nextIdx].levels[level].durationSec ?? 35);
    } else {
      handleFinishWorkout();
    }
  };

  const handlePrevExercise = () => {
    if (!playerWorkout || exerciseIdx === 0) return;
    const prevIdx = exerciseIdx - 1;
    setExerciseIdx(prevIdx);
    setIsRest(false);
    setSecondsLeft(playerWorkout.exercises[prevIdx].levels[level].durationSec ?? 35);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display-heading text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            Exercícios em casa
          </h1>
          <p className="mt-1 text-sm text-[#666666]">
            Sem equipamento obrigatório. Nunca treine com dor aguda e use as adaptações sempre que precisar.
          </p>
        </div>

        {/* Level segmented control */}
        <div className="flex items-center gap-1 rounded-lg bg-white p-1 shadow-sm self-start shrink-0">
          {(['Iniciante', 'Intermédio', 'Avançado'] as FitnessLevel[]).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => handleLevelChange(lvl)}
              className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                level === lvl ? 'bg-[#C8102E] text-white' : 'text-[#555555] hover:bg-[#F3F1F1] hover:text-[#111111]'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Medical clearance notice */}
      {medicalBlocked && (
        <section className="rounded-2xl border border-[#C8102E]/35 bg-white p-6 shadow-sm">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-[#C8102E]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-[#A90E27]">
                Plano de exercícios em pausa por segurança
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#444444]">
                No seu questionário inicial indicou gravidez, pós-parto recente, amamentação ou uma condição médica que exige avaliação profissional. Por sua segurança, não disponibilizamos o início automático dos treinos até obter autorização de um médico ou profissional de saúde.
              </p>
              <p className="mt-2 text-xs text-[#666666]">
                Caso a sua situação tenha mudado ou já possua liberação médica, pode atualizar o seu estado na área de Definições.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Honest health education note */}
      <div className="flex items-start gap-3 rounded-xl bg-[#111111] px-5 py-4 text-xs leading-relaxed text-white/80">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#C8102E]" aria-hidden="true" />
        <p>
          Lembrete importante: exercícios abdominais fortalecem o centro do corpo e a postura, mas não queimam gordura localizada apenas na barriga. O progresso global depende de alimentação, movimento, sono, genética e consistência.
        </p>
      </div>

      {/* Workout A, B, C cards */}
      <div className="space-y-6">
        {workouts.map((plan) => (
          <article key={plan.id} className="overflow-hidden rounded-2xl bg-white shadow-sm">
            <div className="grid lg:grid-cols-12">
              <div className="relative lg:col-span-4">
                <SafeImage
                  src={plan.image}
                  alt={plan.name}
                  fallbackType="fitness"
                  fallbackTitle={plan.name}
                  className="h-56 w-full object-cover lg:h-full"
                />
              </div>
              <div className="p-6 lg:col-span-8">
                <div className="flex flex-col justify-between gap-4 border-b border-black/8 pb-4 sm:flex-row sm:items-start">
                  <div>
                    <p className="text-xs text-[#8A8A8A]">
                      Treino {plan.code} · {plan.focus} ·{' '}
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="inline h-3 w-3" aria-hidden="true" />
                        ~{plan.baseDurationMin} min
                      </span>
                    </p>
                    <h2 className="font-display-heading mt-1 text-2xl font-bold text-[#111111] sm:text-3xl">
                      {plan.name.replace(/^Treino [ABC] — /, '')}
                    </h2>
                    <p className="mt-1 text-sm text-[#555555]">{plan.subtitle}</p>
                  </div>

                  <button
                    type="button"
                    disabled={medicalBlocked}
                    onClick={() => startWorkout(plan)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C8102E] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#A90E27] disabled:cursor-not-allowed disabled:bg-[#8A8A8A] whitespace-nowrap shrink-0"
                  >
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>{medicalBlocked ? 'Requer liberação médica' : `Iniciar (${level})`}</span>
                  </button>
                </div>

                {/* Exercise preview list */}
                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  {plan.exercises.map((ex, i) => {
                    const spec = ex.levels[level];
                    return (
                      <div key={ex.id} className="rounded-xl bg-[#F3F1F1] p-3">
                        <div className="mb-2 overflow-hidden rounded-lg bg-[#111111]">
                          <ExerciseSvg svgKey={ex.svgKey} className="h-16 w-full" />
                        </div>
                        <p className="text-[11px] font-semibold text-[#111111] leading-snug">
                          {i + 1}. {ex.name}
                        </p>
                        <p className="mt-1 text-[10px] text-[#666666]">{spec.repsLabel}</p>
                        <p className="mt-0.5 text-[10px] text-[#8A8A8A] tabular-nums">
                          Pausa: {spec.restSec} s
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Recent history */}
      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-[#111111]">Histórico de treinos</h2>
        {workoutHistory.length === 0 ? (
          <p className="mt-2 text-sm text-[#666666]">
            Ainda não concluiu nenhum treino. Quando terminar um circuito, o registo aparecerá aqui.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-black/8 text-xs text-[#8A8A8A]">
                  <th className="py-2.5 pr-4 font-medium">Treino</th>
                  <th className="py-2.5 pr-4 font-medium">Nível</th>
                  <th className="py-2.5 pr-4 font-medium">Dia</th>
                  <th className="py-2.5 pr-4 font-medium">Duração</th>
                  <th className="py-2.5 font-medium">Data</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/6">
                {workoutHistory.slice(0, 8).map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-3 pr-4 font-medium text-[#111111]">{entry.workoutName}</td>
                    <td className="py-3 pr-4 text-xs text-[#666666]">{entry.level}</td>
                    <td className="py-3 pr-4 text-xs tabular-nums text-[#666666]">Dia {entry.programDay}</td>
                    <td className="py-3 pr-4 text-xs font-mono tabular-nums text-[#444444]">
                      {Math.round(entry.durationSec / 60)} min
                    </td>
                    <td className="py-3 text-xs tabular-nums text-[#8A8A8A]">
                      {new Date(entry.completedAt).toLocaleDateString('pt-AO')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Interactive Full-Screen Workout Player */}
      {playerWorkout && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-[#111111] text-white"
          role="dialog"
          aria-modal="true"
          aria-label="Reprodutor de treino"
        >
          {/* Player header */}
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <div>
              <p className="text-xs text-white/60">
                {playerWorkout.name} · {level}
              </p>
              <p className="text-xs font-mono tabular-nums text-[#C8102E]">
                Exercício {exerciseIdx + 1} de {playerWorkout.exercises.length}
                {isRest ? ' · Pausa' : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setPlayerWorkout(null);
              }}
              aria-label="Sair do treino"
              className="rounded-lg p-2 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Progress strip */}
          <div className="h-1 w-full bg-white/10">
            <div
              className="h-full bg-[#C8102E] transition-all duration-300"
              style={{
                width: `${((exerciseIdx + (isRest ? 0.5 : 0)) / playerWorkout.exercises.length) * 100}%`,
              }}
            />
          </div>

          {/* Player body */}
          <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center overflow-y-auto px-5 py-6">
            {(() => {
              const ex = playerWorkout.exercises[exerciseIdx];
              const spec = ex.levels[level];
              return (
                <div className="space-y-6">
                  <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#1B1B1B]">
                    {ex.image && !isRest ? (
                      <SafeImage
                        src={ex.image}
                        alt={ex.name}
                        fallbackType="fitness"
                        className="h-52 w-full object-cover sm:h-64"
                      />
                    ) : (
                      <ExerciseSvg svgKey={ex.svgKey} className="h-44 w-full sm:h-56" />
                    )}
                  </div>

                  <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                    <div>
                      <h2 className="font-display-heading text-4xl font-bold tracking-tight text-white">
                        {isRest ? 'Descanse e respire' : ex.name}
                      </h2>
                      <p className="mt-1 text-sm text-white/70">
                        {isRest
                          ? `Próximo: ${playerWorkout.exercises[exerciseIdx + 1]?.name ?? 'Conclusão'}`
                          : spec.repsLabel}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono text-5xl font-semibold tabular-nums text-[#C8102E] sm:text-6xl">
                        {formatTimer(secondsLeft)}
                      </span>
                    </div>
                  </div>

                  {!isRest && (
                    <div className="space-y-3 rounded-2xl border border-white/10 bg-[#1B1B1B] p-5">
                      <p className="text-sm leading-relaxed text-white/85">{ex.instructions}</p>

                      <button
                        type="button"
                        onClick={() => setShowMod((m) => !m)}
                        className="text-xs font-semibold text-[#C8102E] underline underline-offset-4"
                      >
                        {showMod ? 'Ocultar adaptação iniciante' : 'Ver adaptação iniciante'}
                      </button>
                      {showMod && (
                        <p className="text-xs leading-relaxed text-white/75">
                          <strong>Adaptação:</strong> {ex.modification}
                        </p>
                      )}

                      <p className="border-t border-white/10 pt-3 text-xs text-white/60">
                        <strong>Segurança:</strong> {ex.safetyTip} Pare se sentir dor.
                      </p>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Player controls */}
          <div className="border-t border-white/10 bg-[#1B1B1B] px-5 py-4">
            <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrevExercise}
                  disabled={exerciseIdx === 0}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-2.5 text-xs font-semibold text-white hover:bg-white/10 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Anterior
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const spec = playerWorkout.exercises[exerciseIdx].levels[level];
                    setSecondsLeft(isRest ? spec.restSec : spec.durationSec ?? 35);
                  }}
                  aria-label="Reiniciar temporizador"
                  className="rounded-lg border border-white/15 p-2.5 text-white/80 hover:bg-white/10"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsRunning((r) => !r)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#C8102E] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#A90E27]"
              >
                {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                <span>{isRunning ? 'Pausar' : 'Retomar'}</span>
              </button>

              <div className="flex items-center gap-2">
                {exerciseIdx < playerWorkout.exercises.length - 1 ? (
                  <button
                    type="button"
                    onClick={handleNextExercise}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
                  >
                    <span>Próximo exercício</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleFinishWorkout}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2.5 text-xs font-semibold text-[#111111] hover:bg-[#F3F1F1]"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[#C8102E]" />
                    <span>Concluir treino</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
