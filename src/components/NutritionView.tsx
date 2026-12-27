import { useState, useMemo, useEffect } from 'react';
import { Bookmark, Clock, Search, Utensils, X } from 'lucide-react';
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

  const activeRecipe: Recipe | null = useMemo(
    () => recipes.find((r) => r.id === selectedRecipeId) ?? null,
    [recipes, selectedRecipeId],
  );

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
                        Ver receita completa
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

      {/* Recipe Detail Modal */}
      {activeRecipe && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="recipe-modal-title"
          onClick={() => setSelectedRecipeId(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white text-[#111111] shadow-2xl animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              {activeRecipe.image ? (
                <div className="aspect-[16/9] w-full overflow-hidden">
                  <SafeImage
                    src={activeRecipe.image}
                    alt={activeRecipe.name}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div
                  className="flex h-36 flex-col justify-end p-6 text-white"
                  style={{
                    backgroundColor: '#111111',
                    backgroundImage: `radial-gradient(circle at 85% 25%, ${activeRecipe.accentTone ?? '#C8102E'}66, transparent 60%)`,
                  }}
                >
                  <p className="text-xs text-white/70">{activeRecipe.category}</p>
                </div>
              )}
              <button
                type="button"
                onClick={() => setSelectedRecipeId(null)}
                aria-label="Fechar receita"
                className="absolute right-4 top-4 rounded-full bg-black/60 p-2 text-white transition-colors hover:bg-black"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#8A8A8A]">
                    {activeRecipe.category} ·{' '}
                    <span className="tabular-nums">{activeRecipe.prepTimeMin} min</span>
                  </p>
                  <h2 id="recipe-modal-title" className="font-display-heading mt-1 text-3xl font-bold text-[#111111]">
                    {activeRecipe.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSaveRecipe(activeRecipe.id)}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    savedRecipeIds.includes(activeRecipe.id)
                      ? 'bg-[#C8102E] text-white'
                      : 'border border-black/15 text-[#111111] hover:bg-[#F3F1F1]'
                  }`}
                >
                  <Bookmark
                    className="h-3.5 w-3.5"
                    fill={savedRecipeIds.includes(activeRecipe.id) ? 'currentColor' : 'none'}
                  />
                  <span>{savedRecipeIds.includes(activeRecipe.id) ? 'Guardada' : 'Guardar receita'}</span>
                </button>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#555555]">{activeRecipe.summary}</p>

              <div className="mt-6 grid gap-6 md:grid-cols-2">
                <div>
                  <h3 className="text-sm font-semibold text-[#111111]">Ingredientes</h3>
                  <ul className="mt-2.5 space-y-1.5 text-sm text-[#444444]">
                    {activeRecipe.ingredients.map((ing) => (
                      <li key={ing} className="flex items-start gap-2">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#C8102E]" aria-hidden="true" />
                        <span>{ing}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[#111111]">Preparação passo a passo</h3>
                  <ol className="mt-2.5 space-y-2 text-sm text-[#444444]">
                    {activeRecipe.steps.map((step, i) => (
                      <li key={step} className="flex items-start gap-2.5">
                        <span className="font-mono text-xs font-semibold text-[#C8102E] tabular-nums mt-0.5">
                          {i + 1}.
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="mt-6 grid gap-4 border-t border-black/8 pt-5 sm:grid-cols-2">
                <div className="rounded-xl bg-[#F3F1F1] p-4">
                  <p className="text-xs font-semibold text-[#111111]">Orientação de porção</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#555555]">{activeRecipe.portionGuidance}</p>
                </div>
                <div className="rounded-xl bg-[#F3F1F1] p-4">
                  <p className="text-xs font-semibold text-[#111111]">Dica nutricional</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#555555]">{activeRecipe.nutritionalTips}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
