// Pure helpers for turning ingredient quantities into cost and nutrition.

export const round = (n, d = 1) => {
  const p = 10 ** d;
  return Math.round(n * p) / p;
};

/** Round a quantity to something a person would actually measure. */
export function roundQty(qty, unit) {
  if (unit === 'piece') return Math.max(1, Math.round(qty));
  return Math.max(5, Math.round(qty / 5) * 5);
}

/** Cost and nutrition of `qty` of an ingredient. Values stay unrounded for the optimizer. */
export function computeItem(ing, qty, availableIds = new Set()) {
  const f = qty / ing.basis;
  return {
    ingredient: ing._id,
    name: ing.name,
    qty,
    unit: ing.unit,
    cost: ing.price * f,
    calories: ing.nutrition.calories * f,
    protein: ing.nutrition.protein * f,
    carbs: ing.nutrition.carbs * f,
    fat: ing.nutrition.fat * f,
    available: availableIds.has(String(ing._id)),
  };
}

export function sumTotals(items) {
  const t = { cost: 0, outOfPocket: 0, calories: 0, protein: 0, carbs: 0, fat: 0 };
  for (const it of items) {
    t.cost += it.cost;
    if (!it.available) t.outOfPocket += it.cost;
    t.calories += it.calories;
    t.protein += it.protein;
    t.carbs += it.carbs;
    t.fat += it.fat;
  }
  return t;
}

export function roundItem(it) {
  return {
    ...it,
    cost: round(it.cost, 2),
    calories: round(it.calories, 0),
    protein: round(it.protein, 1),
    carbs: round(it.carbs, 1),
    fat: round(it.fat, 1),
  };
}

export function roundTotals(t) {
  return {
    cost: round(t.cost, 2),
    outOfPocket: round(t.outOfPocket, 2),
    calories: round(t.calories, 0),
    protein: round(t.protein, 1),
    carbs: round(t.carbs, 1),
    fat: round(t.fat, 1),
  };
}

/** Recompute meal totals and plan totals after items change (e.g. a substitution). */
export function recalculatePlan(plan) {
  const all = [];
  for (const meal of plan.meals) {
    meal.items = meal.items.map((it) => roundItem(it.toObject ? it.toObject() : it));
    meal.totals = roundTotals(sumTotals(meal.items));
    all.push(...meal.items);
  }
  plan.totals = roundTotals(sumTotals(all));
  return plan;
}
