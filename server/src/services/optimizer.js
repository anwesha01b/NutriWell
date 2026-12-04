/**
 * NutriWell meal optimizer
 * -------------------------
 * A constraint-based search that builds a one-day plan (breakfast, lunch,
 * evening snack, dinner) from recipe templates and ingredient data in MongoDB.
 *
 * 1. Filter    – drop every recipe containing an ingredient the user cannot eat
 *                (diet level) or is allergic to.
 * 2. Expand    – each remaining recipe becomes several "options": the recipe at
 *                portion sizes 0.5x–2.5x. Quantities are rounded to realistic
 *                amounts (whole rotis/eggs, 5 g steps) and cost/nutrition are
 *                computed from the ingredient documents. Options whose calories
 *                are far from the slot's expected share are discarded.
 * 3. Search    – depth-first branch-and-bound over the four slots. Hard
 *                constraints: total calories within ±tol of target, protein at
 *                least protMin × target, out-of-pocket cost within budget.
 *                Branches are pruned using suffix bounds (min cost, min/max
 *                calories, max protein of the remaining slots).
 * 4. Objective – two strategies score feasible plans differently:
 *                • saver    – minimise out-of-pocket cost (+ tiny penalties)
 *                • balanced – minimise deviation from calorie/protein/macro
 *                             targets and slot shares, reward variety,
 *                             with cost as a light secondary term.
 * 5. Relax     – if nothing is feasible, constraints are relaxed step by step
 *                and the plan carries a note explaining what was relaxed.
 *
 * Ingredients the user already has are counted as ₹0 out-of-pocket, so the
 * optimizer naturally prefers recipes that use them.
 */
import Recipe from '../models/Recipe.js';
import '../models/Ingredient.js'; // registers the model used by populate()
import { DIET_LEVELS, MEAL_SLOTS, SLOT_CALORIE_SHARE, SLOT_LABELS } from '../config/constants.js';
import { computeItem, roundQty, sumTotals, roundItem, roundTotals, round } from './nutrition.js';

const PORTIONS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5];

const RELAXATION_LEVELS = [
  { calTol: 0.08, protMin: 1.0, budgetHard: true, note: null },
  {
    calTol: 0.12,
    protMin: 0.9,
    budgetHard: true,
    note: 'Calorie and protein targets were relaxed slightly (±12% calories, ≥90% protein) to fit your budget.',
  },
  {
    calTol: 0.2,
    protMin: 0,
    budgetHard: true,
    note: 'Your protein target could not be met within this budget. Protein was maximised as far as the budget allows.',
  },
  {
    calTol: 0.3,
    protMin: 0,
    budgetHard: false,
    note: 'No combination fits within your daily budget. This is the closest plan found – consider raising the budget.',
  },
];

export function isRecipeAllowed(recipe, diet, allergies) {
  const level = DIET_LEVELS[diet];
  return recipe.items.every(
    ({ ingredient }) =>
      DIET_LEVELS[ingredient.diet] <= level && !ingredient.allergens.some((a) => allergies.includes(a))
  );
}

/** Build every (recipe, portion) option for one slot. */
function buildOptions(recipes, slot, ctx) {
  const target = ctx.calorieTarget * SLOT_CALORIE_SHARE[slot];
  const lo = target * 0.6;
  const hi = target * 1.4;
  const options = [];

  for (const recipe of recipes) {
    const seen = new Set();
    for (const portion of PORTIONS) {
      const items = recipe.items.map(({ ingredient, qty }) =>
        computeItem(ingredient, roundQty(qty * portion, ingredient.unit), ctx.available)
      );
      const key = items.map((i) => i.qty).join('|');
      if (seen.has(key)) continue; // rounding made two portions identical
      seen.add(key);

      const t = sumTotals(items);
      if (t.calories < lo || t.calories > hi) continue;

      // Main protein source – used for the variety rule.
      const main = items.reduce((a, b) => (b.protein > a.protein ? b : a));
      options.push({
        recipe,
        portion,
        items,
        cost: t.outOfPocket,
        fullCost: t.cost,
        calories: t.calories,
        protein: t.protein,
        carbs: t.carbs,
        fat: t.fat,
        slotDev: Math.abs(t.calories - target) / ctx.calorieTarget,
        main: String(main.ingredient),
      });
    }
  }
  return options;
}

