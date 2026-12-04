import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Wallet, Flame, Dumbbell, CalendarRange, ChefHat, ArrowRight, Plus, UtensilsCrossed } from 'lucide-react';
import { PageHeader, Card, EmptyState, ErrorState, Skeleton, Spinner } from '../components/ui';
import StatTile from '../components/StatTile';
import TargetBarChart from '../components/charts/TargetBarChart';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { logApi, planApi } from '../api/endpoints';
import { parseError } from '../api/client';
import useFetch from '../utils/useFetch';
import { SLOT_LABELS, SLOTS, inr, num, toDateStr } from '../utils/format';

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const p = user.preferences;
  const today = toDateStr();
  const [logging, setLogging] = useState(null);

  const { data, loading: fetching, error, reload } = useFetch(async () => {
    const [todayLogs, summary, active] = await Promise.all([
      logApi.forDate(today),
      logApi.summary({ end: today, days: 7 }),
      planApi.active(),
    ]);
    return { todayLogs, summary, plan: active.plan };
  }, [today, user.activePlan]);

  const logMeal = async (slot) => {
    setLogging(slot);
    try {
      const res = await logApi.fromPlan({ date: today, slots: [slot] });
      toast.success(res.message);
      reload();
    } catch (err) {
      toast.error(parseError(err).message);
    } finally {
      setLogging(null);
    }
  };

  const firstName = user.name.split(' ')[0];

  if (error) {
    return (
      <>
        <PageHeader title={`Good to see you, ${firstName}`} />
        <ErrorState message={error} onRetry={reload} />
      </>
    );
  }

  const loading = fetching && !data; // skeletons only on first load, not on refresh
  const t = data?.todayLogs.totals;
  const stats = data?.summary.stats;
  const plan = data?.plan;
  const loggedSlots = new Set(data?.todayLogs.logs.map((l) => l.slot));

  return (
    <>
      <PageHeader
        title={`Good to see you, ${firstName}`}
        description="Today's budget and nutrition at a glance."
        actions={
          <>
            <Link to="/nutrition" className="btn-secondary">
              <Plus className="size-4" /> Log a meal
            </Link>
            <Link to="/planner" className="btn-primary">
              <ChefHat className="size-4" /> Plan meals
            </Link>
          </>
        }
      />

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 mb-6">
        {loading ? (
          Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-[132px]" />)
        ) : (
          <>
            <StatTile
              icon={Wallet}
              label="Spent today"
              value={t.cost}
              target={p.dailyBudget}
              display={inr(t.cost)}
              targetDisplay={inr(p.dailyBudget)}
              overIsBad
              footnote={
                t.cost > p.dailyBudget
                  ? `${inr(t.cost - p.dailyBudget)} over budget`
                  : `${inr(p.dailyBudget - t.cost)} left today`
              }
            />
            <StatTile
              icon={Flame}
              label="Calories today"
              value={t.calories}
              target={p.calorieTarget}
              display={num(t.calories)}
              targetDisplay={`${num(p.calorieTarget)} kcal`}
            />
            <StatTile
              icon={Dumbbell}
              label="Protein today"
              value={t.protein}
              target={p.proteinTarget}
              display={`${num(t.protein)} g`}
              targetDisplay={`${p.proteinTarget} g`}
              footnote={
                t.protein >= p.proteinTarget
                  ? 'Protein target reached'
                  : `${num(p.proteinTarget - t.protein)} g to go`
              }
            />
            <StatTile
              icon={CalendarRange}
              label="Spent this week"
              value={stats.totalCost}
              target={p.dailyBudget * 7}
              display={inr(stats.totalCost)}
              targetDisplay={inr(p.dailyBudget * 7)}
              overIsBad
              footnote={`${stats.daysLogged} of 7 days logged`}
            />
          </>
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-3 mb-6">
        <Card
          className="xl:col-span-2"
          title="Weekly spending"
          description="Daily food spend from logged meals against your budget"
          action={
            <Link to="/nutrition" className="text-[13px] text-forest-700 font-medium hover:underline whitespace-nowrap">
              Full analytics
            </Link>
          }
        >
          {loading ? (
            <Skeleton className="h-[220px]" />
          ) : stats.daysLogged === 0 ? (
            <EmptyState
              icon={Wallet}
              title="No spending logged this week"
              description="Log meals from your plan and your daily spend will appear here."
            />
          ) : (
            <TargetBarChart
              data={data.summary.series}
              dataKey="cost"
              target={p.dailyBudget}
              targetLabel="Daily budget"
              overIsBad
              format={(v, axis) => (axis ? `₹${num(v)}` : inr(v, true))}
            />
          )}
        </Card>

        <Card title="Today's meals" description={new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}>
          {loading ? (
            <Skeleton className="h-[220px]" />
          ) : data.todayLogs.logs.length === 0 ? (
            <EmptyState
              icon={UtensilsCrossed}
              title="Nothing logged yet"
              description={plan ? 'Tick off meals from your plan below as you eat them.' : 'Log what you eat to track progress.'}
            />
          ) : (
            <ul className="divide-y divide-line -my-2">
              {data.todayLogs.logs.map((l) => (
                <li key={l._id} className="py-2.5 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] text-subtle">{SLOT_LABELS[l.slot]}</p>
                    <p className="text-[14px] truncate">{l.name}</p>
                  </div>
                  <div className="text-right text-[12px] text-muted">
                    <p className="text-ink font-medium text-[13px]">{inr(l.cost)}</p>
                    {num(l.calories)} kcal · {num(l.protein)} g
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card
        title={plan ? `Active plan · ${plan.title}` : 'Active meal plan'}
        description={
          plan
            ? `${inr(plan.totals.outOfPocket)} · ${num(plan.totals.calories)} kcal · ${num(plan.totals.protein)} g protein per day`
            : undefined
        }
        action={
          plan && (
            <Link to="/planner" className="btn-ghost h-8 text-[13px] text-forest-700">
              Open planner <ArrowRight className="size-4" />
            </Link>
          )
        }
      >
        {loading ? (
          <Skeleton className="h-32" />
        ) : !plan ? (
          <EmptyState
            icon={ChefHat}
            title="No plan selected"
            description="Generate a Budget Saver or Balanced Nutrition plan and choose one to follow."
            action={
              <Link to="/planner" className="btn-primary">
                Go to planner
              </Link>
            }
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {SLOTS.map((slot) => {
              const meal = plan.meals.find((m) => m.slot === slot);
              if (!meal) return null;
              const done = loggedSlots.has(slot);
              return (
                <div key={slot} className="rounded-md border border-line p-3.5 flex flex-col">
                  <p className="text-[12px] text-subtle uppercase tracking-wide font-medium">{SLOT_LABELS[slot]}</p>
                  <p className="font-medium mt-0.5 leading-snug">{meal.name}</p>
                  <p className="text-[12px] text-muted mt-1">
                    {inr(meal.totals.outOfPocket)} · {num(meal.totals.calories)} kcal · {num(meal.totals.protein)} g
                  </p>
                  <button
                    className={`mt-3 h-8 text-[13px] ${done ? 'btn-ghost' : 'btn-secondary'}`}
                    onClick={() => logMeal(slot)}
                    disabled={logging === slot}
                  >
                    {logging === slot ? <Spinner /> : <Plus className="size-4" />}
                    {done ? 'Log again' : 'Log as eaten'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </>
  );
}
