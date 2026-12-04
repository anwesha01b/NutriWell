// Creates a demo account with an active plan and two weeks of meal logs,
// so the dashboard and analytics have data to show. Run after `npm run seed`.
//   npm run seed:demo   ->  demo@nutriwell.test / demo1234
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import MealPlan from '../models/MealPlan.js';
import MealLog from '../models/MealLog.js';
import { generatePlans } from '../services/optimizer.js';

const EMAIL = 'demo@nutriwell.test';
const PASSWORD = 'demo1234';

function dateStr(offset) {
  const d = new Date();
  d.setDate(d.getDate() - offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Small deterministic "noise" so the charts look like real logging.
const wobble = (i, slot) => 0.85 + ((i * 7 + slot * 13) % 10) / 30;

async function run() {
  await connectDB();

  const existing = await User.findOne({ email: EMAIL });
  if (existing) {
    await MealLog.deleteMany({ user: existing._id });
    await MealPlan.deleteMany({ user: existing._id });
    await existing.deleteOne();
  }

  const preferences = { diet: 'vegetarian', allergies: [], calorieTarget: 2000, proteinTarget: 65, dailyBudget: 120 };
  const user = await User.create({ name: 'Demo Student', email: EMAIL, password: PASSWORD, preferences });

  const inputs = { ...preferences, availableIngredients: [] };
  const plans = await generatePlans(inputs);
  const batchId = crypto.randomUUID();
  const docs = await MealPlan.insertMany(plans.map((p) => ({ ...p, user: user._id, batchId, inputs })));
  const active = docs.find((d) => d.type === 'balanced');
  active.isSelected = true;
  await active.save();
  user.activePlan = active._id;
  await user.save();

  const logs = [];
  for (let day = 13; day >= 1; day--) {
    if (day === 9 || day === 4) continue; // a couple of days not logged
    active.meals.forEach((meal, s) => {
      if (day % 5 === 0 && meal.slot === 'snack') return; // skipped snack
      const w = wobble(day, s);
      logs.push({
        user: user._id,
        date: dateStr(day),
        slot: meal.slot,
        name: meal.name,
        calories: Math.round(meal.totals.calories * w),
        protein: Math.round(meal.totals.protein * w * 10) / 10,
        cost: Math.round(meal.totals.outOfPocket * w * 100) / 100,
        source: 'plan',
      });
    });
    if (day === 6 || day === 2) {
      logs.push({ user: user._id, date: dateStr(day), slot: 'dinner', name: 'Canteen thali', calories: 720, protein: 19, cost: 110, source: 'custom' });
    }
  }
  await MealLog.insertMany(logs);

  console.log(`Demo account ready: ${EMAIL} / ${PASSWORD} (${logs.length} meal logs, active plan "${active.title}")`);
  await mongoose.disconnect();
}

run().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
