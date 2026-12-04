import mongoose from 'mongoose';
import { MEAL_SLOTS } from '../config/constants.js';

// A recipe is a meal template: ingredients with a base (1x) quantity.
// The optimizer scales the portion and picks the best recipe per slot.
const recipeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slot: { type: String, enum: MEAL_SLOTS, required: true },
    items: [
      {
        ingredient: { type: mongoose.Schema.Types.ObjectId, ref: 'Ingredient', required: true },
        qty: { type: Number, required: true, min: 0 },
        _id: false,
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('Recipe', recipeSchema);
