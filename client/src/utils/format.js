export const SLOT_LABELS = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  snack: 'Evening Snack',
  dinner: 'Dinner',
};
export const SLOTS = Object.keys(SLOT_LABELS);

export const DIET_LABELS = {
  vegan: 'Vegan',
  vegetarian: 'Vegetarian',
  eggetarian: 'Eggetarian',
  'non-vegetarian': 'Non-vegetarian',
};

export const ALLERGEN_LABELS = {
  dairy: 'Dairy',
  gluten: 'Gluten',
  peanut: 'Peanut',
  soy: 'Soy',
  egg: 'Egg',
  fish: 'Fish',
};

export const CATEGORY_LABELS = {
  grain: 'Grains',
  pulse: 'Pulses',
  protein: 'Protein',
  dairy: 'Dairy',
  vegetable: 'Vegetables',
  fruit: 'Fruit',
  snack: 'Snacks',
  fat: 'Oils & fats',
};

const inrFmt = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const inrFmt2 = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** ₹ amount; whole rupees by default, paise when `precise`. */
export const inr = (n, precise = false) => (precise ? inrFmt2 : inrFmt).format(Number(n) || 0);

export const num = (n, d = 0) => Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: d });

export const qty = (q, unit) => (unit === 'piece' ? `${q} pc` : `${q} ${unit}`);

export const signed = (n, fmt = (v) => v) => (n > 0 ? `+${fmt(n)}` : n < 0 ? `−${fmt(Math.abs(n))}` : fmt(0));

/** Local calendar date as YYYY-MM-DD. */
export function toDateStr(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function shiftDate(str, days) {
  const [y, m, d] = str.split('-').map(Number);
  return toDateStr(new Date(y, m - 1, d + days));
}

export function dayLabel(str, opts = { weekday: 'short' }) {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', opts);
}

export const pct = (value, target) => (target ? Math.round((value / target) * 100) : 0);
