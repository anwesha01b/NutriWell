// Seeds ingredients and recipe templates. Safe to re-run: it replaces
// catalogue data but leaves users, plans and meal logs untouched.
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Ingredient from '../models/Ingredient.js';
import Recipe from '../models/Recipe.js';
import MealPlan from '../models/MealPlan.js';
import User from '../models/User.js';
import { ingredients, recipes, storePricesFor } from './data.js';

async function seed() {
  await connectDB();

  await Recipe.deleteMany({});
  await Ingredient.deleteMany({});

  const docs = await Ingredient.insertMany(
    ingredients.map((ing) => ({ ...ing, storePrices: storePricesFor(ing.slug, ing.price) }))
  );
  const bySlug = Object.fromEntries(docs.map((d) => [d.slug, d._id]));

  const recipeDocs = recipes.map((r) => ({
    name: r.name,
    slot: r.slot,
    items: Object.entries(r.items).map(([slug, qty]) => {
      if (!bySlug[slug]) throw new Error(`Recipe "${r.name}" references unknown ingredient "${slug}"`);
      return { ingredient: bySlug[slug], qty };
    }),
  }));
  await Recipe.insertMany(recipeDocs);

  // Old plans point at ingredient ids that no longer exist after a re-seed.
  const removed = await MealPlan.deleteMany({});
  await User.updateMany({}, { activePlan: null });

  console.log(`Seeded ${docs.length} ingredients and ${recipeDocs.length} recipes.`);
  if (removed.deletedCount) console.log(`Cleared ${removed.deletedCount} meal plans that referenced old ingredients.`);
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error('Seeding failed:', err);
  await mongoose.disconnect();
  process.exit(1);
});
