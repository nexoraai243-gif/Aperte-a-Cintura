import { useState } from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { FitnessLevel, GenderOption, MainObjective, WorkoutDuration } from '../types';

const OBJECTIVES: MainObjective[] = [
  'Melhorar os hábitos alimentares.',
  'Fortalecer o abdómen.',
  'Melhorar a condição física.',
  'Cuidar melhor da cintura.',
];

const DIETARY_OPTIONS = [
  'Sem restrições',
  'Prefiro peixe',
  'Mais refeições vegetarianas',
  'Pouco laticínio',
  'Evitar glúten',
  'Evitar açúcares líquidos',
];

export function OnboardingFlow() {
  const { currentUser, completeOnboarding, logout } = useApp();
  const [step, setStep] = useState(1);

  const [firstName, setFirstName] = useState(currentUser?.firstName ?? '');
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [gender, setGender] = useState<GenderOption>('');
  const [heightCm, setHeightCm] = useState('165');
  const [initialWaistCm, setInitialWaistCm] = useState('');
  const [fitnessLevel, setFitnessLevel] = useState<FitnessLevel>('Iniciante');
  const [mainObjective, setMainObjective] = useState<MainObjective>('Cuidar melhor da cintura.');
  const [workoutDuration, setWorkoutDuration] = useState<WorkoutDuration>(20);
  const [dietaryPreferences, setDietaryPreferences] = useState<string[]>([]);
  const [foodRestrictions, setFoodRestrictions] = useState('');

  const [isPregnant, setIsPregnant] = useState(false);
  const [isPostpartum, setIsPostpartum] = useState(false);
  const [isBreastfeeding, setIsBreastfeeding] = useState(false);
  const [hasMedicalCondition, setHasMedicalCondition] = useState(false);
  const [medicalNotes, setMedicalNotes] = useState('');
  const [error, setError] = useState('');

  const medicalRisk = isPregnant || isPostpartum || isBreastfeeding || hasMedicalCondition;
  const totalSteps = 4;

  const toggleDiet = (option: string) => {
    setDietaryPreferences((prev) =>
      prev.includes(option) ? prev.filter((item) => item !== option) : [...prev, option],
    );
  };

  const handleNext = () => {
    setError('');
    if (step === 1) {
      if (!firstName.trim()) {
        setError('Indique o seu primeiro nome para personalizarmos a experiência.');
        return;
      }
      if (!ageConfirmed) {
        setError('Esta plataforma destina-se a adultos com 18 anos ou mais.');
        return;
      }
      const h = Number(heightCm);
      if (!Number.isFinite(h) || h < 120 || h > 230) {
        setError('Introduza uma altura válida em centímetros (entre 120 e 230 cm).');
        return;
      }
      if (initialWaistCm.trim()) {
        const w = Number(initialWaistCm);
        if (!Number.isFinite(w) || w < 45 || w > 200) {
          setError('A medida da cintura parece inválida. Deixe em branco se preferir registar depois.');
          return;
        }
      }
    }
    setStep((s) => Math.min(totalSteps, s + 1));
  };

  const handleFinish = () => {
    completeOnboarding(firstName.trim(), {
      ageConfirmed,
      gender,
      heightCm: Number(heightCm) || 165,
      initialWaistCm: initialWaistCm.trim() ? Number(initialWaistCm) : null,
      fitnessLevel,
      mainObjective,
      workoutDuration,
      dietaryPreferences,
      foodRestrictions: foodRestrictions.trim(),
      medicalScreening: {
        isPregnant,
        isPostpartum,
        isBreastfeeding,
        hasMedicalCondition,
        notes: medicalNotes.trim(),
      },
      medicalClearanceRequired: medicalRisk,
      hideWaistNumbers: false,
    });
  };

  return (
    <div className="min-h-screen bg-[#111111] px-4 py-10 text-[#111111] sm:px-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 flex items-center justify-between text-white">
          <span className="font-display-heading text-lg font-bold tracking-wider">APERTE A CINTURA</span>
          <button
            type="button"
            onClick={logout}
            className="text-xs text-white/65 transition-colors hover:text-white"
          >
            Terminar sessão
          </button>
        </div>

        {/* Progress indicator */}
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between text-xs text-white/75">
            <span>Personalização do plano</span>
            <span className="font-mono tabular-nums">
              Passo {step} de {totalSteps}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-[#C8102E] transition-all duration-300"
              style={{ width: `${(step / totalSteps) * 100}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-xl sm:p-8 animate-fade-in">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h1 className="font-display-heading text-3xl font-bold tracking-tight text-[#111111]">
                  Vamos conhecer o seu ponto de partida
                </h1>
                <p className="mt-1.5 text-sm text-[#666666]">
                  Estes dados ficam privados e ajudam a adaptar as orientações diárias.
                </p>
              </div>

              <div>
                <label htmlFor="ob-name" className="mb-1.5 block text-xs font-semibold">
                  1. Primeiro nome
                </label>
                <input
                  id="ob-name"
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full rounded-lg border border-black/15 px-3.5 py-2.5 text-sm focus:border-[#C8102E] focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-black/10 bg-[#F3F1F1] p-4">
                <input
                  type="checkbox"
                  checked={ageConfirmed}
                  onChange={(e) => setAgeConfirmed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#C8102E]"
                />
                <span className="text-sm text-[#111111]">
                  <strong>2. Confirmo que tenho 18 anos ou mais.</strong>
                  <span className="mt-0.5 block text-xs text-[#666666]">
                    O programa foi desenhado para adultos saudáveis.
                  </span>
                </span>
              </label>

              <div>
                <span className="mb-1.5 block text-xs font-semibold">3. Género (opcional)</span>
                <div className="grid grid-cols-3 gap-2">
                  {(['Feminino', 'Masculino', 'Prefiro não dizer'] as GenderOption[]).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setGender(opt)}
                      className={`rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors ${
                        gender === opt
                          ? 'border-[#C8102E] bg-[#C8102E]/5 text-[#C8102E]'
                          : 'border-black/10 text-[#444444] hover:bg-[#F3F1F1]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ob-height" className="mb-1.5 block text-xs font-semibold">
                    4. Altura (cm)
                  </label>
                  <input
                    id="ob-height"
                    type="number"
                    min={120}
                    max={230}
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    className="w-full rounded-lg border border-black/15 px-3.5 py-2.5 text-sm tabular-nums focus:border-[#C8102E] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="ob-waist" className="mb-1.5 block text-xs font-semibold">
                    5. Cintura atual em cm (opcional)
                  </label>
                  <input
                    id="ob-waist"
                    type="number"
                    min={45}
                    max={200}
                    step="0.5"
                    placeholder="Pode deixar em branco"
                    value={initialWaistCm}
                    onChange={(e) => setInitialWaistCm(e.target.value)}
                    className="w-full rounded-lg border border-black/15 px-3.5 py-2.5 text-sm tabular-nums focus:border-[#C8102E] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display-heading text-3xl font-bold tracking-tight text-[#111111]">
                  O seu ritmo de treino e objetivo
                </h1>
                <p className="mt-1.5 text-sm text-[#666666]">
                  Pode ajustar qualquer uma destas opções mais tarde nas definições.
                </p>
              </div>

              <div>
                <span className="mb-2 block text-xs font-semibold">6. Experiência com exercício físico</span>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {(['Iniciante', 'Intermédio', 'Avançado'] as FitnessLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setFitnessLevel(lvl)}
                      className={`rounded-xl border p-4 text-left transition-colors ${
                        fitnessLevel === lvl
                          ? 'border-[#C8102E] bg-[#C8102E]/5'
                          : 'border-black/10 hover:bg-[#F3F1F1]'
                      }`}
                    >
                      <span className="block text-sm font-semibold text-[#111111]">{lvl}</span>
                      <span className="mt-1 block text-xs text-[#666666]">
                        {lvl === 'Iniciante'
                          ? 'A começar ou a retomar'
                          : lvl === 'Intermédio'
                            ? 'Treino ocasional'
                            : 'Boa base física'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-2 block text-xs font-semibold">7. Objetivo principal</span>
                <div className="space-y-2">
                  {OBJECTIVES.map((obj) => (
                    <button
                      key={obj}
                      type="button"
                      onClick={() => setMainObjective(obj)}
                      className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${
                        mainObjective === obj
                          ? 'border-[#C8102E] bg-[#C8102E]/5 text-[#111111]'
                          : 'border-black/10 text-[#333333] hover:bg-[#F3F1F1]'
                      }`}
                    >
                      <span>{obj}</span>
                      {mainObjective === obj && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C8102E]" aria-hidden="true" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-2 block text-xs font-semibold">8. Tempo disponível por treino</span>
                <div className="grid grid-cols-3 gap-2.5">
                  {([10, 20, 30] as WorkoutDuration[]).map((min) => (
                    <button
                      key={min}
                      type="button"
                      onClick={() => setWorkoutDuration(min)}
                      className={`rounded-xl border py-3 text-center text-sm font-semibold tabular-nums transition-colors ${
                        workoutDuration === min
                          ? 'border-[#C8102E] bg-[#C8102E] text-white'
                          : 'border-black/10 text-[#111111] hover:bg-[#F3F1F1]'
                      }`}
                    >
                      {min} min
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h1 className="font-display-heading text-3xl font-bold tracking-tight text-[#111111]">
                  Preferências e restrições alimentares
                </h1>
                <p className="mt-1.5 text-sm text-[#666666]">
                  9. Selecione o que faz mais sentido para a sua cozinha e rotina diária.
                </p>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {DIETARY_OPTIONS.map((opt) => {
                  const active = dietaryPreferences.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleDiet(opt)}
                      className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${
                        active
                          ? 'border-[#C8102E] bg-[#C8102E]/5 text-[#C8102E]'
                          : 'border-black/10 text-[#333333] hover:bg-[#F3F1F1]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              <div>
                <label htmlFor="ob-restrictions" className="mb-1.5 block text-xs font-semibold">
                  Outras restrições ou alergias alimentares (opcional)
                </label>
                <textarea
                  id="ob-restrictions"
                  rows={3}
                  value={foodRestrictions}
                  onChange={(e) => setFoodRestrictions(e.target.value)}
                  placeholder="Ex.: alergia a marisco, não como ginguba..."
                  className="w-full rounded-lg border border-black/15 px-3.5 py-2.5 text-sm focus:border-[#C8102E] focus:outline-none"
                />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h1 className="font-display-heading text-3xl font-bold tracking-tight text-[#111111]">
                  Triagem rápida de segurança
                </h1>
                <p className="mt-1.5 text-sm text-[#666666]">
                  A sua saúde vem sempre em primeiro lugar. Assinale se alguma das situações abaixo se aplica a si atualmente.
                </p>
              </div>

              <div className="space-y-2.5">
                {[
                  { label: 'Estou grávida atualmente', checked: isPregnant, onChange: setIsPregnant },
                  { label: 'Estive em pós-parto recentemente', checked: isPostpartum, onChange: setIsPostpartum },
                  { label: 'Estou a amamentar', checked: isBreastfeeding, onChange: setIsBreastfeeding },
                  {
                    label: 'Tenho uma condição médica, lesão ou dor que exige orientação profissional',
                    checked: hasMedicalCondition,
                    onChange: setHasMedicalCondition,
                  },
                ].map((item) => (
                  <label
                    key={item.label}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors ${
                      item.checked ? 'border-[#C8102E] bg-[#C8102E]/5' : 'border-black/10 hover:bg-[#F3F1F1]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={(e) => item.onChange(e.target.checked)}
                      className="h-4 w-4 accent-[#C8102E]"
                    />
                    <span className="text-sm font-medium text-[#111111]">{item.label}</span>
                  </label>
                ))}
              </div>

              {medicalRisk ? (
                <div className="rounded-xl border border-[#C8102E]/30 bg-[#C8102E]/5 p-5">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#C8102E]" aria-hidden="true" />
                    <div className="space-y-2">
                      <h2 className="text-sm font-semibold text-[#A90E27]">
                        Aviso importante de segurança
                      </h2>
                      <p className="text-xs leading-relaxed text-[#333333]">
                        Porque indicou uma situação que merece cuidado especial, <strong>não vamos gerar automaticamente um plano de exercícios físicos</strong>. Recomendamos que procure orientação médica ou de um profissional de saúde qualificado antes de iniciar qualquer rotina de treinos.
                      </p>
                      <p className="text-xs leading-relaxed text-[#555555]">
                        Ainda pode explorar as dicas educativas, receitas equilibradas e hábitos de hidratação e descanso ao seu ritmo.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-[#F3F1F1] p-4 text-xs leading-relaxed text-[#555555]">
                  Excelente! Lembre-se sempre de parar qualquer exercício se sentir dor aguda, tonturas ou desconforto fora do habitual.
                </div>
              )}

              <div>
                <label htmlFor="ob-notes" className="mb-1.5 block text-xs font-semibold">
                  Observações adicionais (opcional)
                </label>
                <input
                  id="ob-notes"
                  type="text"
                  value={medicalNotes}
                  onChange={(e) => setMedicalNotes(e.target.value)}
                  placeholder="Algo que queira lembrar no seu perfil"
                  className="w-full rounded-lg border border-black/15 px-3.5 py-2.5 text-sm focus:border-[#C8102E] focus:outline-none"
                />
              </div>
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-lg border border-[#C8102E]/25 bg-[#C8102E]/5 px-3.5 py-2.5 text-xs font-medium text-[#A90E27]">
              {error}
            </div>
          )}

          <div className="mt-8 flex items-center justify-between gap-4 border-t border-black/10 pt-5">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setStep((s) => s - 1);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-black/15 px-4 py-2.5 text-sm font-medium text-[#111111] transition-colors hover:bg-[#F3F1F1]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Anterior
              </button>
            ) : (
              <span />
            )}

            {step < totalSteps ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#C8102E] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#A90E27]"
              >
                <span>Seguinte</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#C8102E] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#A90E27]"
              >
                <span>Entrar no meu painel</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
