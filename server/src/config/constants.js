// Shared domain constants used by models, validation and the optimizer.

// Diet levels are ordered: a user may eat anything at or below their level.
export const DIET_LEVELS = { vegan: 0, vegetarian: 1, eggetarian: 2, 'non-vegetarian': 3 };
export const DIETS = Object.keys(DIET_LEVELS);

export const ALLERGENS = ['dairy', 'gluten', 'peanut', 'soy', 'egg', 'fish'];

export const MEAL_SLOTS = ['breakfast', 'lunch', 'snack', 'dinner'];
export const SLOT_LABELS = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  snack: 'Evening Snack',
  dinner: 'Dinner',
};

// Share of the daily calorie target each slot is expected to carry.
export const SLOT_CALORIE_SHARE = { breakfast: 0.25, lunch: 0.35, snack: 0.12, dinner: 0.28 };

// Sample grocery stores. Prices are illustrative sample data, not live prices.
export const STORES = [
  { id: 'greenleaf', name: 'GreenLeaf Supermart', type: 'Supermarket' },
  { id: 'kirana', name: 'Neighbourhood Kirana', type: 'Local store' },
  { id: 'dailybasket', name: 'DailyBasket Online', type: 'Online grocer' },
];

export const CATEGORIES = ['grain', 'pulse', 'protein', 'dairy', 'vegetable', 'fruit', 'snack', 'fat'];
