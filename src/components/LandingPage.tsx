import { ArrowRight, Check, Clock, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../lib/assets';
import { SafeImage } from './ui/SafeImage';

export function LandingPage() {
  const { navigate, setAuthMode, recipes, workouts, currentUser } = useApp();

  const handleStart = () => {
    if (currentUser) {
      navigate(currentUser.onboardingCompleted ? 'dashboard' : 'onboarding');
      return;
    }
    setAuthMode('register');
    navigate('auth');
  };

  const handleLogin = () => {
    if (currentUser) {
      navigate(currentUser.onboardingCompleted ? 'dashboard' : 'onboarding');
      return;
    }
    setAuthMode('login');
    navigate('auth');
  };

  const featuredMeals = [
    recipes.find((r) => r.id === 'rec-carapau-funge-kizaka'),
    recipes.find((r) => r.id === 'rec-calulu-leve-peixe'),
    recipes.find((r) => r.id === 'rec-batata-ovo-abacate'),
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-[#111111] text-white">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#111111]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4">
          <a
            href="#inicio"
            className="font-display-heading text-xl font-bold tracking-wider text-white whitespace-nowrap shrink-0"
          >
            APERTE A CINTURA
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-white/75" aria-label="Navegação principal">
            <a href="#como-funciona" className="transition-colors hover:text-white whitespace-nowrap shrink-0">
              Como funciona
            </a>
            <a href="#programa" className="transition-colors hover:text-white whitespace-nowrap shrink-0">
              Programa
            </a>
            <a href="#alimentacao" className="transition-colors hover:text-white whitespace-nowrap shrink-0">
              Alimentação
            </a>
            <a href="#exercicios" className="transition-colors hover:text-white whitespace-nowrap shrink-0">
              Exercícios
            </a>
          </nav>

          <button
            type="button"
            onClick={handleStart}
            className="rounded-lg bg-[#C8102E] px-5 py-2.5 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[#A90E27] whitespace-nowrap shrink-0"
          >
            Começar agora
          </button>
        </div>
      </header>

      <main id="inicio">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden bg-[#111111]">
          <div className="absolute inset-0">
            <SafeImage
              src={ASSETS.heroFitness}
              alt="Mulher angolana em momento de treino calmo e mobilidade em casa"
              className="h-full w-full object-cover object-center opacity-55"
              fallbackType="fitness"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#111111] via-[#111111]/82 to-[#111111]/30" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-transparent to-transparent" />
          </div>

          <div className="relative mx-auto flex min-h-[78vh] max-w-[1200px] flex-col justify-center px-6 py-20 lg:py-28">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.14em] text-[#F3F1F1]/80 uppercase">
                Pequenos hábitos · Uma cintura mais saudável · 20 dias
              </p>
              <h1
                className="font-display-heading mt-4 font-bold tracking-tight text-white leading-[1.02]"
                style={{ fontSize: 'clamp(2.5rem, 5.2vw, 4.25rem)' }}
              >
                A sua jornada para uma cintura mais saudável começa aqui.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 md:text-lg">
                Descubra um plano de 20 dias com receitas acessíveis, exercícios em casa e hábitos que pode manter na sua rotina.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handleStart}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#C8102E] px-7 py-3.5 text-sm font-semibold tracking-wide text-white transition-colors hover:bg-[#A90E27] whitespace-nowrap shrink-0"
                >
                  <span>COMEÇAR AGORA</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <a
                  href="#como-funciona"
                  className="inline-flex items-center rounded-lg border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold tracking-wide text-white transition-colors hover:bg-white/10 whitespace-nowrap shrink-0"
                >
                  CONHECER O PROGRAMA
                </a>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/70">
                <button
                  type="button"
                  onClick={handleLogin}
                  className="underline underline-offset-4 transition-colors hover:text-white whitespace-nowrap shrink-0"
                >
                  Já tenho uma conta
                </button>
                <span aria-hidden="true">·</span>
                <span>Sem dietas extremas</span>
                <span aria-hidden="true">·</span>
                <span>Alimentos de Angola</span>
                <span aria-hidden="true">·</span>
                <span>Treinos sem equipamento</span>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2 — COMO FUNCIONA */}
        <section id="como-funciona" className="bg-white py-20 text-[#111111] lg:py-24">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="max-w-xl">
              <p className="text-xs font-semibold tracking-wider text-[#C8102E] uppercase">Como funciona</p>
              <h2 className="font-display-heading mt-2 text-4xl font-bold tracking-tight text-[#111111] md:text-5xl">
                Três passos simples para criar constância
              </h2>
            </div>

            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {[
                {
                  num: '01',
                  title: 'Conheça o seu ponto de partida.',
                  body: 'Responda a um questionário curto sobre a sua rotina, tempo disponível, nível físico e cuidados de saúde para adaptar o plano ao seu ritmo.',
                },
                {
                  num: '02',
                  title: 'Siga o seu plano diário.',
                  body: 'Durante 20 dias, cumpra quatro pequenos pilares por dia: alimentação equilibrada, movimento, hidratação e um hábito saudável realista.',
                },
                {
                  num: '03',
                  title: 'Acompanhe a sua evolução.',
                  body: 'Registe energia, sono, consistência nos treinos e medições opcionais nos dias 1, 6, 11, 16 e 20 — sem pressa nem promessas irrealistas.',
                },
              ].map((step) => (
                <div
                  key={step.num}
                  className="border-t border-black/12 pt-6"
                >
                  <span className="font-mono text-sm font-semibold text-[#C8102E] tabular-nums">
                    {step.num}.
                  </span>
                  <h3 className="mt-3 text-xl font-semibold text-[#111111]">{step.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#555555]">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 3 — O QUE VAI ENCONTRAR */}
        <section id="programa" className="bg-[#F3F1F1] py-20 text-[#111111] lg:py-24">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold tracking-wider text-[#C8102E] uppercase">O que vai encontrar</p>
                <h2 className="font-display-heading mt-2 text-4xl font-bold tracking-tight md:text-5xl">
                  Tudo organizado para não complicar o seu dia
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#555555]">
                  Inspirado numa abordagem prática e realista de bem-estar, o APERTE A CINTURA foca-se no que pode repetir em casa, no trabalho e na cozinha de Angola.
                </p>
                <button
                  type="button"
                  onClick={handleStart}
                  className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#111111] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1B1B1B]"
                >
                  <span>Criar conta gratuita</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                {[
                  {
                    title: 'Plano de 20 dias',
                    desc: 'Quatro fases progressivas: Preparar, Organizar, Fortalecer e Consolidar. Falhou um dia? Retome sem punição.',
                    span: 'sm:col-span-2',
                  },
                  {
                    title: 'Receitas com alimentos de Angola',
                    desc: '18 receitas económicas com funge, kizaka, carapau, cacusso, batata-doce, feijão e quiabo.',
                    span: '',
                  },
                  {
                    title: 'Exercícios em casa',
                    desc: 'Treinos A, B e C em três níveis (Iniciante, Intermédio e Avançado) com temporizador integrado.',
                    span: '',
                  },
                  {
                    title: 'Acompanhamento da evolução',
                    desc: 'Gráfico limpo de medições opcionais, energia, horas de sono e consistência semanal.',
                    span: '',
                  },
                  {
                    title: 'Dicas diárias',
                    desc: 'Orientações curtas sobre nutrição, hidratação, movimento, descanso e motivação sustentável.',
                    span: '',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className={`rounded-2xl bg-white p-6 shadow-sm ${item.span}`}
                  >
                    <div className="flex items-start gap-3">
                      <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#C8102E]" aria-hidden="true" />
                      <div>
                        <h3 className="text-base font-semibold text-[#111111]">{item.title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#555555]">{item.desc}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4 — ALIMENTAÇÃO */}
        <section id="alimentacao" className="bg-white py-20 text-[#111111] lg:py-24">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-xl">
                <p className="text-xs font-semibold tracking-wider text-[#C8102E] uppercase">Alimentação</p>
                <h2 className="font-display-heading mt-2 text-4xl font-bold tracking-tight md:text-5xl">
                  Comida real, acessível e com sabor de casa
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#555555]">
                  Aprenda a montar o prato 50-25-25 e a usar a própria mão para equilibrar porções sem cortar o funge nem passar fome.
                </p>
              </div>
              <span className="text-xs font-medium text-[#8A8A8A]">
                18 receitas incluídas · Pequeno-almoço, almoço e jantar
              </span>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {featuredMeals.map((meal) =>
                meal ? (
                  <article
                    key={meal.id}
                    className="group overflow-hidden rounded-2xl bg-[#F3F1F1] transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden">
                      <SafeImage
                        src={meal.image}
                        alt={meal.name}
                        fallbackTitle={meal.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-6">
                      <div className="flex items-center gap-2 text-xs text-[#666666]">
                        <span>{meal.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {meal.prepTimeMin} min
                        </span>
                      </div>
                      <h3 className="mt-2 text-lg font-semibold text-[#111111]">{meal.name}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#555555]">{meal.summary}</p>
                    </div>
                  </article>
                ) : null,
              )}
            </div>
          </div>
        </section>

        {/* SECTION 5 — EXERCÍCIOS */}
        <section id="exercicios" className="bg-[#111111] py-20 text-white lg:py-24">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="max-w-xl">
              <p className="text-xs font-semibold tracking-wider text-[#C8102E] uppercase">Exercícios em casa</p>
              <h2 className="font-display-heading mt-2 text-4xl font-bold tracking-tight md:text-5xl">
                Três circuitos práticos adaptados ao seu nível
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/75">
                Escolha entre Iniciante, Intermédio ou Avançado. Exercícios abdominais fortalecem o centro do corpo, mas não eliminam gordura localizada por si só — por isso combinamos força, movimento diário, alimentação e descanso.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {workouts.map((w) => (
                <div
                  key={w.id}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-[#1B1B1B]"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <SafeImage
                      src={w.image}
                      alt={w.name}
                      fallbackTitle={w.name}
                      fallbackType="fitness"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-xs text-white/65">
                      <span>Treino {w.code}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{w.baseDurationMin} min</span>
                      <span aria-hidden="true">·</span>
                      <span>{w.exercises.length} exercícios</span>
                    </div>
                    <h3 className="mt-2 text-lg font-semibold text-white">{w.name.replace(/^Treino [ABC] — /, '')}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/70">{w.subtitle}</p>
                    <p className="mt-4 border-t border-white/10 pt-3 text-xs text-white/60">
                      Níveis: Iniciante · Intermédio · Avançado
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 6 — CALL TO ACTION */}
        <section className="bg-[#C8102E] py-20 text-white">
          <div className="mx-auto max-w-[1200px] px-6 text-center">
            <h2 className="font-display-heading text-4xl font-bold tracking-tight md:text-5xl">
              Comece hoje. Um dia de cada vez.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-white/90">
              Pequenos hábitos. Uma cintura mais saudável. Uma nova versão de si.
            </p>
            <button
              type="button"
              onClick={handleStart}
              className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#111111] px-8 py-4 text-sm font-semibold tracking-wide text-white transition-colors hover:bg-[#1B1B1B]"
            >
              <span>QUERO COMEÇAR</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      </main>

      {/* QUIET FOOTER WITH HEALTH DISCLAIMER */}
      <footer className="bg-[#111111] py-12 text-white/70">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="flex flex-col gap-6 border-b border-white/10 pb-8 md:flex-row md:items-start md:justify-between">
            <div className="max-w-md">
              <p className="font-display-heading text-lg font-bold tracking-wider text-white">
                APERTE A CINTURA
              </p>
              <p className="mt-2 text-xs leading-relaxed text-white/60">
                Pequenos hábitos. Uma cintura mais saudável. Uma nova versão de si.
              </p>
            </div>

            <div className="flex max-w-xl items-start gap-3 rounded-xl border border-white/10 bg-[#1B1B1B] p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#C8102E]" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-white/75">
                Aviso de saúde: o APERTE A CINTURA oferece educação em hábitos saudáveis para adultos e não substitui acompanhamento médico ou nutricional. Exercícios abdominais não queimam gordura localizada de forma seletiva; alterações na composição corporal dependem de alimentação, atividade física, sono, genética e consistência. Não prometemos perda específica de centímetros em 20 dias.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-3 text-xs text-white/50 sm:flex-row sm:items-center">
            <span>© {new Date().getFullYear()} APERTE A CINTURA. Todos os direitos reservados.</span>
            <span>Conteúdo desenvolvido em Português de Angola</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
