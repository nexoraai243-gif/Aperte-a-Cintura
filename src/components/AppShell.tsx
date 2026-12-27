import { useState, type ReactNode } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Home,
  Lightbulb,
  LogOut,
  Settings,
  Shield,
  TrendingUp,
  Utensils,
  X,
  CheckCircle2,
  AlertCircle,
  Info,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AppView } from '../types';

const NAV_ITEMS: Array<{ id: AppView; label: string; shortLabel: string; icon: typeof Home }> = [
  { id: 'dashboard', label: 'Início', shortLabel: 'Início', icon: Home },
  { id: 'plan', label: 'Meu plano', shortLabel: 'Plano', icon: CalendarDays },
  { id: 'nutrition', label: 'Alimentação', shortLabel: 'Comida', icon: Utensils },
  { id: 'workouts', label: 'Exercícios', shortLabel: 'Treinos', icon: Dumbbell },
  { id: 'progress', label: 'Minha evolução', shortLabel: 'Evolução', icon: TrendingUp },
  { id: 'tips', label: 'Dicas diárias', shortLabel: 'Dicas', icon: Lightbulb },
  { id: 'settings', label: 'Definições', shortLabel: 'Conta', icon: Settings },
];

const VIEW_LABELS: Record<AppView, string> = {
  landing: 'Início',
  auth: 'Acesso',
  onboarding: 'Personalização',
  dashboard: 'Início',
  plan: 'Meu plano',
  nutrition: 'Alimentação',
  workouts: 'Exercícios',
  progress: 'Minha evolução',
  tips: 'Dicas diárias',
  settings: 'Definições',
  admin: 'Administração',
};

export function AppShell({ children }: { children: ReactNode }) {
  const { view, navigate, currentUser, logout, toasts, dismissToast } = useApp();
  const [collapsed, setCollapsed] = useState(false);

  const mobileNavItems = NAV_ITEMS.slice(0, 5);

  return (
    <div className="flex min-h-screen bg-[#F3F1F1] text-[#111111]">
      {/* Desktop collapsible sidebar */}
      <aside
        className={`hidden md:flex md:flex-col md:sticky md:top-0 md:h-screen shrink-0 bg-[#111111] text-white transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-[248px]'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          {!collapsed && (
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="font-display-heading text-lg font-bold tracking-wider text-white whitespace-nowrap shrink-0"
            >
              APERTE A CINTURA
            </button>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expandir barra lateral' : 'Recolher barra lateral'}
            className="mx-auto rounded-lg p-1.5 text-white/65 transition-colors hover:bg-white/10 hover:text-white"
            style={{ marginLeft: collapsed ? 'auto' : undefined, marginRight: collapsed ? 'auto' : 0 }}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Menu principal">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                title={collapsed ? item.label : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#C8102E] text-white'
                    : 'text-white/70 hover:bg-[#1B1B1B] hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!collapsed && <span>{item.label}</span>}
              </button>
            );
          })}

          {currentUser?.role === 'admin' && (
            <div className="mt-4 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => navigate('admin')}
                title={collapsed ? 'Administração' : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  view === 'admin'
                    ? 'bg-[#C8102E] text-white'
                    : 'text-white/70 hover:bg-[#1B1B1B] hover:text-white'
                }`}
              >
                <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!collapsed && <span>Painel admin</span>}
              </button>
            </div>
          )}
        </nav>

        <div className="border-t border-white/10 p-3">
          {!collapsed && (
            <div className="mb-2 px-3 py-1">
              <p className="truncate text-sm font-semibold text-white">{currentUser?.firstName}</p>
              <p className="truncate text-xs text-white/50">{currentUser?.email}</p>
            </div>
          )}
          <button
            type="button"
            onClick={logout}
            title={collapsed ? 'Terminar sessão' : undefined}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-white/65 transition-colors hover:bg-[#1B1B1B] hover:text-white whitespace-nowrap shrink-0"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>Terminar sessão</span>}
          </button>
        </div>
      </aside>

      {/* Main viewport */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-black/8 bg-white/95 px-4 backdrop-blur-md sm:px-8">
          <div className="flex min-w-0 items-center gap-2 text-sm">
            <span className="font-display-heading text-base font-bold tracking-wider text-[#111111] md:hidden whitespace-nowrap shrink-0">
              APERTE A CINTURA
            </span>
            <span className="hidden text-[#8A8A8A] md:inline">APERTE A CINTURA</span>
            <span className="hidden text-[#8A8A8A] md:inline" aria-hidden="true">
              /
            </span>
            <span className="hidden font-semibold text-[#111111] md:inline truncate">
              {VIEW_LABELS[view]}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('tips')}
              className="rounded-lg p-2 text-[#555555] transition-colors hover:bg-[#F3F1F1] hover:text-[#111111] md:hidden"
              aria-label="Dicas diárias"
            >
              <Lightbulb className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('settings')}
              className="inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#F3F1F1] whitespace-nowrap shrink-0"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-[11px] font-bold text-white">
                {(currentUser?.firstName?.[0] ?? 'A').toUpperCase()}
              </span>
              <span className="hidden sm:inline">{currentUser?.firstName}</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-6 pb-24 sm:px-8 sm:py-8 md:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile bottom navigation (compact <= 64px to stay well under 15% viewport height) */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around border-t border-white/10 bg-[#111111] px-2 text-white md:hidden"
        aria-label="Navegação móvel"
      >
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={`flex min-w-[56px] flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-[10px] font-medium transition-colors ${
                active ? 'text-[#C8102E]' : 'text-white/65 hover:text-white'
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="whitespace-nowrap">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Toasts */}
      {toasts.length > 0 && (
        <div
          className="fixed bottom-20 right-4 z-50 flex flex-col gap-2 sm:bottom-6 sm:right-6"
          aria-live="polite"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`flex max-w-sm items-start gap-2.5 rounded-xl px-4 py-3 text-xs font-medium shadow-lg animate-fade-in ${
                toast.type === 'error'
                  ? 'bg-[#A90E27] text-white'
                  : toast.type === 'info'
                    ? 'bg-[#1B1B1B] text-white'
                    : 'bg-[#111111] text-white border border-white/10'
              }`}
            >
              {toast.type === 'error' ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              ) : toast.type === 'info' ? (
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C8102E]" />
              )}
              <span className="flex-1 leading-snug">{toast.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Fechar notificação"
                className="text-white/60 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
