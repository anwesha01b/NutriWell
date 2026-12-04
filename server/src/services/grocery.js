// Grocery comparison across the sample stores and shopping-list generation.
import Ingredient from '../models/Ingredient.js';
import { STORES } from '../config/constants.js';
import { round } from './nutrition.js';

const storeIds = STORES.map((s) => s.id);

/** How prices are displayed: per kg / litre for weighed items, per piece otherwise. */
export function displayUnit(ing) {
  if (ing.unit === 'g') return { label: 'kg', factor: 1000 / ing.basis };
  if (ing.unit === 'ml') return { label: 'L', factor: 1000 / ing.basis };
  return { label: 'piece', factor: 1 };
}

function priceOf(ing, store) {
  const map = ing.storePrices instanceof Map ? Object.fromEntries(ing.storePrices) : ing.storePrices || {};
  return map[store] ?? ing.price;
}

export async function compareAll() {
  const ingredients = await Ingredient.find().sort({ category: 1, name: 1 }).lean();
  return ingredients.map((ing) => {
    const { label, factor } = displayUnit(ing);
    const prices = Object.fromEntries(storeIds.map((s) => [s, round(priceOf(ing, s) * factor, 2)]));
    const values = Object.values(prices);
    const min = Math.min(...values);
    const max = Math.max(...values);
    return {
      _id: ing._id,
      name: ing.name,
      category: ing.category,
      unit: label,
      prices,
      cheapestStore: storeIds.find((s) => prices[s] === min),
      savingsPct: max ? round(((max - min) / max) * 100, 0) : 0,
    };
  });
}

function formatQty(qty, unit) {
  if (unit === 'piece') return `${qty} ${qty === 1 ? 'piece' : 'pieces'}`;
  const big = unit === 'g' ? 'kg' : 'L';
  return qty >= 1000 ? `${round(qty / 1000, 2)} ${big}` : `${qty} ${unit}`;
}

/** Aggregate a plan into a shopping list for `days` days and price it at each store. */
export async function buildShoppingList(plan, days) {
  const totals = new Map();
  for (const meal of plan.meals) {
    for (const it of meal.items) {
      const key = String(it.ingredient);
      const entry = totals.get(key) || { qty: 0, available: it.available };
      entry.qty += it.qty * days;
      totals.set(key, entry);
    }
  }

  const ingredients = await Ingredient.find({ _id: { $in: [...totals.keys()] } }).lean();
  const storeTotals = Object.fromEntries(storeIds.map((s) => [s, 0]));
  let bestMixTotal = 0;

  const items = ingredients
    .map((ing) => {
      const { qty, available } = totals.get(String(ing._id));
      const costs = Object.fromEntries(storeIds.map((s) => [s, round((qty / ing.basis) * priceOf(ing, s), 2)]));
      const cheapestStore = storeIds.reduce((a, b) => (costs[b] < costs[a] ? b : a));
      if (!available) {
        for (const s of storeIds) storeTotals[s] += costs[s];
        bestMixTotal += costs[cheapestStore];
      }
      return {
        ingredient: ing._id,
        name: ing.name,
        category: ing.category,
        qty: round(qty, 1),
        unit: ing.unit,
        displayQty: formatQty(round(qty, 1), ing.unit),
        costs,
        cheapestStore,
        available,
      };
    })
    .sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));

  for (const s of storeIds) storeTotals[s] = round(storeTotals[s], 2);
  const bestSingleStore = storeIds.reduce((a, b) => (storeTotals[b] < storeTotals[a] ? b : a));
  const worst = Math.max(...Object.values(storeTotals));

  return {
    days,
    items,
    storeTotals,
    bestSingleStore,
    bestMixTotal: round(bestMixTotal, 2),
    maxSavings: round(worst - bestMixTotal, 2),
  };
}
