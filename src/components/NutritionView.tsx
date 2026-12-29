import { useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  ChefHat,
  Clock,
  Search,
  Utensils,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HAND_PORTION_GUIDE, LOCAL_FOOD_GUIDE } from '../data/recipes';
import type { Recipe } from '../types';
import { Plate502525Svg } from './ui/Plate502525Svg';
import { SafeImage } from './ui/SafeImage';

type FilterTab = 'Todas' | 'Pequeno-almoço' | 'Almoço e Jantar' | 'Guardadas';

export function NutritionView() {
  const { recipes, savedRecipeIds, toggleSaveRecipe, selectedRecipeId, setSelectedRecipeId } = useApp();
  const [sectionTab, setSectionTab] = useState<'receitas' | 'guia'>('receitas');
  const [filter, setFilter] = useState<FilterTab>('Todas');
  const [search, setSearch] = useState('');
  const [checkedIngredients, setCheckedIngredients] = useState<Record<number, boolean>>({});
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});

  const activeRecipe: Recipe | null = useMemo(
    () => recipes.find((r) => r.id === selectedRecipeId) ?? null,
    [recipes, selectedRecipeId],
  );

  const activeRecipeIndex = useMemo(
    () => (activeRecipe ? recipes.findIndex((r) => r.id === activeRecipe.id) : -1),
    [recipes, activeRecipe],
  );

  const prevRecipe = activeRecipeIndex > 0 ? recipes[activeRecipeIndex - 1] : null;
  const nextRecipe =
    activeRecipeIndex >= 0 && activeRecipeIndex < recipes.length - 1
      ? recipes[activeRecipeIndex + 1]
      : null;

  useEffect(() => {
    setCheckedIngredients({});
    setCheckedSteps({});
    if (activeRecipe) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeRecipe]);

  useEffect(() => {
    if (!activeRecipe) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedRecipeId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeRecipe, setSelectedRecipeId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return recipes.filter((r) => {
      if (filter === 'Guardadas' && !savedRecipeIds.includes(r.id)) return false;
      if ((filter === 'Pequeno-almoço' || filter === 'Almoço e Jantar') && r.category !== filter) {
        return false;
      }
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.localHighlights.some((h) => h.toLowerCase().includes(q)) ||
        r.ingredients.some((i) => i.toLowerCase().includes(q))
      );
    });
  }, [recipes, filter, search, savedRecipeIds]);

  const toggleIngredient = (index: number) => {
    setCheckedIngredients((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const toggleStep = (index: number) => {
    setCheckedSteps((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  // Dedicated solid full-page recipe detail view (never transparent!)
  if (activeRecipe) {
    const isSaved = savedRecipeIds.includes(activeRecipe.id);
    const completedStepsCount = activeRecipe.steps.filter((_, i) => checkedSteps[i]).length;

    return (
      <div className="space-y-6 animate-fade-in">
        {/* Top navigation bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedRecipeId(null)}
            className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-semibold text-[#111111] shadow-sm transition-colors hover:bg-[#111111] hover:text-white whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Voltar às receitas</span>
          </button>

          <button
            type="button"
            onClick={() => toggleSaveRecipe(activeRecipe.id)}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold shadow-sm transition-colors whitespace-nowrap shrink-0 ${
              isSaved
                ? 'bg-[#C8102E] text-white hover:bg-[#A90E27]'
                : 'bg-white text-[#111111] hover:bg-[#111111] hover:text-white'
            }`}
          >
            <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
            <span>{isSaved ? 'Receita guardada' : 'Guardar receita'}</span>
          </button>
        </div>

        {/* Main solid recipe sheet */}
        <article className="overflow-hidden rounded-2xl bg-white text-[#111111] shadow-sm">
          {/* Header visual */}
          {activeRecipe.image ? (
            <div className="grid bg-[#111111] text-white lg:grid-cols-12">
              <div className="aspect-[16/10] w-full overflow-hidden lg:col-span-6 lg:aspect-auto lg:min-h-[300px]">
                <SafeImage
                  src={activeRecipe.image}
                  alt={activeRecipe.name}
                  fallbackTitle={activeRecipe.name}
                  accentColor={activeRecipe.accentTone}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col justify-center p-6 sm:p-8 lg:col-span-6">
                <p className="text-xs font-medium text-white/75">
                  {activeRecipe.category} ·{' '}
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="inline h-3.5 w-3.5" aria-hidden="true" />
                    {activeRecipe.prepTimeMin} min
                  </span>
                </p>
                <h1 className="font-display-heading mt-2 text-3xl font-bold leading-tight text-white sm:text-4xl">
                  {activeRecipe.name}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-white/80">{activeRecipe.summary}</p>
                <p className="mt-5 border-t border-white/15 pt-4 text-xs text-white/70">
                  Destaques locais: {activeRecipe.localHighlights.join(' · ')}
                </p>
              </div>
            </div>
          ) : (
            <div
              className="p-6 text-white sm:p-10"
              style={{
                backgroundColor: '#111111',
                backgroundImage: `radial-gradient(circle at 90% 15%, ${activeRecipe.accentTone ?? '#C8102E'}66, transparent 58%)`,
              }}
            >
              <p className="text-xs font-medium text-white/75">
                {activeRecipe.category} ·{' '}
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Clock className="inline h-3.5 w-3.5" aria-hidden="true" />
                  {activeRecipe.prepTimeMin} min
                </span>
              </p>
              <h1 className="font-display-heading mt-2 text-3xl font-bold leading-tight text-white sm:text-5xl">
                {activeRecipe.name}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
                {activeRecipe.summary}
              </p>
              <p className="mt-5 border-t border-white/15 pt-4 text-xs text-white/70">
                Destaques locais: {activeRecipe.localHighlights.join(' · ')}
              </p>
            </div>
          )}

          {/* Recipe content: Ingredients + Step-by-step */}
          <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-12">
            {/* Ingredients column */}
            <section className="lg:col-span-5">
              <div className="flex items-center justify-between border-b border-black/10 pb-3">
                <h2 className="text-lg font-semibold text-[#111111]">Ingredientes</h2>
                <span className="text-xs text-[#8A8A8A] tabular-nums">
                  {activeRecipe.ingredients.length} itens
                </span>
              </div>
              <p className="mt-2 text-xs text-[#666666]">
                Toque nos ingredientes para marcar o que já separou.
              </p>

              <ul className="mt-4 space-y-2">
                {activeRecipe.ingredients.map((ing, i) => {
                  const checked = Boolean(checkedIngredients[i]);
                  return (
                    <li key={`${activeRecipe.id}-ing-${i}`}>
                      <button
                        type="button"
                        onClick={() => toggleIngredient(i)}
                        className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition-colors ${
                          checked
                            ? 'border-[#C8102E]/30 bg-[#F3F1F1] text-[#666666] line-through'
                            : 'border-black/8 bg-[#F9F7F7] text-[#111111] hover:border-black/20'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                            checked
                              ? 'border-[#C8102E] bg-[#C8102E] text-white'
                              : 'border-black/25 bg-white'
                          }`}
                        >
                          {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />}
                        </span>
                        <span className="leading-snug">{ing}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* Step-by-step preparation column */}
            <section className="lg:col-span-7">
              <div className="flex items-center justify-between border-b border-black/10 pb-3">
                <div className="flex items-center gap-2">
                  <ChefHat className="h-5 w-5 text-[#C8102E]" aria-hidden="true" />
                  <h2 className="text-lg font-semibold text-[#111111]">Modo de preparação</h2>
                </div>
                <span className="font-mono text-xs text-[#8A8A8A] tabular-nums">
                  {completedStepsCount}/{activeRecipe.steps.length} feitos
                </span>
              </div>
              <p className="mt-2 text-xs text-[#666666]">
                Siga cada passo por ordem e marque à medida que for cozinhando.
              </p>

              <ol className="mt-4 space-y-3">
                {activeRecipe.steps.map((step, i) => {
                  const done = Boolean(checkedSteps[i]);
                  return (
                    <li key={`${activeRecipe.id}-step-${i}`}>
                      <button
                        type="button"
                        onClick={() => toggleStep(i)}
                        className={`flex w-full items-start gap-4 rounded-xl border p-4 text-left transition-colors ${
                          done
                            ? 'border-[#C8102E]/30 bg-[#F3F1F1]'
                            : 'border-black/8 bg-white hover:bg-[#F9F7F7]'
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums transition-colors ${
                            done
                              ? 'bg-[#C8102E] text-white'
                              : 'bg-[#111111] text-white'
                          }`}
                        >
                          {done ? <Check className="h-4 w-4" strokeWidth={2.8} aria-hidden="true" /> : i + 1}
                        </span>
                        <span
                          className={`flex-1 pt-0.5 text-sm leading-relaxed ${
                            done ? 'text-[#666666] line-through' : 'text-[#222222]'
                          }`}
                        >
                          {step}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>

              {/* Guidance boxes */}
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-[#F3F1F1] p-5">
                  <h3 className="text-xs font-semibold tracking-wide text-[#C8102E] uppercase">
                    Orientação de porção
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#333333]">
                    {activeRecipe.portionGuidance}
                  </p>
                </div>
                <div className="rounded-xl bg-[#111111] p-5 text-white">
                  <h3 className="text-xs font-semibold tracking-wide text-[#C8102E] uppercase">
                    Dica nutricional
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/85">
                    {activeRecipe.nutritionalTips}
                  </p>
                </div>
              </div>
            </section>
          </div>
        </article>

        {/* Previous / Next recipe footer */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {prevRecipe ? (
            <button
              type="button"
              onClick={() => setSelectedRecipeId(prevRecipe.id)}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-left text-xs font-semibold text-[#111111] shadow-sm transition-colors hover:bg-[#111111] hover:text-white"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate max-w-[200px] sm:max-w-xs">{prevRecipe.name}</span>
            </button>
          ) : (
            <span />
          )}

          {nextRecipe && (
            <button
              type="button"
              onClick={() => setSelectedRecipeId(nextRecipe.id)}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-right text-xs font-semibold text-[#111111] shadow-sm transition-colors hover:bg-[#111111] hover:text-white"
            >
              <span className="truncate max-w-[200px] sm:max-w-xs">{nextRecipe.name}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display-heading text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            Alimentação de Angola
          </h1>
          <p className="mt-1 text-sm text-[#666666]">
            Receitas acessíveis, prato 50-25-25 e porções com a mão — sem passar fome nem cortar a nossa cultura.
          </p>
        </div>

        {/* Section switch */}
        <div className="flex rounded-lg bg-white p-1 shadow-sm shrink-0 self-start">
          <button
            type="button"
            onClick={() => setSectionTab('receitas')}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              sectionTab === 'receitas'
                ? 'bg-[#111111] text-white'
                : 'text-[#666666] hover:text-[#111111]'
            }`}
          >
            Receitas ({recipes.length})
          </button>
          <button
            type="button"
            onClick={() => setSectionTab('guia')}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              sectionTab === 'guia'
                ? 'bg-[#111111] text-white'
                : 'text-[#666666] hover:text-[#111111]'
            }`}
          >
            Guia 50-25-25
          </button>
        </div>
      </div>

      {sectionTab === 'receitas' ? (
        <>
          {/* Filter toolbar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-white p-1 shadow-sm hide-scrollbar">
              {(['Todas', 'Pequeno-almoço', 'Almoço e Jantar', 'Guardadas'] as FilterTab[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    filter === tab
                      ? 'bg-[#C8102E] text-white'
                      : 'text-[#555555] hover:bg-[#F3F1F1] hover:text-[#111111]'
                  }`}
                >
                  {tab === 'Guardadas' ? `Guardadas (${savedRecipeIds.length})` : tab}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8A8A]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Procurar carapau, funge, ovo..."
                aria-label="Procurar receitas"
                className="w-full rounded-lg border border-black/10 bg-white py-2.5 pl-9 pr-3 text-sm focus:border-[#C8102E] focus:outline-none"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
              <Utensils className="mx-auto h-8 w-8 text-[#8A8A8A]" aria-hidden="true" />
              <h2 className="mt-3 text-base font-semibold text-[#111111]">
                {filter === 'Guardadas'
                  ? 'Ainda não guardou nenhuma receita.'
                  : 'Nenhuma receita encontrada.'}
              </h2>
              <p className="mt-1 text-xs text-[#666666]">
                {filter === 'Guardadas'
                  ? 'Toque no ícone de marcador em qualquer receita para a guardar aqui.'
                  : 'Tente procurar outro ingrediente ou limpar os filtros.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter('Todas');
                  setSearch('');
                }}
                className="mt-5 rounded-lg bg-[#111111] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1B1B1B]"
              >
                Ver todas as receitas
              </button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((recipe) => {
                const isSaved = savedRecipeIds.includes(recipe.id);
                return (
                  <article
                    key={recipe.id}
                    className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedRecipeId(recipe.id)}
                      className="block w-full text-left"
                    >
                      {recipe.image ? (
                        <div className="aspect-[4/3] w-full overflow-hidden">
                          <SafeImage
                            src={recipe.image}
                            alt={recipe.name}
                            fallbackTitle={recipe.name}
                            accentColor={recipe.accentTone}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ) : (
                        <div
                          className="flex aspect-[4/3] w-full flex-col justify-between p-5 text-white"
                          style={{
                            backgroundColor: '#1B1B1B',
                            backgroundImage: `radial-gradient(circle at 85% 20%, ${recipe.accentTone ?? '#C8102E'}55, transparent 60%)`,
                          }}
                        >
                          <div className="flex items-center justify-between text-[11px] text-white/70">
                            <span>{recipe.category}</span>
                            <span className="tabular-nums">{recipe.prepTimeMin} min</span>
                          </div>
                          <div>
                            <p className="font-display-heading text-2xl font-bold leading-tight text-white">
                              {recipe.name}
                            </p>
                            <p className="mt-2 text-xs text-white/70">
                              {recipe.localHighlights.join(' · ')}
                            </p>
                          </div>
                        </div>
                      )}
                    </button>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#8A8A8A]">
                        <span>
                          {recipe.category} ·{' '}
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="inline h-3 w-3" aria-hidden="true" />
                            {recipe.prepTimeMin} min
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleSaveRecipe(recipe.id)}
                          aria-label={isSaved ? 'Remover dos guardados' : 'Guardar receita'}
                          className={`rounded-md p-1.5 transition-colors ${
                            isSaved
                              ? 'bg-[#C8102E]/10 text-[#C8102E]'
                              : 'text-[#8A8A8A] hover:bg-[#F3F1F1] hover:text-[#111111]'
                          }`}
                        >
                          <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
                        </button>
                      </div>

                      <h3 className="mt-2 text-base font-semibold text-[#111111]">
                        <button
                          type="button"
                          onClick={() => setSelectedRecipeId(recipe.id)}
                          className="text-left hover:text-[#C8102E] transition-colors"
                        >
                          {recipe.name}
                        </button>
                      </h3>
                      <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[#666666]">
                        {recipe.summary}
                      </p>

                      <button
                        type="button"
                        onClick={() => setSelectedRecipeId(recipe.id)}
                        className="mt-4 w-full rounded-lg border border-black/10 py-2 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
                      >
                        Ver receita e preparação
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-6">
          {/* 50-25-25 Plate */}
          <section className="grid gap-8 rounded-2xl bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-12 lg:items-center">
            <div className="flex justify-center lg:col-span-5">
              <Plate502525Svg />
            </div>
            <div className="space-y-4 lg:col-span-7">
              <p className="text-xs font-semibold tracking-wider text-[#C8102E] uppercase">
                Método simples sem pesar comida
              </p>
              <h2 className="font-display-heading text-3xl font-bold text-[#111111]">
                O Prato 50-25-25 no dia a dia
              </h2>
              <p className="text-sm leading-relaxed text-[#555555]">
                Em vez de contar calorias ou fazer dietas restritivas, organize a maioria dos almoços e jantares usando esta proporção visual simples:
              </p>
              <div className="divide-y divide-black/8">
                <div className="py-3">
                  <p className="text-sm font-semibold text-[#111111]">50% vegetais e folhas</p>
                  <p className="text-xs text-[#666666]">
                    Kizaka, jimboa, couve, quiabo, tomate, cebola, pepino e salada fresca.
                  </p>
                </div>
                <div className="py-3">
                  <p className="text-sm font-semibold text-[#111111]">25% proteína</p>
                  <p className="text-xs text-[#666666]">
                    Carapau, sardinha, cacusso, frango sem pele, ovos ou feijão.
                  </p>
                </div>
                <div className="py-3">
                  <p className="text-sm font-semibold text-[#111111]">25% hidratos de carbono</p>
                  <p className="text-xs text-[#666666]">
                    Funge, arroz, mandioca cozida, batata-doce ou banana-pão.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Hand portion guide */}
          <section className="rounded-2xl bg-[#111111] p-6 text-white sm:p-8">
            <h2 className="font-display-heading text-3xl font-bold">
              Como medir porções com a sua mão
            </h2>
            <p className="mt-1.5 text-sm text-white/70">
              A sua mão acompanha o tamanho do seu corpo e viaja consigo para qualquer refeição.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {HAND_PORTION_GUIDE.map((item) => (
                <div key={item.measure} className="rounded-xl border border-white/10 bg-[#1B1B1B] p-5">
                  <p className="text-xs font-semibold text-[#C8102E]">{item.nutrient}</p>
                  <h3 className="mt-1 text-base font-semibold text-white">{item.measure}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/75">{item.examples}</p>
                  <p className="mt-3 border-t border-white/10 pt-2 text-[11px] text-white/60">
                    {item.guidance}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Local foods directory */}
          <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
            <h2 className="font-display-heading text-3xl font-bold text-[#111111]">
              Alimentos locais de Angola
            </h2>
            <p className="mt-1 text-sm text-[#666666]">
              Não promovemos jejum extremo, chás detox, laxantes nem alimentos milagrosos.
            </p>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-black/10 text-xs text-[#8A8A8A]">
                    <th className="py-3 pr-4 font-medium">Alimento</th>
                    <th className="py-3 pr-4 font-medium">Grupo</th>
                    <th className="py-3 font-medium">Orientação prática</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/6">
                  {LOCAL_FOOD_GUIDE.map((item) => (
                    <tr key={item.name} className="hover:bg-[#F3F1F1]/60">
                      <td className="py-3 pr-4 font-semibold text-[#111111] whitespace-nowrap">{item.name}</td>
                      <td className="py-3 pr-4 text-xs text-[#666666] whitespace-nowrap">{item.group}</td>
                      <td className="py-3 text-xs leading-relaxed text-[#444444]">{item.tip}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