function scorePlan(mode, chosen, sums, ctx) {
  const { calorieTarget: C, proteinTarget: P, dailyBudget: B } = ctx;
  const calDev = Math.abs(sums.calories - C) / C;
  const shortfall = Math.max(0, P - sums.protein);
  const overBudget = Math.max(0, sums.cost - B);

  if (mode === 'saver') {
    // Cost in rupees dominates; shortfall and calorie deviation only break ties
    // or matter when constraints have been relaxed.
    return sums.cost + shortfall * 2 + calDev * 5 + overBudget * 10;
  }

  // balanced
  const protScore = shortfall > 0 ? (shortfall / P) * 3 : (Math.max(0, sums.protein - 1.6 * P) / P) * 0.5;
  const carbPct = (sums.carbs * 4) / sums.calories;
  const fatPct = (sums.fat * 9) / sums.calories;
  const macroDev =
    Math.max(0, carbPct - 0.6) + Math.max(0, 0.45 - carbPct) + Math.max(0, fatPct - 0.32) + Math.max(0, 0.18 - fatPct);
  let slotDev = 0;
  for (const o of chosen) slotDev += o.slotDev;

  // Variety: avoid the same main protein source in consecutive main meals.
  let variety = 0;
  if (chosen[0].main === chosen[1].main) variety += 0.15;
  if (chosen[1].main === chosen[3].main) variety += 0.2;
  if (chosen[0].main === chosen[3].main) variety += 0.1;

  return calDev * 2 + protScore + macroDev * 1.5 + slotDev * 0.6 + variety + (sums.cost / B) * 0.35 + overBudget / B * 5;
}

function search(mode, slotOptions, ctx, level) {
  const { calorieTarget: C, proteinTarget: P, dailyBudget: B } = ctx;
  const n = slotOptions.length;
  const calMin = C * (1 - level.calTol);
  const calMax = C * (1 + level.calTol);
  const protMin = P * level.protMin;

  // Suffix bounds over the remaining slots, used for pruning.
  const suf = { minCost: Array(n + 1).fill(0), minCal: Array(n + 1).fill(0), maxCal: Array(n + 1).fill(0), maxProt: Array(n + 1).fill(0) };
  for (let i = n - 1; i >= 0; i--) {
    const opts = slotOptions[i];
    suf.minCost[i] = suf.minCost[i + 1] + Math.min(...opts.map((o) => o.cost));
    suf.minCal[i] = suf.minCal[i + 1] + Math.min(...opts.map((o) => o.calories));
    suf.maxCal[i] = suf.maxCal[i + 1] + Math.max(...opts.map((o) => o.calories));
    suf.maxProt[i] = suf.maxProt[i + 1] + Math.max(...opts.map((o) => o.protein));
  }

  let best = null;
  let bestScore = Infinity;
  let explored = 0;
  const chosen = new Array(n);
  const sums = { cost: 0, calories: 0, protein: 0, carbs: 0, fat: 0 };

  function dfs(depth) {
    if (depth === n) {
      explored++;
      if (sums.calories < calMin || sums.calories > calMax) return;
      if (sums.protein < protMin) return;
      if (level.budgetHard && sums.cost > B + 1e-9) return;
      const s = scorePlan(mode, chosen, sums, ctx);
      if (s < bestScore) {
        bestScore = s;
        best = chosen.slice();
      }
      return;
    }
    // Bound checks for the remaining slots.
    if (sums.calories + suf.minCal[depth] > calMax) return;
    if (sums.calories + suf.maxCal[depth] < calMin) return;
    if (sums.protein + suf.maxProt[depth] < protMin) return;
    const costLB = sums.cost + suf.minCost[depth];
    if (level.budgetHard && costLB > B + 1e-9) return;
    if (mode === 'saver' && costLB >= bestScore) return; // score ≥ cost, so this branch cannot win

    for (const o of slotOptions[depth]) {
      chosen[depth] = o;
      sums.cost += o.cost;
      sums.calories += o.calories;
      sums.protein += o.protein;
      sums.carbs += o.carbs;
      sums.fat += o.fat;
      dfs(depth + 1);
      sums.cost -= o.cost;
      sums.calories -= o.calories;
      sums.protein -= o.protein;
      sums.carbs -= o.carbs;
      sums.fat -= o.fat;
    }
  }

  dfs(0);
  return { best, explored };
}

