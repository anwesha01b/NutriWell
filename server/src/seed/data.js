// Seed data for NutriWell.
// Nutrition: approximate values per 100 g / 100 ml (raw/dry) or per piece.
// Prices: ILLUSTRATIVE sample INR prices per the same basis – not live market data.

// [slug, name, category, unit, calories, protein, carbs, fat, price, diet, allergens, substituteGroup, matchBy]
const rows = [
  // Grains & staples
  ['rice', 'White Rice', 'grain', 'g', 360, 7, 79, 0.6, 5.5, 'vegan', [], 'staple', 'calories'],
  ['brown-rice', 'Brown Rice', 'grain', 'g', 362, 7.5, 76, 2.7, 9, 'vegan', [], 'staple', 'calories'],
  ['roti', 'Whole Wheat Roti', 'grain', 'piece', 104, 3.6, 21, 0.5, 2, 'vegan', ['gluten'], 'staple', 'calories'],
  ['bread', 'Whole Wheat Bread (slice)', 'grain', 'piece', 67, 2.6, 12, 0.9, 2.5, 'vegan', ['gluten'], 'staple', 'calories'],
  ['ragi', 'Ragi Flour', 'grain', 'g', 328, 7.3, 72, 1.3, 6, 'vegan', [], 'breakfast-grain', 'calories'],
  ['oats', 'Rolled Oats', 'grain', 'g', 389, 13, 66, 7, 18, 'vegan', [], 'breakfast-grain', 'calories'],
  ['poha', 'Poha (flattened rice)', 'grain', 'g', 350, 6.6, 77, 1.2, 6, 'vegan', [], 'breakfast-grain', 'calories'],
  ['dalia', 'Dalia (broken wheat)', 'grain', 'g', 342, 12, 76, 1.3, 6, 'vegan', ['gluten'], 'breakfast-grain', 'calories'],

  // Pulses
  ['toor-dal', 'Toor Dal', 'pulse', 'g', 343, 22, 63, 1.5, 14, 'vegan', [], 'pulse', 'protein'],
  ['moong-dal', 'Moong Dal', 'pulse', 'g', 348, 24, 60, 1.2, 12, 'vegan', [], 'pulse', 'protein'],
  ['masoor-dal', 'Masoor Dal', 'pulse', 'g', 352, 25, 60, 1, 10, 'vegan', [], 'pulse', 'protein'],
  ['chickpeas', 'Chickpeas (Kabuli Chana)', 'pulse', 'g', 364, 19, 61, 6, 11, 'vegan', [], 'pulse', 'protein'],
  ['black-chana', 'Black Chana', 'pulse', 'g', 360, 20, 60, 5, 8, 'vegan', [], 'pulse', 'protein'],
  ['rajma', 'Rajma (Kidney Beans)', 'pulse', 'g', 333, 24, 60, 0.8, 14, 'vegan', [], 'pulse', 'protein'],
  ['besan', 'Besan (Gram Flour)', 'pulse', 'g', 387, 22, 58, 6.7, 10, 'vegan', [], 'pulse', 'protein'],
  ['sprouts', 'Moong Sprouts', 'pulse', 'g', 30, 3, 6, 0.2, 8, 'vegan', [], 'sprouts', 'weight'],

  // Protein mains
  ['soya-chunks', 'Soya Chunks', 'protein', 'g', 345, 52, 33, 0.5, 16, 'vegan', ['soy'], 'protein-main', 'protein'],
  ['paneer', 'Paneer', 'protein', 'g', 265, 18, 1.2, 20, 40, 'vegetarian', ['dairy'], 'protein-main', 'protein'],
  ['tofu', 'Tofu', 'protein', 'g', 76, 8, 1.9, 4.8, 30, 'vegan', ['soy'], 'protein-main', 'protein'],
  ['eggs', 'Eggs', 'protein', 'piece', 72, 6.3, 0.4, 4.8, 7, 'eggetarian', ['egg'], 'protein-main', 'protein'],
  ['chicken', 'Chicken Breast', 'protein', 'g', 165, 31, 0, 3.6, 28, 'non-vegetarian', [], 'protein-main', 'protein'],
  ['fish', 'Fish (Rohu)', 'protein', 'g', 97, 17, 0, 1.4, 25, 'non-vegetarian', ['fish'], 'protein-main', 'protein'],

  // Dairy & alternatives
  ['milk', 'Toned Milk', 'dairy', 'ml', 58, 3.1, 4.8, 3, 5.6, 'vegetarian', ['dairy'], 'milk', 'weight'],
  ['soy-milk', 'Soy Milk', 'dairy', 'ml', 54, 3.3, 6, 1.8, 12, 'vegan', ['soy'], 'milk', 'weight'],
  ['curd', 'Curd (Dahi)', 'dairy', 'g', 60, 3.5, 4.7, 3.1, 7, 'vegetarian', ['dairy'], 'curd', 'weight'],
  ['hung-curd', 'Hung Curd', 'dairy', 'g', 98, 9, 4, 5, 16, 'vegetarian', ['dairy'], 'curd', 'weight'],

  // Vegetables
  ['mixed-veg', 'Seasonal Mixed Vegetables', 'vegetable', 'g', 40, 2, 8, 0.3, 4, 'vegan', [], 'vegetable', 'weight'],
  ['spinach', 'Spinach (Palak)', 'vegetable', 'g', 23, 2.9, 3.6, 0.4, 4, 'vegan', [], 'vegetable', 'weight'],
  ['potato', 'Potato', 'vegetable', 'g', 77, 2, 17, 0.1, 3, 'vegan', [], 'vegetable', 'weight'],
  ['onion-tomato', 'Onion & Tomato', 'vegetable', 'g', 30, 1.1, 6.5, 0.2, 3.5, 'vegan', [], 'vegetable', 'weight'],

  // Fruit
  ['banana', 'Banana', 'fruit', 'piece', 105, 1.3, 27, 0.4, 6, 'vegan', [], 'fruit', 'weight'],
  ['apple', 'Apple', 'fruit', 'piece', 95, 0.5, 25, 0.3, 20, 'vegan', [], 'fruit', 'weight'],

  // Snacks
  ['peanuts', 'Peanuts', 'snack', 'g', 567, 26, 16, 49, 14, 'vegan', ['peanut'], 'snack', 'calories'],
  ['roasted-chana', 'Roasted Chana', 'snack', 'g', 369, 22, 58, 5, 12, 'vegan', [], 'snack', 'calories'],
  ['makhana', 'Makhana (Fox Nuts)', 'snack', 'g', 347, 9.7, 77, 0.1, 100, 'vegan', [], 'snack', 'calories'],

  // Fats
  ['oil', 'Cooking Oil', 'fat', 'ml', 884, 0, 0, 100, 15, 'vegan', [], 'fat', 'weight'],
  ['ghee', 'Ghee', 'fat', 'g', 900, 0, 0, 100, 60, 'vegetarian', ['dairy'], 'fat', 'weight'],
];

