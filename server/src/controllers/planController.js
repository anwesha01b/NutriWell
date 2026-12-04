import crypto from 'node:crypto';
import MealPlan from '../models/MealPlan.js';
import { generatePlans } from '../services/optimizer.js';
import { findSubstitutes, applySubstitution } from '../services/substitution.js';
import { recalculatePlan } from '../services/nutrition.js';
import ApiError from '../utils/ApiError.js';

async function getOwnedPlan(req) {
  const plan = await MealPlan.findOne({ _id: req.params.id, user: req.user._id });
  if (!plan) throw ApiError.notFound('Meal plan not found');
  return plan;
}

export async function generate(req, res) {
  const inputs = req.body;
  const results = await generatePlans(inputs);

  // Keep the selected plan; replace earlier unselected alternatives.
  await MealPlan.deleteMany({ user: req.user._id, isSelected: false });

  const batchId = crypto.randomUUID();
  const docs = await MealPlan.insertMany(
    results.map((p) => ({ ...p, user: req.user._id, batchId, inputs }))
  );
  const plans = docs.map((d, i) => ({ ...d.toObject(), stats: results[i].stats }));
  res.status(201).json({ batchId, plans });
}

/** The latest generated pair (so the planner page survives a refresh). */
export async function latest(req, res) {
  const last = await MealPlan.findOne({ user: req.user._id }).sort({ createdAt: -1 });
  if (!last) return res.json({ plans: [] });
  const plans = await MealPlan.find({ user: req.user._id, batchId: last.batchId }).sort({ type: -1 });
  res.json({ batchId: last.batchId, plans });
}

export async function active(req, res) {
  const plan = req.user.activePlan
    ? await MealPlan.findOne({ _id: req.user.activePlan, user: req.user._id })
    : null;
  res.json({ plan });
}

export async function getOne(req, res) {
  res.json({ plan: await getOwnedPlan(req) });
}

export async function select(req, res) {
  const plan = await getOwnedPlan(req);
  await MealPlan.updateMany({ user: req.user._id, _id: { $ne: plan._id } }, { isSelected: false });
  plan.isSelected = true;
  await plan.save();
  req.user.activePlan = plan._id;
  await req.user.save();
  res.json({ plan });
}

export async function substitutes(req, res) {
  const plan = await getOwnedPlan(req);
  const { mealIndex, itemIndex } = req.validatedQuery;
  const result = await findSubstitutes(plan, mealIndex, itemIndex);
  if (!result) throw ApiError.notFound('Item not found in this plan');
  res.json(result);
}

export async function substitute(req, res) {
  const plan = await getOwnedPlan(req);
  const result = await applySubstitution(plan, req.body);
  if (result.error) throw ApiError.badRequest(result.error);
  recalculatePlan(plan);

  // Keep the "budget left" note in sync with the new totals.
  const left = Math.round(plan.inputs.dailyBudget - plan.totals.outOfPocket);
  plan.notes = plan.notes.filter((n) => !n.startsWith('Leaves ') && !n.startsWith('Now ₹'));
  plan.notes.push(
    left >= 0
      ? `Leaves ₹${left} of your ₹${plan.inputs.dailyBudget} daily budget unspent.`
      : `Now ₹${-left} over your ₹${plan.inputs.dailyBudget} daily budget after substitutions.`
  );
  await plan.save();
  res.json({
    plan,
    message: `Replaced ${result.from} with ${result.to}${result.replaced > 1 ? ` in ${result.replaced} places` : ''}`,
  });
}
