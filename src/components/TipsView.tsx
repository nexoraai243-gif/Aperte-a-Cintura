import { useState, useMemo } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { TipCategory } from '../types';

const CATEGORIES: Array<'Todas' | TipCategory> = [
  'Todas',
  'Nutrição',
  'Hidratação',
  'Movimento',
  'Sono',
  'Motivação',
];

export function TipsView() {
  const { tips, progress } = useApp();
  const [category, setCategory] = useState<'Todas' | TipCategory>('Todas');

  const currentDay = progress?.currentDay ?? 1;
  const spotlightTip = tips.find((t) => t.dayNumber === currentDay) ?? tips[0];

  const filtered = useMemo(
    () => (category === 'Todas' ? tips : tips.filter((t) => t.category === category)),
    [tips, category],
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display-heading text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
          Dicas diárias
        </h1>
        <p className="mt-1 text-sm text-[#666666]">
          Orientações práticas, curtas e sustentáveis sobre nutrição, hidratação, movimento, sono e motivação.
        </p>
      </div>

      {/* Spotlight tip of the day */}
      {spotlightTip && (
        <section className="rounded-2xl bg-[#111111] p-6 text-white sm:p-8">
          <p className="text-xs font-semibold tracking-wider text-[#C8102E] uppercase">
            Recomendação do Dia {currentDay} · {spotlightTip.category}
          </p>
          <h2 className="font-display-heading mt-2 text-3xl font-bold sm:text-4xl">
            “{spotlightTip.content}”
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/75">
            Passo prático de hoje: {spotlightTip.practicalStep}
          </p>
        </section>
      )}

      {/* Health Principle card */}
      <div className="flex items-start gap-3 rounded-xl bg-white p-5 shadow-sm">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#C8102E]" aria-hidden="true" />
        <p className="text-xs leading-relaxed text-[#444444]">
          <strong>Princípio de saúde:</strong> nenhum exercício abdominal queima gordura localizada apenas na barriga. Mudanças reais na composição corporal dependem de alimentação equilibrada, movimento regular, sono, genética e consistência ao longo do tempo.
        </p>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-white p-1 shadow-sm hide-scrollbar">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              category === cat
                ? 'bg-[#C8102E] text-white'
                : 'text-[#555555] hover:bg-[#F3F1F1] hover:text-[#111111]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Tips grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((tip) => (
          <article key={tip.id} className="flex flex-col rounded-2xl bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-[#8A8A8A]">
              <span className="font-semibold text-[#C8102E]">{tip.category}</span>
              {tip.dayNumber && <span className="tabular-nums">Dia {tip.dayNumber}</span>}
            </div>
            <h3 className="mt-2 text-base font-semibold text-[#111111]">{tip.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#333333]">{tip.content}</p>
            <p className="mt-4 border-t border-black/8 pt-3 text-xs leading-relaxed text-[#666666]">
              {tip.practicalStep}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
