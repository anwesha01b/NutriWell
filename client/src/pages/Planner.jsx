import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Info, ChefHat, ShoppingBasket, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { PageHeader, Card, Spinner, EmptyState, ErrorState, Skeleton } from '../components/ui';
import PreferenceFields, { normalizePrefs } from '../components/PreferenceFields';
import IngredientPicker from '../components/planner/IngredientPicker';
import PlanSummaryCard from '../components/planner/PlanSummaryCard';
import MealCard from '../components/planner/MealCard';
import SubstituteModal from '../components/planner/SubstituteModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { catalogApi, planApi } from '../api/endpoints';
import { parseError } from '../api/client';
import useFetch from '../utils/useFetch';
import { num } from '../utils/format';

export default function Planner() {
  const { user, setActivePlanId } = useAuth();
  const toast = useToast();

  const [inputs, setInputs] = useState(() => ({ ...user.preferences }));
  const [available, setAvailable] = useState([]);
  const [errors, setErrors] = useState({});
  const [formOpen, setFormOpen] = useState(true);

  const [plans, setPlans] = useState([]);
  const [viewType, setViewType] = useState('saver');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState('');
  const [selecting, setSelecting] = useState(null);
  const [swapTarget, setSwapTarget] = useState(null);

  const ingredients = useFetch(() => catalogApi.ingredients(), []);
  const latest = useFetch(() => planApi.latest(), []);

  // Restore the last generated pair of plans.
  useEffect(() => {
    if (!latest.data?.plans?.length) return;
    const ps = latest.data.plans;
    setPlans(ps);
    const active = ps.find((p) => p.isSelected);
    setViewType(active?.type || 'saver');
    setFormOpen(false);
    setAvailable(ps[0].inputs.availableIngredients || []);
    const { availableIngredients: _ignored, ...rest } = ps[0].inputs;
    setInputs(rest);
  }, [latest.data]);

  const generate = async (e) => {
    e.preventDefault();
    setGenerating(true);
    setGenError('');
    setErrors({});
    try {
      const res = await planApi.generate({ ...normalizePrefs(inputs), availableIngredients: available });
      setPlans(res.plans);
      setViewType('saver');
      setFormOpen(false);
      // Unselected plans are replaced on the server; keep the active one if it survived.
      toast.success('Two meal plans generated');
    } catch (err) {
      const { message, fields } = parseError(err);
      setErrors(fields);
      setGenError(message);
    } finally {
      setGenerating(false);
    }
  };

  const select = async (plan) => {
    setSelecting(plan._id);
    try {
      await planApi.select(plan._id);
      setPlans((ps) => ps.map((p) => ({ ...p, isSelected: p._id === plan._id })));
      setActivePlanId(plan._id);
      toast.success(`${plan.title} is now your active plan`);
    } catch (err) {
      toast.error(parseError(err).message);
    } finally {
      setSelecting(null);
    }
  };

  const onSubstituted = ({ plan, message }) => {
    setPlans((ps) => ps.map((p) => (p._id === plan._id ? plan : p)));
    setSwapTarget(null);
    toast.success(message);
  };

  const viewing = plans.find((p) => p.type === viewType) || plans[0];

  return (
    <>
      <PageHeader
        title="Smart Meal Planner"
        description="Set your budget and targets. The optimiser searches every recipe and portion combination for the best two plans."
      />

      <form onSubmit={generate} noValidate className="card mb-6">
        <button
          type="button"
          onClick={() => setFormOpen((o) => !o)}
          className="w-full flex items-center gap-3 px-5 py-4 text-left"
          aria-expanded={formOpen}
        >
          <SlidersHorizontal className="size-[18px] text-forest-700" />
          <div className="flex-1">
            <p className="font-semibold text-[15px]">Plan inputs</p>
            {!formOpen && (
              <p className="text-[13px] text-muted">
                ₹{inputs.dailyBudget}/day · {inputs.calorieTarget} kcal · {inputs.proteinTarget} g protein
                {available.length > 0 && ` · ${available.length} ingredients at home`}
              </p>
            )}
          </div>
          <ChevronDown className={`size-4 text-muted transition-transform ${formOpen ? 'rotate-180' : ''}`} />
        </button>

        {formOpen && (
          <div className="px-5 pb-5 border-t border-line pt-5">
            <div className="grid gap-8 lg:grid-cols-2">
              <PreferenceFields value={inputs} onChange={setInputs} errors={errors} idPrefix="plan" />
              {ingredients.loading ? (
                <Skeleton className="h-64" />
              ) : ingredients.error ? (
                <ErrorState message={ingredients.error} onRetry={ingredients.reload} />
              ) : (
                <IngredientPicker
                  ingredients={ingredients.data.ingredients}
                  selected={available}
                  onChange={setAvailable}
                />
              )}
            </div>
            {genError && (
              <p className="mt-5 text-sm text-clay-600 bg-clay-50 border border-clay-600/20 rounded-md px-3 py-2.5">
                {genError}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3 mt-6 pt-5 border-t border-line">
              <p className="text-[13px] text-muted flex items-center gap-1.5">
                <Info className="size-4" /> Inputs default to your profile. Changing them here doesn't update your profile.
              </p>
              <button className="btn-primary h-10 px-5" disabled={generating}>
                {generating ? <Spinner /> : <Sparkles className="size-4" />}
                {generating ? 'Optimising…' : plans.length ? 'Regenerate plans' : 'Generate meal plans'}
              </button>
            </div>
          </div>
        )}
      </form>

      {latest.loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      ) : latest.error ? (
        <ErrorState message={latest.error} onRetry={latest.reload} />
      ) : !viewing ? (
        <Card>
          <EmptyState
            icon={ChefHat}
            title="No meal plan yet"
            description="Fill in your inputs above and generate. You'll get a Budget Saver plan and a Balanced Nutrition plan to compare."
          />
        </Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 mb-6">
            {plans.map((p) => (
              <PlanSummaryCard
                key={p._id}
                plan={p}
                viewing={p._id === viewing._id}
                isActive={p.isSelected}
                onView={() => setViewType(p.type)}
                onSelect={() => select(p)}
                selecting={selecting === p._id}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-end justify-between gap-3 mb-3">
            <div>
              <h2 className="text-[17px] font-semibold">{viewing.title} · meal breakdown</h2>
              <p className="text-[13px] text-muted">
                Use <span className="font-medium text-ink">Swap</span> on any ingredient to see cheaper or
                higher-protein alternatives.
                {viewing.stats?.combinationsEvaluated &&
                  ` ${num(viewing.stats.combinationsEvaluated)} combinations evaluated.`}
              </p>
            </div>
            {viewing.isSelected && (
              <Link to="/grocery" className="btn-secondary">
                <ShoppingBasket className="size-4" /> Shopping list
              </Link>
            )}
          </div>

          {viewing.notes?.length > 0 && (
            <ul className="mb-4 space-y-1.5">
              {viewing.notes.map((n) => (
                <li key={n} className="flex items-start gap-2 text-[13px] text-muted">
                  <Info className="size-4 mt-0.5 shrink-0 text-forest-600" /> {n}
                </li>
              ))}
            </ul>
          )}

          <div className="grid gap-4 lg:grid-cols-2">
            {viewing.meals.map((meal, mealIndex) => (
              <MealCard
                key={meal.slot}
                meal={meal}
                onSwap={(itemIndex) => setSwapTarget({ mealIndex, itemIndex })}
              />
            ))}
          </div>

          <SubstituteModal
            planId={viewing._id}
            target={swapTarget}
            onClose={() => setSwapTarget(null)}
            onApplied={onSubstituted}
          />
        </>
      )}
    </>
  );
}
