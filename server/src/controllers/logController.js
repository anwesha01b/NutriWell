import MealLog from '../models/MealLog.js';
import MealPlan from '../models/MealPlan.js';
import Ingredient from '../models/Ingredient.js';
import { computeItem, round } from '../services/nutrition.js';
import { SLOT_LABELS } from '../config/constants.js';
import ApiError from '../utils/ApiError.js';

// Dates are plain YYYY-MM-DD strings in the user's local calendar.
export function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function dateRange(end, days) {
  const [y, m, d] = end.split('-').map(Number);
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const dt = new Date(Date.UTC(y, m - 1, d - i));
    out.push(dt.toISOString().slice(0, 10));
  }
  return out;
}

export async function listForDate(req, res) {
  const date = req.validatedQuery.date || todayStr();
  const logs = await MealLog.find({ user: req.user._id, date }).sort({ createdAt: 1 });
  const totals = logs.reduce(
    (t, l) => ({ calories: t.calories + l.calories, protein: t.protein + l.protein, cost: t.cost + l.cost }),
    { calories: 0, protein: 0, cost: 0 }
  );
  res.json({
    date,
    logs,
    totals: { calories: round(totals.calories, 0), protein: round(totals.protein, 1), cost: round(totals.cost, 2) },
  });
}

export async function create(req, res) {
  const { date, slot, ingredientId, qty } = req.body;
  let { name, calories, protein, cost } = req.body;

  if (ingredientId) {
    const ing = await Ingredient.findById(ingredientId).lean();
    if (!ing) throw ApiError.notFound('Ingredient not found');
    const item = computeItem(ing, qty);
    name = name || `${ing.name} (${qty} ${ing.unit === 'piece' ? 'pc' : ing.unit})`;
    calories = item.calories;
    protein = item.protein;
    cost = item.cost;
  }

  const log = await MealLog.create({
    user: req.user._id,
    date,
    slot,
    name,
    calories: round(calories, 0),
    protein: round(protein, 1),
    cost: round(cost, 2),
    source: 'custom',
  });
  res.status(201).json({ log });
}

export async function createFromPlan(req, res) {
  const { date, slots } = req.body;
  const plan = req.user.activePlan ? await MealPlan.findOne({ _id: req.user.activePlan, user: req.user._id }) : null;
  if (!plan) throw ApiError.badRequest('Select a meal plan first to log meals from it');

  const docs = plan.meals
    .filter((m) => slots.includes(m.slot))
    .map((m) => ({
      user: req.user._id,
      date,
      slot: m.slot,
      name: m.name,
      calories: m.totals.calories,
      protein: m.totals.protein,
      cost: m.totals.outOfPocket,
      source: 'plan',
    }));
  const logs = await MealLog.insertMany(docs);
  res.status(201).json({ logs, message: `Logged ${logs.length} meal${logs.length === 1 ? '' : 's'} from your plan` });
}

export async function remove(req, res) {
  const log = await MealLog.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!log) throw ApiError.notFound('Log entry not found');
  res.json({ message: `Removed ${SLOT_LABELS[log.slot].toLowerCase()} entry` });
}

/** Per-day totals for charts. */
export async function summary(req, res) {
  const { days } = req.validatedQuery;
  const end = req.validatedQuery.end || todayStr();
  const range = dateRange(end, days);

  const rows = await MealLog.aggregate([
    { $match: { user: req.user._id, date: { $gte: range[0], $lte: range[range.length - 1] } } },
    {
      $group: {
        _id: '$date',
        calories: { $sum: '$calories' },
        protein: { $sum: '$protein' },
        cost: { $sum: '$cost' },
        meals: { $sum: 1 },
      },
    },
  ]);
  const byDate = Object.fromEntries(rows.map((r) => [r._id, r]));
  const series = range.map((date) => ({
    date,
    calories: round(byDate[date]?.calories || 0, 0),
    protein: round(byDate[date]?.protein || 0, 1),
    cost: round(byDate[date]?.cost || 0, 2),
    meals: byDate[date]?.meals || 0,
  }));

  const logged = series.filter((d) => d.meals > 0);
  const avg = (k) => (logged.length ? round(logged.reduce((s, d) => s + d[k], 0) / logged.length, 1) : 0);
  const p = req.user.preferences;

  res.json({
    series,
    targets: { calories: p.calorieTarget, protein: p.proteinTarget, budget: p.dailyBudget },
    stats: {
      daysLogged: logged.length,
      avgCalories: avg('calories'),
      avgProtein: avg('protein'),
      avgCost: avg('cost'),
      totalCost: round(series.reduce((s, d) => s + d.cost, 0), 2),
      proteinDaysMet: logged.filter((d) => d.protein >= p.proteinTarget).length,
      budgetDaysMet: logged.filter((d) => d.cost <= p.dailyBudget).length,
    },
  });
}
