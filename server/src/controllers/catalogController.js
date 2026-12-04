import Ingredient from '../models/Ingredient.js';
import MealPlan from '../models/MealPlan.js';
import { STORES, DIETS, ALLERGENS } from '../config/constants.js';
import { compareAll, buildShoppingList } from '../services/grocery.js';
import ApiError from '../utils/ApiError.js';

export async function listIngredients(_req, res) {
  const ingredients = await Ingredient.find()
    .select('name slug category unit basis nutrition price diet allergens')
    .sort({ category: 1, name: 1 })
    .lean();
  res.json({ ingredients });
}

export async function meta(_req, res) {
  res.json({ stores: STORES, diets: DIETS, allergens: ALLERGENS });
}

export async function compare(_req, res) {
  res.json({ stores: STORES, items: await compareAll(), sampleData: true });
}

export async function shoppingList(req, res) {
  const { planId, days } = req.validatedQuery;
  const id = planId || req.user.activePlan;
  if (!id) return res.json({ list: null, plan: null, stores: STORES });

  const plan = await MealPlan.findOne({ _id: id, user: req.user._id });
  if (!plan) throw ApiError.notFound('Meal plan not found');

  const list = await buildShoppingList(plan, days);
  res.json({ stores: STORES, plan: { _id: plan._id, title: plan.title }, list, sampleData: true });
}