function toPlan(type, chosen, ctx, level, explored) {
  const meals = chosen.map((o, i) => {
    const items = o.items.map(roundItem);
    return {
      slot: MEAL_SLOTS[i],
      recipe: o.recipe._id,
      name: o.recipe.name,
      portion: o.portion,
      items,
      totals: roundTotals(sumTotals(items)),
    };
  });
  const totals = roundTotals(sumTotals(meals.flatMap((m) => m.items)));

  const notes = [];
  if (level.note) notes.push(level.note);
  const usedAvailable = new Set(meals.flatMap((m) => m.items.filter((i) => i.available).map((i) => i.name)));
  if (usedAvailable.size) {
    notes.push(`Uses ingredients you already have: ${[...usedAvailable].join(', ')}.`);
  }
  if (ctx.dailyBudget - totals.outOfPocket >= 5) {
    notes.push(`Leaves ₹${round(ctx.dailyBudget - totals.outOfPocket, 0)} of your ₹${ctx.dailyBudget} daily budget unspent.`);
  }

  return {
    type,
    title: type === 'saver' ? 'Budget Saver' : 'Balanced Nutrition',
    meals,
    totals,
    notes,
    stats: { combinationsEvaluated: explored },
  };
}

/**
 * Generate the two plan alternatives.
 * @param {object} input dailyBudget, calorieTarget, proteinTarget, diet, allergies, availableIngredients
 */
export async function generatePlans(input) {
  const ctx = {
    ...input,
    allergies: input.allergies || [],
    available: new Set((input.availableIngredients || []).map(String)),
  };

  const recipes = await Recipe.find().populate('items.ingredient').lean();
  const allowed = recipes.filter(
    (r) => r.items.every((i) => i.ingredient) && isRecipeAllowed(r, ctx.diet, ctx.allergies)
  );

  const slotOptions = MEAL_SLOTS.map((slot) =>
    buildOptions(
      allowed.filter((r) => r.slot === slot),
      slot,
      ctx
    )
  );

  const empty = MEAL_SLOTS.filter((_, i) => slotOptions[i].length === 0);
  if (empty.length) {
    const err = new Error(
      `No ${empty.map((s) => SLOT_LABELS[s].toLowerCase()).join(', ')} options match your diet, allergies and calorie target. Try relaxing your allergy filters or adjusting the calorie target.`
    );
    err.status = 422;
    throw err;
  }

  // Cheapest-first ordering lets the saver search find tight bounds early.
  const byCost = slotOptions.map((opts) => [...opts].sort((a, b) => a.cost - b.cost));

  const plans = [];
  for (const mode of ['saver', 'balanced']) {
    let result = null;
    for (const level of RELAXATION_LEVELS) {
      const { best, explored } = search(mode, byCost, ctx, level);
      if (best) {
        result = toPlan(mode, best, ctx, level, explored);
        break;
      }
    }
    if (!result) {
      const err = new Error('Could not build a meal plan with these settings. Try a higher budget or calorie target.');
      err.status = 422;
      throw err;
    }
    plans.push(result);
  }

  const sig = (p) => p.meals.map((m) => `${m.recipe}:${m.portion}`).join(',');
  if (sig(plans[0]) === sig(plans[1])) {
    plans[1].notes.unshift('Your constraints are tight, so both strategies arrived at the same plan.');
  }
  return plans;
}
