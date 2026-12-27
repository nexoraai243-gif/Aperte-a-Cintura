import { AdminView } from './components/AdminView';
import { AppShell } from './components/AppShell';
import { AuthView } from './components/AuthView';
import { DashboardView } from './components/DashboardView';
import { LandingPage } from './components/LandingPage';
import { NutritionView } from './components/NutritionView';
import { OnboardingFlow } from './components/OnboardingFlow';
import { ProgramView } from './components/ProgramView';
import { ProgressView } from './components/ProgressView';
import { SettingsView } from './components/SettingsView';
import { TipsView } from './components/TipsView';
import { WorkoutsView } from './components/WorkoutsView';
import { AppProvider, useApp } from './context/AppContext';

function AppRouter() {
  const { view, isLoading } = useApp();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111111] text-white">
        <span className="font-display-heading text-2xl font-bold tracking-wider">APERTE A CINTURA</span>
      </div>
    );
  }

  if (view === 'landing') return <LandingPage />;
  if (view === 'auth') return <AuthView />;
  if (view === 'onboarding') return <OnboardingFlow />;

  return (
    <AppShell>
      {view === 'dashboard' && <DashboardView />}
      {view === 'plan' && <ProgramView />}
      {view === 'nutrition' && <NutritionView />}
      {view === 'workouts' && <WorkoutsView />}
      {view === 'progress' && <ProgressView />}
      {view === 'tips' && <TipsView />}
      {view === 'settings' && <SettingsView />}
      {view === 'admin' && <AdminView />}
    </AppShell>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
