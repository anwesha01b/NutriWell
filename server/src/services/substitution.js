// Ingredient substitution: find nutritionally equivalent replacements in the
// same substitute group and work out the quantity that keeps the meal comparable.
import Ingredient from '../models/Ingredient.js';
import { DIET_LEVELS } from '../config/constants.js';
import { computeItem, roundQty, roundItem, round } from './nutrition.js';

const NUTRIENT = { protein: 'protein', calories: 'calories' };

/** Quantity of `candidate` that matches `item` (made from `current`) by the group's rule. */
export function equivalentQty(item, current, candidate) {
  let mode = current.matchBy;
  // Matching by weight only makes sense when units agree.
  if (mode === 'weight' && current.unit !== candidate.unit) mode = 'calories';

  if (mode === 'weight') return roundQty(item.qty, candidate.unit);

  const key = NUTRIENT[mode];
  const perBasis = candidate.nutrition[key];
  if (!perBasis) return roundQty(item.qty, candidate.unit);
  return roundQty((item[key] / perBasis) * candidate.basis, candidate.unit);
}

function isAllowed(ing, inputs) {
  return (
    DIET_LEVELS[ing.diet] <= DIET_LEVELS[inputs.diet] &&
    !ing.allergens.some((a) => (inputs.allergies || []).includes(a))
  );
}

/** Ranked substitutes for one item of a plan (cheapest first). */
export async function findSubstitutes(plan, mealIndex, itemIndex) {
  const item = plan.meals[mealIndex]?.items[itemIndex];
  if (!item) return null;

  const current = await Ingredient.findById(item.ingredient).lean();
  if (!current) return null;

  const available = new Set((plan.inputs.availableIngredients || []).map(String));
  const candidates = await Ingredient.find({
    substituteGroup: current.substituteGroup,
    _id: { $ne: current._id },
  }).lean();

  const options = candidates
    .filter((c) => isAllowed(c, plan.inputs))
    .map((c) => {
      const qty = equivalentQty(item, current, c);
      const next = roundItem(computeItem(c, qty, available));
      return {
        ingredient: { _id: c._id, name: c.name, unit: c.unit, category: c.category },
        qty,
        unit: c.unit,
        cost: next.cost,
        calories: next.calories,
        protein: next.protein,
        diff: {
          cost: round(next.cost - item.cost, 2),
          calories: round(next.calories - item.calories, 0),
          protein: round(next.protein - item.protein, 1),
        },
        available: next.available,
      };
    })
    .sort((a, b) => a.diff.cost - b.diff.cost);

  return {
    current: { ...(item.toObject ? item.toObject() : item), matchBy: current.matchBy, group: current.substituteGroup },
    options,
  };
}

/**
 * Replace an ingredient. scope 'item' changes one item; scope 'plan' replaces
 * that ingredient everywhere it appears in the plan.
 */
export async function applySubstitution(plan, { mealIndex, itemIndex, ingredientId, scope }) {
  const target = plan.meals[mealIndex]?.items[itemIndex];
  if (!target) return { error: 'Item not found in this plan' };

  const [current, replacement] = await Promise.all([
    Ingredient.findById(target.ingredient).lean(),
    Ingredient.findById(ingredientId).lean(),
  ]);
  if (!current || !replacement) return { error: 'Ingredient not found' };
  if (replacement.substituteGroup !== current.substituteGroup) {
    return { error: `${replacement.name} is not a valid substitute for ${current.name}` };
  }
  if (!isAllowed(replacement, plan.inputs)) {
    return { error: `${replacement.name} does not fit your diet or allergy settings` };
  }

  const available = new Set((plan.inputs.availableIngredients || []).map(String));
  let replaced = 0;

  plan.meals.forEach((meal, mi) => {
    meal.items.forEach((it, ii) => {
      const hit = scope === 'plan' ? String(it.ingredient) === String(current._id) : mi === mealIndex && ii === itemIndex;
      if (!hit) return;
      const qty = equivalentQty(it, current, replacement);
      const next = roundItem(computeItem(replacement, qty, available));
      next.substitutedFrom = it.substitutedFrom || current.name;
      if (next.substitutedFrom === replacement.name) next.substitutedFrom = null; // swapped back
      meal.items.set(ii, next);
      replaced++;
    });
  });

  return { replaced, from: current.name, to: replacement.name };
}
