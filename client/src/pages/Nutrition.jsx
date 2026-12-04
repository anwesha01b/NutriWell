import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2, UtensilsCrossed, Table2, BarChart3, LineChart } from 'lucide-react';
import { PageHeader, Card, EmptyState, ErrorState, Skeleton, ProgressBar } from '../components/ui';
import TargetBarChart from '../components/charts/TargetBarChart';
import LogMealModal from '../components/LogMealModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { catalogApi, logApi, planApi } from '../api/endpoints';
import { parseError } from '../api/client';
import useFetch from '../utils/useFetch';
import { SLOT_LABELS, SLOTS, dayLabel, inr, num, shiftDate, toDateStr } from '../utils/format';

function DayLog({ date, setDate, onAdd, refreshKey, onChanged }) {
  const { user } = useAuth();
  const toast = useToast();
  const p = user.preferences;
  const today = toDateStr();
  const { data, loading: fetching, error, reload } = useFetch(() => logApi.forDate(date), [date, refreshKey]);
  const loading = fetching && !data;

  const remove = async (id) => {
    try {
      const res = await logApi.remove(id);
      toast.success(res.message);
      onChanged(); // bumps refreshKey, which reloads this log and the trends
    } catch (err) {
      toast.error(parseError(err).message);
    }
  };

  const t = data?.totals;
  const rows = [
    ['Calories', t?.calories, p.calorieTarget, ' kcal', false],
    ['Protein', t?.protein, p.proteinTarget, ' g', false],
    ['Spent', t?.cost, p.dailyBudget, '', true],
  ];

  return (
    <Card
      title="Daily log"
      action={
        <button className="btn-primary h-8" onClick={onAdd}>
          <Plus className="size-4" /> Log meal
        </button>
      }
    >
      <div className="flex items-center justify-between mb-4 -mt-1">
        <button className="btn-ghost h-8 px-2" onClick={() => setDate(shiftDate(date, -1))} aria-label="Previous day">
          <ChevronLeft className="size-4" />
        </button>
        <p className="font-medium text-[14px]">
          {date === today ? 'Today' : dayLabel(date, { weekday: 'long' })}
          <span className="text-muted font-normal"> · {dayLabel(date, { day: 'numeric', month: 'short' })}</span>
        </p>
        <button
          className="btn-ghost h-8 px-2"
          onClick={() => setDate(shiftDate(date, 1))}
          disabled={date >= today}
          aria-label="Next day"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>

      {loading ? (
        <Skeleton className="h-60" />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <>
          <div className="space-y-3 mb-5">
            {rows.map(([label, v, target, unit, money]) => (
              <div key={label}>
                <div className="flex justify-between text-[13px] mb-1">
                  <span className="text-muted">{label}</span>
                  <span>
                    <span className="font-semibold">{money ? inr(v) : `${num(v)}${unit}`}</span>
                    <span className="text-subtle"> / {money ? inr(target) : `${num(target)}${unit}`}</span>
                  </span>
                </div>
                <ProgressBar value={v} max={target} overIsBad={money} label={label} />
              </div>
            ))}
          </div>

          {data.logs.length === 0 ? (
            <EmptyState icon={UtensilsCrossed} title="No meals logged" description="Add what you ate to track this day." />
          ) : (
            <div className="space-y-4">
              {SLOTS.filter((s) => data.logs.some((l) => l.slot === s)).map((slot) => (
                <div key={slot}>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-subtle mb-1">{SLOT_LABELS[slot]}</p>
                  <ul className="divide-y divide-line border border-line rounded-md">
                    {data.logs
                      .filter((l) => l.slot === slot)
                      .map((l) => (
                        <li key={l._id} className="flex items-center gap-3 px-3 py-2">
                          <div className="flex-1 min-w-0">
                            <p className="text-[14px] truncate">{l.name}</p>
                            <p className="text-[12px] text-muted">
                              {num(l.calories)} kcal · {num(l.protein, 1)} g · {inr(l.cost, true)}
                            </p>
                          </div>
                          <button
                            className="btn-ghost h-8 px-2 hover:text-clay-600"
                            onClick={() => remove(l._id)}
                            aria-label={`Delete ${l.name}`}
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </Card>
  );
}

function Trends({ refreshKey }) {
  const [days, setDays] = useState(7);
  const [view, setView] = useState('chart');
  const today = toDateStr();
  const { data, loading, error, reload } = useFetch(() => logApi.summary({ end: today, days }), [days, refreshKey]);

  const header = (
    <div className="flex flex-wrap items-center gap-2 mb-4">
      <div className="flex gap-1 p-1 bg-sage-100 rounded-md" role="group" aria-label="Time range">
        {[7, 14, 30].map((d) => (
          <button
            key={d}
            onClick={() => setDays(d)}
            aria-pressed={days === d}
            className={`px-3 h-7 rounded text-[13px] font-medium ${days === d ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'}`}
          >
            {d} days
          </button>
        ))}
      </div>
      <div className="ml-auto flex gap-1 p-1 bg-sage-100 rounded-md" role="group" aria-label="View">
        {[
          ['chart', BarChart3, 'Charts'],
          ['table', Table2, 'Table'],
        ].map(([v, Icon, label]) => (
          <button
            key={v}
            onClick={() => setView(v)}
            aria-pressed={view === v}
            className={`px-2.5 h-7 rounded text-[13px] font-medium flex items-center gap-1.5 ${view === v ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'}`}
          >
            <Icon className="size-3.5" /> {label}
          </button>
        ))}
      </div>
    </div>
  );

  if (loading && !data)
    return (
      <div>
        {header}
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4 mb-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
        <Skeleton className="h-72" />
      </div>
    );
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const { series, targets, stats } = data;
  const tiles = [
    ['Avg calories', `${num(stats.avgCalories)} kcal`, `target ${num(targets.calories)}`],
    ['Avg protein', `${num(stats.avgProtein)} g`, `target ${targets.protein} g`],
    ['Avg daily spend', inr(stats.avgCost), `budget ${inr(targets.budget)}`],
    ['Protein target met', `${stats.proteinDaysMet}/${stats.daysLogged}`, 'logged days'],
  ];

  return (
    <div>
      {header}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4 mb-4">
        {tiles.map(([label, value, sub]) => (
          <div key={label} className="card p-4">
            <p className="text-[13px] text-muted">{label}</p>
            <p className="text-[20px] font-semibold tracking-tight mt-1">{value}</p>
            <p className="text-[12px] text-subtle">{sub}</p>
          </div>
        ))}
      </div>

      {stats.daysLogged === 0 ? (
        <Card>
          <EmptyState
            icon={LineChart}
            title={`No meals logged in the last ${days} days`}
            description="Once you log meals, daily calories, protein and spending trends appear here."
          />
        </Card>
      ) : view === 'table' ? (
        <Card bodyClass="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead className="bg-sage-50 border-b border-line">
                <tr>
                  <th className="table-head px-4 py-2.5">Date</th>
                  <th className="table-head px-4 py-2.5 text-right">Meals</th>
                  <th className="table-head px-4 py-2.5 text-right">Calories</th>
                  <th className="table-head px-4 py-2.5 text-right">Protein</th>
                  <th className="table-head px-4 py-2.5 text-right">Spent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {[...series].reverse().map((d) => (
                  <tr key={d.date}>
                    <td className="px-4 py-2.5">{dayLabel(d.date, { weekday: 'short', day: 'numeric', month: 'short' })}</td>
                    <td className="px-4 py-2.5 text-right text-muted">{d.meals}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{num(d.calories)}</td>
                    <td className={`px-4 py-2.5 text-right tabular-nums ${d.meals && d.protein >= targets.protein ? 'text-forest-600 font-medium' : ''}`}>
                      {num(d.protein, 1)} g
                    </td>
                    <td className={`px-4 py-2.5 text-right tabular-nums ${d.cost > targets.budget ? 'text-clay-600 font-medium' : ''}`}>
                      {inr(d.cost, true)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          <Card title="Calories" description="Daily intake vs target">
            <TargetBarChart
              data={series}
              dataKey="calories"
              target={targets.calories}
              format={(v, axis) => (axis ? num(v) : `${num(v)} kcal`)}
            />
          </Card>
          <Card title="Protein" description="Daily protein vs target">
            <TargetBarChart
              data={series}
              dataKey="protein"
              target={targets.protein}
              format={(v, axis) => (axis ? num(v) : `${num(v, 1)} g`)}
            />
          </Card>
          <Card className="xl:col-span-2" title="Food spending" description="Daily spend vs budget · days over budget in clay">
            <TargetBarChart
              data={series}
              dataKey="cost"
              target={targets.budget}
              targetLabel="Budget"
              overIsBad
              format={(v, axis) => (axis ? `₹${num(v)}` : inr(v, true))}
            />
          </Card>
        </div>
      )}
    </div>
  );
}

export default function Nutrition() {
  const toast = useToast();
  const { user } = useAuth();
  const [date, setDate] = useState(toDateStr());
  const [modalOpen, setModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const support = useFetch(async () => {
    const [ing, active] = await Promise.all([catalogApi.ingredients(), planApi.active()]);
    return { ingredients: ing.ingredients, plan: active.plan };
  }, [user.activePlan]);

  return (
    <>
      <PageHeader
        title="Nutrition Analytics"
        description="Log meals and see how your calories, protein and spending track against your targets."
      />
      <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)] items-start">
        <DayLog
          date={date}
          setDate={setDate}
          onAdd={() => setModalOpen(true)}
          refreshKey={refreshKey}
          onChanged={() => setRefreshKey((k) => k + 1)}
        />
        <Trends refreshKey={refreshKey} />
      </div>
      <LogMealModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        date={date}
        plan={support.data?.plan}
        ingredients={support.data?.ingredients || []}
        onLogged={(msg) => {
          setModalOpen(false);
          setRefreshKey((k) => k + 1);
          toast.success(msg);
        }}
      />
    </>
  );
}
