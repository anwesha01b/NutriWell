import mongoose from 'mongoose';
import { DIETS, MEAL_SLOTS } from '../config/constants.js';

const totalsSchema = {
  cost: { type: Number, default: 0 },
  outOfPocket: { type: Number, default: 0 },
  calories: { type: Number, default: 0 },
  protein: { type: Number, default: 0 },
  carbs: { type: Number, default: 0 },
  fat: { type: Number, default: 0 },
};

const itemSchema = new mongoose.Schema(
  {
    ingredient: { type: mongoose.Schema.Types.ObjectId, ref: 'Ingredient', required: true },
    name: String,
    qty: Number,
    unit: String,
    cost: Number,
    calories: Number,
    protein: Number,
    carbs: Number,
    fat: Number,
    available: { type: Boolean, default: false },
    substitutedFrom: { type: String, default: null },
  },
  { _id: false }
);

const mealSchema = new mongoose.Schema(
  {
    slot: { type: String, enum: MEAL_SLOTS, required: true },
    recipe: { type: mongoose.Schema.Types.ObjectId, ref: 'Recipe' },
    name: String,
    portion: Number,
    items: [itemSchema],
    totals: totalsSchema,
  },
  { _id: false }
);

const mealPlanSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    batchId: { type: String, required: true, index: true }, // groups the two alternatives
    type: { type: String, enum: ['saver', 'balanced'], required: true },
    title: String,
    inputs: {
      dailyBudget: Number,
      calorieTarget: Number,
      proteinTarget: Number,
      diet: { type: String, enum: DIETS },
      allergies: [String],
      availableIngredients: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Ingredient' }],
    },
    meals: [mealSchema],
    totals: totalsSchema,
    notes: [String],
    isSelected: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('MealPlan', mealPlanSchema);
