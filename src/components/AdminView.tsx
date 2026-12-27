import { useState, type FormEvent } from 'react';
import { Lock, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { generateId } from '../lib/storage';
import type { DailyTip, Recipe, RecipeCategory, TipCategory } from '../types';
import { ConfirmDialog } from './ui/ConfirmDialog';

type AdminTab = 'resumo' | 'receitas' | 'treinos' | 'dicas' | 'programa';

export function AdminView() {
  const {
    currentUser,
    adminStats,
    recipes,
    workouts,
    tips,
    programDays,
    saveRecipeAdmin,
    deleteRecipeAdmin,
    saveTipAdmin,
    deleteTipAdmin,
    updateProgramDayAdmin,
    updateWorkoutAdmin,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('resumo');
  const [deleteTarget, setDeleteTarget] = useState<{ kind: 'recipe' | 'tip'; id: string; label: string } | null>(
    null,
  );

  // New recipe form
  const [recName, setRecName] = useState('');
  const [recCat, setRecCat] = useState<RecipeCategory>('Almoço e Jantar');
  const [recTime, setRecTime] = useState('25');
  const [recSummary, setRecSummary] = useState('');

  // New tip form
  const [tipTitle, setTipTitle] = useState('');
  const [tipCat, setTipCat] = useState<TipCategory>('Nutrição');
  const [tipContent, setTipContent] = useState('');
  const [tipStep, setTipStep] = useState('');

  // Program day editor
  const [editDayNum, setEditDayNum] = useState(1);
  const selectedDay = programDays.find((d) => d.day === editDayNum) ?? programDays[0];
  const [dayTitle, setDayTitle] = useState(selectedDay.title);
  const [dayNutrition, setDayNutrition] = useState(selectedDay.nutritionTip);
  const [dayHabit, setDayHabit] = useState(selectedDay.healthyHabit);

  // Workout subtitle editor
  const [editWorkoutId, setEditWorkoutId] = useState<'workout-a' | 'workout-b' | 'workout-c'>('workout-a');
  const selectedWorkout = workouts.find((w) => w.id === editWorkoutId) ?? workouts[0];
  const [wkSubtitle, setWkSubtitle] = useState(selectedWorkout.subtitle);
  const [wkDuration, setWkDuration] = useState(String(selectedWorkout.baseDurationMin));

  if (currentUser?.role !== 'admin') {
    return (
      <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
        <Lock className="mx-auto h-8 w-8 text-[#C8102E]" aria-hidden="true" />
        <h1 className="mt-3 text-lg font-semibold text-[#111111]">Área protegida</h1>
        <p className="mt-1 text-sm text-[#666666]">
          Apenas administradores autorizados podem gerir o catálogo da plataforma.
        </p>
      </div>
    );
  }

  const handleAddRecipe = (e: FormEvent) => {
    e.preventDefault();
    if (!recName.trim() || !recSummary.trim()) return;
    const recipe: Recipe = {
      id: generateId('rec'),
      name: recName.trim(),
      category: recCat,
      prepTimeMin: Number(recTime) || 20,
      accentTone: '#C8102E',
      summary: recSummary.trim(),
      ingredients: ['Alimentos frescos locais ajustados à sua porção'],
      steps: ['Prepare os ingredientes e cozinhe com moderação no óleo e sal.'],
      portionGuidance: 'Siga a regra do prato 50-25-25.',
      nutritionalTips: 'Combine sempre com vegetais frescos e água.',
      localHighlights: ['Angola', 'Equilibrado'],
    };
    saveRecipeAdmin(recipe);
    setRecName('');
    setRecSummary('');
  };

  const handleAddTip = (e: FormEvent) => {
    e.preventDefault();
    if (!tipTitle.trim() || !tipContent.trim()) return;
    const tip: DailyTip = {
      id: generateId('tip'),
      category: tipCat,
      title: tipTitle.trim(),
      content: tipContent.trim(),
      practicalStep: tipStep.trim() || 'Aplique este pequeno passo hoje.',
    };
    saveTipAdmin(tip);
    setTipTitle('');
    setTipContent('');
    setTipStep('');
  };

  const handleSelectProgramDay = (num: number) => {
    setEditDayNum(num);
    const d = programDays.find((x) => x.day === num);
    if (d) {
      setDayTitle(d.title);
      setDayNutrition(d.nutritionTip);
      setDayHabit(d.healthyHabit);
    }
  };

  const handleSaveProgramDay = (e: FormEvent) => {
    e.preventDefault();
    updateProgramDayAdmin({
      ...selectedDay,
      title: dayTitle.trim() || selectedDay.title,
      nutritionTip: dayNutrition.trim() || selectedDay.nutritionTip,
      healthyHabit: dayHabit.trim() || selectedDay.healthyHabit,
    });
  };

  const handleSaveWorkout = (e: FormEvent) => {
    e.preventDefault();
    updateWorkoutAdmin({
      ...selectedWorkout,
      subtitle: wkSubtitle.trim() || selectedWorkout.subtitle,
      baseDurationMin: Number(wkDuration) || selectedWorkout.baseDurationMin,
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display-heading text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
          Painel de administração
        </h1>
        <p className="mt-1 text-sm text-[#666666]">
          Estatísticas reais de utilização e gestão de receitas, treinos, dicas e programa de 20 dias.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-white p-1 shadow-sm hide-scrollbar">
        {(
          [
            { id: 'resumo', label: 'Estatísticas' },
            { id: 'receitas', label: `Receitas (${recipes.length})` },
            { id: 'treinos', label: `Treinos (${workouts.length})` },
            { id: 'dicas', label: `Dicas (${tips.length})` },
            { id: 'programa', label: 'Programa (20 dias)' },
          ] as Array<{ id: AdminTab; label: string }>
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              tab === item.id
                ? 'bg-[#C8102E] text-white'
                : 'text-[#555555] hover:bg-[#F3F1F1] hover:text-[#111111]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'resumo' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <p className="text-xs text-[#8A8A8A]">Utilizadores registados</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#111111]">
                {adminStats.totalUsers}
              </p>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <p className="text-xs text-[#8A8A8A]">Ativos (7 dias)</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#C8102E]">
                {adminStats.activeUsers}
              </p>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <p className="text-xs text-[#8A8A8A]">Conclusão média</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#111111]">
                {adminStats.avgCompletionPct}%
              </p>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <p className="text-xs text-[#8A8A8A]">Treinos concluídos</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#111111]">
                {adminStats.totalWorkoutsLogged}
              </p>
            </div>
          </div>

          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-[#111111]">Utilizadores</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-black/8 text-xs text-[#8A8A8A]">
                    <th className="py-2.5 pr-4 font-medium">Nome</th>
                    <th className="py-2.5 pr-4 font-medium">E-mail</th>
                    <th className="py-2.5 pr-4 font-medium">Perfil</th>
                    <th className="py-2.5 pr-4 font-medium">Progresso</th>
                    <th className="py-2.5 font-medium">Triagem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/6">
                  {adminStats.usersSummary.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 pr-4 font-semibold text-[#111111]">{u.firstName}</td>
                      <td className="py-3 pr-4 text-xs text-[#555555]">{u.email}</td>
                      <td className="py-3 pr-4 text-xs text-[#666666]">{u.role}</td>
                      <td className="py-3 pr-4 text-xs font-mono tabular-nums text-[#111111]">
                        {u.completedDays}/20 dias
                      </td>
                      <td className="py-3 text-xs text-[#666666]">
                        {u.medicalClearanceRequired ? 'Requer avaliação médica' : 'Regular'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {tab === 'receitas' && (
        <div className="space-y-6">
          <form onSubmit={handleAddRecipe} className="rounded-2xl bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-base font-semibold text-[#111111]">Adicionar nova receita</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <input
                type="text"
                required
                value={recName}
                onChange={(e) => setRecName(e.target.value)}
                placeholder="Nome da receita"
                className="rounded-lg border border-black/15 px-3.5 py-2 text-sm focus:border-[#C8102E] focus:outline-none sm:col-span-2"
              />
              <select
                value={recCat}
                onChange={(e) => setRecCat(e.target.value as RecipeCategory)}
                className="rounded-lg border border-black/15 bg-white px-3.5 py-2 text-sm"
              >
                <option value="Pequeno-almoço">Pequeno-almoço</option>
                <option value="Almoço e Jantar">Almoço e Jantar</option>
              </select>
            </div>
            <div className="grid gap-4 sm:grid-cols-4">
              <input
                type="text"
                required
                value={recSummary}
                onChange={(e) => setRecSummary(e.target.value)}
                placeholder="Resumo curto nutricional"
                className="rounded-lg border border-black/15 px-3.5 py-2 text-sm focus:border-[#C8102E] focus:outline-none sm:col-span-3"
              />
              <input
                type="number"
                min={5}
                max={120}
                value={recTime}
                onChange={(e) => setRecTime(e.target.value)}
                placeholder="Minutos"
                className="rounded-lg border border-black/15 px-3.5 py-2 text-sm tabular-nums"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C8102E] px-5 py-2 text-xs font-semibold text-white hover:bg-[#A90E27]"
            >
              <Plus className="h-4 w-4" />
              Adicionar receita
            </button>
          </form>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="divide-y divide-black/6">
              {recipes.map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-[#111111]">{r.name}</p>
                    <p className="text-xs text-[#8A8A8A]">
                      {r.category} · {r.prepTimeMin} min
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ kind: 'recipe', id: r.id, label: r.name })}
                    aria-label={`Remover ${r.name}`}
                    className="rounded-lg p-2 text-[#8A8A8A] hover:bg-[#C8102E]/10 hover:text-[#C8102E]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'treinos' && (
        <form onSubmit={handleSaveWorkout} className="rounded-2xl bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-base font-semibold text-[#111111]">Editar conteúdo de treino</h2>
          <div className="flex gap-2">
            {workouts.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => {
                  setEditWorkoutId(w.id);
                  setWkSubtitle(w.subtitle);
                  setWkDuration(String(w.baseDurationMin));
                }}
                className={`rounded-lg px-4 py-2 text-xs font-semibold ${
                  editWorkoutId === w.id ? 'bg-[#111111] text-white' : 'bg-[#F3F1F1] text-[#333333]'
                }`}
              >
                Treino {w.code}
              </button>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="sm:col-span-3">
              <label htmlFor="adm-wk-sub" className="mb-1 block text-xs font-semibold">
                Descrição do circuito
              </label>
              <input
                id="adm-wk-sub"
                type="text"
                value={wkSubtitle}
                onChange={(e) => setWkSubtitle(e.target.value)}
                className="w-full rounded-lg border border-black/15 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="adm-wk-dur" className="mb-1 block text-xs font-semibold">
                Duração base (min)
              </label>
              <input
                id="adm-wk-dur"
                type="number"
                min={5}
                max={60}
                value={wkDuration}
                onChange={(e) => setWkDuration(e.target.value)}
                className="w-full rounded-lg border border-black/15 px-3.5 py-2 text-sm tabular-nums"
              />
            </div>
          </div>
          <button
            type="submit"
            className="rounded-lg bg-[#C8102E] px-5 py-2 text-xs font-semibold text-white hover:bg-[#A90E27]"
          >
            Guardar treino {selectedWorkout.code}
          </button>
        </form>
      )}

      {tab === 'dicas' && (
        <div className="space-y-6">
          <form onSubmit={handleAddTip} className="rounded-2xl bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-base font-semibold text-[#111111]">Adicionar dica diária</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <input
                type="text"
                required
                value={tipTitle}
                onChange={(e) => setTipTitle(e.target.value)}
                placeholder="Título curto"
                className="rounded-lg border border-black/15 px-3.5 py-2 text-sm sm:col-span-2"
              />
              <select
                value={tipCat}
                onChange={(e) => setTipCat(e.target.value as TipCategory)}
                className="rounded-lg border border-black/15 bg-white px-3.5 py-2 text-sm"
              >
                <option value="Nutrição">Nutrição</option>
                <option value="Hidratação">Hidratação</option>
                <option value="Movimento">Movimento</option>
                <option value="Sono">Sono</option>
                <option value="Motivação">Motivação</option>
              </select>
            </div>
            <input
              type="text"
              required
              value={tipContent}
              onChange={(e) => setTipContent(e.target.value)}
              placeholder="Mensagem principal da dica"
              className="w-full rounded-lg border border-black/15 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              value={tipStep}
              onChange={(e) => setTipStep(e.target.value)}
              placeholder="Ação prática sugerida"
              className="w-full rounded-lg border border-black/15 px-3.5 py-2 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C8102E] px-5 py-2 text-xs font-semibold text-white hover:bg-[#A90E27]"
            >
              <Plus className="h-4 w-4" />
              Guardar dica
            </button>
          </form>

          <div className="rounded-2xl bg-white p-6 shadow-sm divide-y divide-black/6">
            {tips.map((t) => (
              <div key={t.id} className="flex items-start justify-between gap-4 py-3">
                <div>
                  <p className="text-xs font-semibold text-[#C8102E]">{t.category}</p>
                  <p className="text-sm font-semibold text-[#111111]">{t.title}</p>
                  <p className="text-xs text-[#666666]">{t.content}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget({ kind: 'tip', id: t.id, label: t.title })}
                  aria-label={`Remover ${t.title}`}
                  className="rounded-lg p-2 text-[#8A8A8A] hover:bg-[#C8102E]/10 hover:text-[#C8102E]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'programa' && (
        <form onSubmit={handleSaveProgramDay} className="rounded-2xl bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-base font-semibold text-[#111111]">Editar programa de 20 dias</h2>
            <select
              value={editDayNum}
              onChange={(e) => handleSelectProgramDay(Number(e.target.value))}
              className="rounded-lg border border-black/15 bg-white px-3.5 py-2 text-sm tabular-nums"
            >
              {programDays.map((d) => (
                <option key={d.day} value={d.day}>
                  Dia {d.day} — {d.phaseName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="adm-day-title" className="mb-1 block text-xs font-semibold">
              Título do Dia {editDayNum}
            </label>
            <input
              id="adm-day-title"
              type="text"
              value={dayTitle}
              onChange={(e) => setDayTitle(e.target.value)}
              className="w-full rounded-lg border border-black/15 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="adm-day-nut" className="mb-1 block text-xs font-semibold">
              Recomendação nutricional
            </label>
            <textarea
              id="adm-day-nut"
              rows={2}
              value={dayNutrition}
              onChange={(e) => setDayNutrition(e.target.value)}
              className="w-full rounded-lg border border-black/15 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="adm-day-hab" className="mb-1 block text-xs font-semibold">
              Hábito saudável
            </label>
            <textarea
              id="adm-day-hab"
              rows={2}
              value={dayHabit}
              onChange={(e) => setDayHabit(e.target.value)}
              className="w-full rounded-lg border border-black/15 px-3.5 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-[#C8102E] px-5 py-2 text-xs font-semibold text-white hover:bg-[#A90E27]"
          >
            Atualizar Dia {editDayNum}
          </button>
        </form>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Confirmar remoção"
        description={`Tem a certeza que deseja remover "${deleteTarget?.label ?? ''}"?`}
        confirmLabel="Remover"
        cancelLabel="Cancelar"
        destructive
        onConfirm={() => {
          if (deleteTarget?.kind === 'recipe') deleteRecipeAdmin(deleteTarget.id);
          if (deleteTarget?.kind === 'tip') deleteTipAdmin(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
