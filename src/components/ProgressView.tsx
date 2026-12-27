import { useState, type FormEvent } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Eye, EyeOff, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PROGRAM_PHASES } from '../data/program';

const CHECKIN_DAYS = [1, 6, 11, 16, 20];

export function ProgressView() {
  const {
    measurements,
    progress,
    workoutHistory,
    preferences,
    saveMeasurement,
    updatePreferences,
    programDays,
  } = useApp();

  const hideNumbers = preferences?.hideWaistNumbers ?? false;

  const [selectedDay, setSelectedDay] = useState<number>(1);
  const existingForDay = measurements.find((m) => m.programDay === selectedDay);

  const [waistInput, setWaistInput] = useState(
    existingForDay?.waistCm != null ? String(existingForDay.waistCm) : '',
  );
  const [energy, setEnergy] = useState(existingForDay?.energyLevel ?? 3);
  const [sleepHours, setSleepHours] = useState(
    existingForDay?.sleepHours != null ? String(existingForDay.sleepHours) : '7',
  );
  const [notes, setNotes] = useState(existingForDay?.notes ?? '');
  const [formError, setFormError] = useState('');

  const handleSelectDay = (day: number) => {
    setSelectedDay(day);
    const ex = measurements.find((m) => m.programDay === day);
    setWaistInput(ex?.waistCm != null ? String(ex.waistCm) : '');
    setEnergy(ex?.energyLevel ?? 3);
    setSleepHours(ex?.sleepHours != null ? String(ex.sleepHours) : '7');
    setNotes(ex?.notes ?? '');
    setFormError('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    let parsedWaist: number | null = null;
    if (waistInput.trim()) {
      const w = Number(waistInput);
      if (!Number.isFinite(w) || w < 45 || w > 200) {
        setFormError('Indique uma medida de cintura válida entre 45 e 200 cm, ou deixe em branco.');
        return;
      }
      parsedWaist = w;
    }
    const parsedSleep = Number(sleepHours);
    if (!Number.isFinite(parsedSleep) || parsedSleep < 1 || parsedSleep > 16) {
      setFormError('Indique horas de sono entre 1 e 16.');
      return;
    }
    saveMeasurement({
      programDay: selectedDay,
      waistCm: parsedWaist,
      energyLevel: energy,
      sleepHours: parsedSleep,
      notes,
    });
  };

  const waistChartData = CHECKIN_DAYS.map((day) => {
    const found = measurements.find((m) => m.programDay === day);
    return {
      label: `Dia ${day}`,
      cintura: found?.waistCm ?? null,
    };
  }).filter((d) => d.cintura !== null);

  const phaseConsistencyData = PROGRAM_PHASES.map((phase) => {
    const days = programDays.filter((d) => d.phase === phase.id);
    const done = days.filter((d) => progress?.tasksByDay[d.day]?.dayCompleted).length;
    return {
      phase: phase.name,
      dias: done,
    };
  });

  const completedDaysCount = Object.values(progress?.tasksByDay ?? {}).filter((t) => t.dayCompleted).length;
  const totalTasksDone = Object.values(progress?.tasksByDay ?? {}).reduce(
    (acc, t) =>
      acc +
      (t.nutrition ? 1 : 0) +
      (t.activity ? 1 : 0) +
      (t.hydration ? 1 : 0) +
      (t.habit ? 1 : 0),
    0,
  );
  const avgEnergy = measurements.length
    ? (measurements.reduce((a, m) => a + m.energyLevel, 0) / measurements.length).toFixed(1)
    : '—';

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display-heading text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            Minha evolução
          </h1>
          <p className="mt-1 text-sm text-[#666666]">
            Acompanhe consistência, energia, descanso e check-ins nos dias 1, 6, 11, 16 e 20.
          </p>
        </div>

        <button
          type="button"
          onClick={() => updatePreferences({ hideWaistNumbers: !hideNumbers })}
          className="inline-flex items-center gap-2 rounded-lg border border-black/15 bg-white px-4 py-2 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white self-start shrink-0"
        >
          {hideNumbers ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          <span>{hideNumbers ? 'Mostrar medidas em cm' : 'Ocultar medidas (só hábitos)'}</span>
        </button>
      </div>

      {/* KPI summary row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-xs text-[#8A8A8A]">Dias concluídos</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#111111]">
            {completedDaysCount}
            <span className="text-sm font-normal text-[#8A8A8A]">/20</span>
          </p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-xs text-[#8A8A8A]">Hábitos cumpridos</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#C8102E]">{totalTasksDone}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-xs text-[#8A8A8A]">Treinos registados</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#111111]">
            {workoutHistory.length}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-xs text-[#8A8A8A]">Energia média</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#111111]">
            {avgEnergy}
            {avgEnergy !== '—' && <span className="text-sm font-normal text-[#8A8A8A]">/5</span>}
          </p>
        </div>
      </div>

      {/* Honest scientific note */}
      <div className="flex items-start gap-3 rounded-xl bg-[#111111] px-5 py-4 text-xs leading-relaxed text-white/80">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#C8102E]" aria-hidden="true" />
        <p>
          Nem toda a variação na fita métrica representa perda ou ganho de gordura. A circunferência da cintura pode variar naturalmente por causa da digestão, inchaço, retenção de líquidos, postura e forma de medir.
        </p>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        {!hideNumbers && (
          <section className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-7">
            <h2 className="text-base font-semibold text-[#111111]">
              Evolução da cintura (cm)
            </h2>
            <p className="mt-0.5 text-xs text-[#8A8A8A]">
              Registos opcionais nos dias 1, 6, 11, 16 e 20
            </p>
            <div className="mt-5 h-64 w-full">
              {waistChartData.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center rounded-xl bg-[#F3F1F1] px-6 text-center">
                  <p className="text-sm font-medium text-[#111111]">Ainda sem medidas registadas</p>
                  <p className="mt-1 text-xs text-[#666666]">
                    Use o formulário abaixo para registar o seu primeiro check-in ou acompanhe apenas hábitos.
                  </p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={waistChartData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E0E0" />
                    <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#666666' }} />
                    <YAxis
                      domain={['dataMin - 2', 'dataMax + 2']}
                      tick={{ fontSize: 12, fill: '#666666' }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#111111',
                        border: 'none',
                        borderRadius: '10px',
                        color: '#FFFFFF',
                        fontSize: '12px',
                      }}
                      formatter={(val: unknown) => [`${val} cm`, 'Cintura']}
                    />
                    <Line
                      type="monotone"
                      dataKey="cintura"
                      stroke="#C8102E"
                      strokeWidth={3}
                      dot={{ r: 5, fill: '#C8102E', stroke: '#FFFFFF', strokeWidth: 2 }}
                      activeDot={{ r: 7 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </section>
        )}

        <section
          className={`rounded-2xl bg-white p-6 shadow-sm ${
            hideNumbers ? 'lg:col-span-12' : 'lg:col-span-5'
          }`}
        >
          <h2 className="text-base font-semibold text-[#111111]">
            Consistência por fase
          </h2>
          <p className="mt-0.5 text-xs text-[#8A8A8A]">Dias concluídos em cada fase (máximo 5)</p>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={phaseConsistencyData} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E0E0" vertical={false} />
                <XAxis dataKey="phase" tick={{ fontSize: 12, fill: '#666666' }} />
                <YAxis domain={[0, 5]} allowDecimals={false} tick={{ fontSize: 12, fill: '#666666' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111111',
                    border: 'none',
                    borderRadius: '10px',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                  formatter={(val: unknown) => [`${val} dias`, 'Concluídos']}
                />
                <Bar dataKey="dias" fill="#111111" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Check-in form */}
      <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
        <h2 className="font-display-heading text-2xl font-bold text-[#111111]">
          Registar check-in
        </h2>
        <p className="mt-1 text-xs text-[#666666]">
          Escolha um dos dias de acompanhamento abaixo.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {CHECKIN_DAYS.map((day) => {
            const hasEntry = measurements.some((m) => m.programDay === day);
            return (
              <button
                key={day}
                type="button"
                onClick={() => handleSelectDay(day)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold tabular-nums transition-colors ${
                  selectedDay === day
                    ? 'bg-[#C8102E] text-white'
                    : hasEntry
                      ? 'bg-[#111111] text-white'
                      : 'bg-[#F3F1F1] text-[#333333] hover:bg-black/10'
                }`}
              >
                Dia {day}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {!hideNumbers && (
            <div>
              <label htmlFor="pg-waist" className="mb-1.5 block text-xs font-semibold">
                Cintura em cm (opcional)
              </label>
              <input
                id="pg-waist"
                type="number"
                min={45}
                max={200}
                step="0.5"
                value={waistInput}
                onChange={(e) => setWaistInput(e.target.value)}
                placeholder="Ex.: 82"
                className="w-full rounded-lg border border-black/15 px-3.5 py-2.5 text-sm tabular-nums focus:border-[#C8102E] focus:outline-none"
              />
            </div>
          )}

          <div>
            <span className="mb-1.5 block text-xs font-semibold">Nível de energia (1 a 5)</span>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setEnergy(lvl)}
                  className={`flex-1 rounded-lg border py-2.5 text-xs font-semibold tabular-nums transition-colors ${
                    energy === lvl
                      ? 'border-[#C8102E] bg-[#C8102E] text-white'
                      : 'border-black/15 text-[#333333] hover:bg-[#F3F1F1]'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="pg-sleep" className="mb-1.5 block text-xs font-semibold">
              Horas de sono
            </label>
            <input
              id="pg-sleep"
              type="number"
              min={1}
              max={16}
              step="0.5"
              value={sleepHours}
              onChange={(e) => setSleepHours(e.target.value)}
              className="w-full rounded-lg border border-black/15 px-3.5 py-2.5 text-sm tabular-nums focus:border-[#C8102E] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="pg-notes" className="mb-1.5 block text-xs font-semibold">
              Como se sentiu (opcional)
            </label>
            <input
              id="pg-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex.: menos inchado(a), mais disposto(a)"
              className="w-full rounded-lg border border-black/15 px-3.5 py-2.5 text-sm focus:border-[#C8102E] focus:outline-none"
            />
          </div>

          {formError && (
            <div className="sm:col-span-2 lg:col-span-4 rounded-lg border border-[#C8102E]/25 bg-[#C8102E]/5 px-3.5 py-2 text-xs font-medium text-[#A90E27]">
              {formError}
            </div>
          )}

          <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
            <button
              type="submit"
              className="rounded-lg bg-[#C8102E] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#A90E27]"
            >
              Guardar registo do Dia {selectedDay}
            </button>
          </div>
        </form>
      </section>

      {/* Saved records table */}
      {measurements.length > 0 && (
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-[#111111]">Registos guardados</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-black/8 text-xs text-[#8A8A8A]">
                  <th className="py-2.5 pr-4 font-medium">Dia</th>
                  {!hideNumbers && <th className="py-2.5 pr-4 font-medium">Cintura</th>}
                  <th className="py-2.5 pr-4 font-medium">Energia</th>
                  <th className="py-2.5 pr-4 font-medium">Sono</th>
                  <th className="py-2.5 pr-4 font-medium">Nota</th>
                  <th className="py-2.5 font-medium">Data</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/6">
                {measurements.map((m) => (
                  <tr key={m.id}>
                    <td className="py-3 pr-4 font-semibold tabular-nums text-[#111111]">
                      Dia {m.programDay}
                    </td>
                    {!hideNumbers && (
                      <td className="py-3 pr-4 font-mono tabular-nums text-[#C8102E]">
                        {m.waistCm != null ? `${m.waistCm} cm` : '—'}
                      </td>
                    )}
                    <td className="py-3 pr-4 tabular-nums text-[#444444]">{m.energyLevel}/5</td>
                    <td className="py-3 pr-4 tabular-nums text-[#444444]">{m.sleepHours} h</td>
                    <td className="py-3 pr-4 text-xs text-[#666666]">{m.notes || '—'}</td>
                    <td className="py-3 text-xs tabular-nums text-[#8A8A8A]">
                      {new Date(m.date).toLocaleDateString('pt-AO')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