export const ingredients = rows.map(
  ([slug, name, category, unit, calories, protein, carbs, fat, price, diet, allergens, substituteGroup, matchBy]) => ({
    slug,
    name,
    category,
    unit,
    basis: unit === 'piece' ? 1 : 100,
    nutrition: { calories, protein, carbs, fat },
    price,
    diet,
    allergens,
    substituteGroup,
    matchBy,
  })
);

// Recipes reference ingredients by slug; quantities are a single (1x) portion.
export const recipes = [
  // Breakfast
  { slot: 'breakfast', name: 'Oats Porridge with Banana', items: { oats: 50, milk: 200, banana: 1 } },
  { slot: 'breakfast', name: 'Vegetable Poha with Peanuts', items: { poha: 60, peanuts: 15, 'onion-tomato': 50, oil: 5 } },
  { slot: 'breakfast', name: 'Besan Chilla with Curd', items: { besan: 60, 'onion-tomato': 40, oil: 5, curd: 100 } },
  { slot: 'breakfast', name: 'Egg Bhurji with Roti', items: { eggs: 2, roti: 2, 'onion-tomato': 40, oil: 5 } },
  { slot: 'breakfast', name: 'Moong Dal Chilla', items: { 'moong-dal': 60, 'onion-tomato': 40, oil: 5 } },
  { slot: 'breakfast', name: 'Paneer Stuffed Roti', items: { roti: 2, paneer: 50, ghee: 5 } },
  { slot: 'breakfast', name: 'Vegetable Dalia', items: { dalia: 60, 'mixed-veg': 60, oil: 5 } },
  { slot: 'breakfast', name: 'Boiled Eggs, Toast & Milk', items: { eggs: 2, bread: 2, milk: 200 } },
  { slot: 'breakfast', name: 'Ragi Porridge', items: { ragi: 40, milk: 200, banana: 1 } },
  { slot: 'breakfast', name: 'Tofu Bhurji on Toast', items: { tofu: 100, bread: 2, 'onion-tomato': 40, oil: 5 } },

  // Lunch
  { slot: 'lunch', name: 'Dal Rice with Sabzi', items: { 'toor-dal': 50, rice: 80, 'mixed-veg': 80, oil: 5 } },
  { slot: 'lunch', name: 'Rajma Chawal', items: { rajma: 50, rice: 80, 'onion-tomato': 50, oil: 5 } },
  { slot: 'lunch', name: 'Chole with Roti', items: { chickpeas: 50, roti: 3, 'onion-tomato': 50, oil: 7 } },
  { slot: 'lunch', name: 'Soya Chunk Curry with Rice', items: { 'soya-chunks': 40, rice: 80, 'mixed-veg': 60, oil: 7 } },
  { slot: 'lunch', name: 'Paneer Bhurji with Roti', items: { paneer: 80, roti: 3, 'onion-tomato': 60, oil: 5 } },
  { slot: 'lunch', name: 'Chicken Curry with Rice', items: { chicken: 120, rice: 80, 'onion-tomato': 50, oil: 7 } },
  { slot: 'lunch', name: 'Masoor Dal, Roti & Curd', items: { 'masoor-dal': 50, roti: 3, curd: 100, oil: 5 } },
  { slot: 'lunch', name: 'Tofu Stir-fry with Brown Rice', items: { tofu: 150, 'brown-rice': 70, 'mixed-veg': 100, oil: 7 } },
  { slot: 'lunch', name: 'Fish Curry with Rice', items: { fish: 120, rice: 80, 'onion-tomato': 40, oil: 7 } },
  { slot: 'lunch', name: 'Palak Moong Dal with Roti', items: { 'moong-dal': 50, spinach: 100, roti: 3, oil: 5 } },

  // Evening snack
  { slot: 'snack', name: 'Roasted Chana', items: { 'roasted-chana': 40 } },
  { slot: 'snack', name: 'Peanut Chaat', items: { peanuts: 30, 'onion-tomato': 40 } },
  { slot: 'snack', name: 'Sprouts Salad', items: { sprouts: 120, 'onion-tomato': 40 } },
  { slot: 'snack', name: 'Boiled Eggs', items: { eggs: 2 } },
  { slot: 'snack', name: 'Banana Milkshake', items: { milk: 250, banana: 1 } },
  { slot: 'snack', name: 'Masala Makhana', items: { makhana: 25, ghee: 3 } },
  { slot: 'snack', name: 'Curd with Banana', items: { curd: 150, banana: 1 } },
  { slot: 'snack', name: 'Soy Milk Smoothie', items: { 'soy-milk': 250, banana: 1 } },
  { slot: 'snack', name: 'Hung Curd Dip with Veggies', items: { 'hung-curd': 100, 'mixed-veg': 80 } },

  // Dinner
  { slot: 'dinner', name: 'Moong Dal Khichdi', items: { 'moong-dal': 40, rice: 50, ghee: 5, 'mixed-veg': 60 } },
  { slot: 'dinner', name: 'Dal Tadka with Roti', items: { 'toor-dal': 45, roti: 3, 'onion-tomato': 50, oil: 5 } },
  { slot: 'dinner', name: 'Soya Pulao with Raita', items: { 'soya-chunks': 30, rice: 70, 'mixed-veg': 60, oil: 5, curd: 80 } },
  { slot: 'dinner', name: 'Paneer Tikka with Roti', items: { paneer: 80, roti: 2, 'mixed-veg': 80, oil: 5 } },
  { slot: 'dinner', name: 'Egg Curry with Roti', items: { eggs: 2, roti: 3, 'onion-tomato': 60, oil: 7 } },
  { slot: 'dinner', name: 'Grilled Chicken, Veggies & Roti', items: { chicken: 120, roti: 2, 'mixed-veg': 100, oil: 5 } },
  { slot: 'dinner', name: 'Black Chana Curry with Rice', items: { 'black-chana': 50, rice: 70, 'onion-tomato': 50, oil: 5 } },
  { slot: 'dinner', name: 'Palak Tofu with Roti', items: { tofu: 120, spinach: 100, roti: 2, oil: 5 } },
  { slot: 'dinner', name: 'Aloo Sabzi, Roti & Curd', items: { potato: 150, roti: 3, curd: 100, oil: 7 } },
  { slot: 'dinner', name: 'Dalia Khichdi', items: { dalia: 50, 'moong-dal': 25, 'mixed-veg': 80, ghee: 5 } },
];

// Deterministic sample store prices: each store gets a fixed, slug-dependent
// markup/discount around the reference price so the data is stable between seeds.
const STORE_RANGES = {
  greenleaf: [0.96, 1.12],
  kirana: [0.9, 1.08],
  dailybasket: [0.86, 1.14],
};

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

export function storePricesFor(slug, price) {
  const result = {};
  for (const [store, [lo, hi]] of Object.entries(STORE_RANGES)) {
    const factor = lo + (hi - lo) * hash(`${slug}:${store}`);
    result[store] = Math.round(price * factor * 100) / 100;
  }
  return result;
}
