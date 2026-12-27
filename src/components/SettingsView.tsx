import { useState, type FormEvent } from 'react';
import { AlertTriangle, Shield } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isSupabaseConfigured } from '../lib/supabase';
import type { FitnessLevel, MainObjective, WorkoutDuration } from '../types';
import { ConfirmDialog } from './ui/ConfirmDialog';

const OBJECTIVES: MainObjective[] = [
  'Melhorar os hábitos alimentares.',
  'Fortalecer o abdómen.',
  'Melhorar a condição física.',
  'Cuidar melhor da cintura.',
];

export function SettingsView() {
  const {
    currentUser,
    preferences,
    updateFirstName,
    updatePreferences,
    logout,
    navigate,
  } = useApp();

  const [name, setName] = useState(currentUser?.firstName ?? '');
  const [heightCm, setHeightCm] = useState(String(preferences?.heightCm ?? 165));
  const [level, setLevel] = useState<FitnessLevel>(preferences?.fitnessLevel ?? 'Iniciante');
  const [duration, setDuration] = useState<WorkoutDuration>(preferences?.workoutDuration ?? 20);
  const [objective, setObjective] = useState<MainObjective>(
    preferences?.mainObjective ?? 'Cuidar melhor da cintura.',
  );
  const [restrictions, setRestrictions] = useState(preferences?.foodRestrictions ?? '');
  const [hideWaist, setHideWaist] = useState(preferences?.hideWaistNumbers ?? false);

  const [isPregnant, setIsPregnant] = useState(preferences?.medicalScreening.isPregnant ?? false);
  const [isPostpartum, setIsPostpartum] = useState(preferences?.medicalScreening.isPostpartum ?? false);
  const [isBreastfeeding, setIsBreastfeeding] = useState(
    preferences?.medicalScreening.isBreastfeeding ?? false,
  );
  const [hasMedicalCondition, setHasMedicalCondition] = useState(
    preferences?.medicalScreening.hasMedicalCondition ?? false,
  );
  const [confirmLogout, setConfirmLogout] = useState(false);

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim()) updateFirstName(name.trim());
    const h = Number(heightCm);
    updatePreferences({
      heightCm: Number.isFinite(h) && h >= 120 && h <= 230 ? h : preferences?.heightCm ?? 165,
      fitnessLevel: level,
      workoutDuration: duration,
      mainObjective: objective,
      foodRestrictions: restrictions.trim(),
      hideWaistNumbers: hideWaist,
      medicalScreening: {
        isPregnant,
        isPostpartum,
        isBreastfeeding,
        hasMedicalCondition,
        notes: preferences?.medicalScreening.notes ?? '',
      },
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display-heading text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
          Definições
        </h1>
        <p className="mt-1 text-sm text-[#666666]">
          Gira o seu perfil, preferências de treino, privacidade das medições e triagem de saúde.
        </p>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-6">
        {/* Account & Preferences */}
        <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-7">
          <h2 className="text-base font-semibold text-[#111111]">Perfil e preferências</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="st-name" className="mb-1.5 block text-xs font-semibold">
                Primeiro nome
              </label>
              <input
                id="st-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-black/15 px-3.5 py-2.5 text-sm focus:border-[#C8102E] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="st-email" className="mb-1.5 block text-xs font-semibold">
                E-mail da conta
              </label>
              <input
                id="st-email"
                type="email"
                disabled
                value={currentUser?.email ?? ''}
                className="w-full rounded-lg border border-black/10 bg-[#F3F1F1] px-3.5 py-2.5 text-sm text-[#666666]"
              />
            </div>

            <div>
              <label htmlFor="st-height" className="mb-1.5 block text-xs font-semibold">
                Altura (cm)
              </label>
              <input
                id="st-height"
                type="number"
                min={120}
                max={230}
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                className="w-full rounded-lg border border-black/15 px-3.5 py-2.5 text-sm tabular-nums focus:border-[#C8102E] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="st-level" className="mb-1.5 block text-xs font-semibold">
                Nível físico
              </label>
              <select
                id="st-level"
                value={level}
                onChange={(e) => setLevel(e.target.value as FitnessLevel)}
                className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm focus:border-[#C8102E] focus:outline-none"
              >
                <option value="Iniciante">Iniciante</option>
                <option value="Intermédio">Intermédio</option>
                <option value="Avançado">Avançado</option>
              </select>
            </div>

            <div>
              <label htmlFor="st-duration" className="mb-1.5 block text-xs font-semibold">
                Tempo disponível por treino
              </label>
              <select
                id="st-duration"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value) as WorkoutDuration)}
                className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm focus:border-[#C8102E] focus:outline-none"
              >
                <option value={10}>10 minutos</option>
                <option value={20}>20 minutos</option>
                <option value={30}>30 minutos</option>
              </select>
            </div>

            <div>
              <label htmlFor="st-objective" className="mb-1.5 block text-xs font-semibold">
                Objetivo principal
              </label>
              <select
                id="st-objective"
                value={objective}
                onChange={(e) => setObjective(e.target.value as MainObjective)}
                className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm focus:border-[#C8102E] focus:outline-none"
              >
                {OBJECTIVES.map((obj) => (
                  <option key={obj} value={obj}>
                    {obj}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="st-rest" className="mb-1.5 block text-xs font-semibold">
                Restrições alimentares
              </label>
              <input
                id="st-rest"
                type="text"
                value={restrictions}
                onChange={(e) => setRestrictions(e.target.value)}
                placeholder="Ex.: alergia a marisco..."
                className="w-full rounded-lg border border-black/15 px-3.5 py-2.5 text-sm focus:border-[#C8102E] focus:outline-none"
              />
            </div>
          </div>

          <label className="mt-5 flex cursor-pointer items-center gap-3 rounded-xl bg-[#F3F1F1] p-4">
            <input
              type="checkbox"
              checked={hideWaist}
              onChange={(e) => setHideWaist(e.target.checked)}
              className="h-4 w-4 accent-[#C8102E]"
            />
            <span className="text-sm text-[#111111]">
              Ocultar medidas numéricas da cintura e acompanhar apenas hábitos
            </span>
          </label>
        </section>

        {/* Medical Screening */}
        <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-7">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#C8102E]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-[#111111]">Triagem de segurança</h2>
              <p className="mt-0.5 text-xs text-[#666666]">
                Se marcar qualquer opção abaixo, os planos automáticos de exercícios ficam em pausa até obter autorização médica.
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {[
              { label: 'Gravidez atual', checked: isPregnant, onChange: setIsPregnant },
              { label: 'Pós-parto recente', checked: isPostpartum, onChange: setIsPostpartum },
              { label: 'A amamentar', checked: isBreastfeeding, onChange: setIsBreastfeeding },
              {
                label: 'Condição médica que requer orientação',
                checked: hasMedicalCondition,
                onChange: setHasMedicalCondition,
              },
            ].map((item) => (
              <label
                key={item.label}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-black/10 p-3.5 text-sm"
              >
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={(e) => item.onChange(e.target.checked)}
                  className="h-4 w-4 accent-[#C8102E]"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            className="rounded-lg bg-[#C8102E] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#A90E27]"
          >
            Guardar alterações
          </button>
        </div>
      </form>

      {/* Admin & Integration section */}
      <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-[#111111]">Conta e sincronização</h2>
            <p className="mt-1 text-xs text-[#666666]">
              {isSupabaseConfigured
                ? 'Ligação ao Supabase ativa.'
                : 'Armazenamento local persistente ativo. O esquema PostgreSQL completo está disponível em supabase/schema.sql para ligação futura.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {currentUser?.role === 'admin' && (
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#111111] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1B1B1B]"
              >
                <Shield className="h-4 w-4" aria-hidden="true" />
                <span>Abrir painel admin</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setConfirmLogout(true)}
              className="rounded-lg border border-black/15 px-4 py-2 text-xs font-semibold text-[#A90E27] hover:bg-[#C8102E]/5"
            >
              Terminar sessão
            </button>
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={confirmLogout}
        title="Terminar sessão?"
        description="O seu progresso, receitas guardadas e check-ins continuam guardados e estarão disponíveis assim que voltar a entrar."
        confirmLabel="Terminar sessão"
        cancelLabel="Cancelar"
        destructive
        onConfirm={() => {
          setConfirmLogout(false);
          logout();
        }}
        onCancel={() => setConfirmLogout(false)}
      />
    </div>
  );
}
