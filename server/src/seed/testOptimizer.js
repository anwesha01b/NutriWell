// Quick sanity check for the optimizer: `npm run test:optimizer`
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { generatePlans } from '../services/optimizer.js';

const scenarios = [
  { label: 'Vegetarian, ₹150, 2000 kcal, 60 g', dailyBudget: 150, calorieTarget: 2000, proteinTarget: 60, diet: 'vegetarian', allergies: [] },
  { label: 'Vegan + soy allergy, ₹120', dailyBudget: 120, calorieTarget: 1800, proteinTarget: 55, diet: 'vegan', allergies: ['soy'] },
  { label: 'Non-veg, high protein, ₹250', dailyBudget: 250, calorieTarget: 2400, proteinTarget: 110, diet: 'non-vegetarian', allergies: [] },
  { label: 'Very tight budget ₹50', dailyBudget: 50, calorieTarget: 2200, proteinTarget: 80, diet: 'vegetarian', allergies: [] },
];

await connectDB();
for (const s of scenarios) {
  const t0 = performance.now();
  const plans = await generatePlans(s);
  const ms = Math.round(performance.now() - t0);
  console.log(`\n=== ${s.label} (${ms} ms)`);
  for (const p of plans) {
    console.log(
      `  [${p.title}] ₹${p.totals.cost} | ${p.totals.calories} kcal | ${p.totals.protein} g protein | evaluated ${p.stats.combinationsEvaluated}`
    );
    for (const m of p.meals) console.log(`     ${m.slot.padEnd(9)} ${m.name} (x${m.portion}) ₹${m.totals.cost} ${m.totals.calories} kcal ${m.totals.protein} g`);
    for (const n of p.notes) console.log(`     note: ${n}`);
  }
}
await mongoose.disconnect();
