import mongoose from 'mongoose';
import { DIETS, ALLERGENS, CATEGORIES } from '../config/constants.js';

/**
 * Nutrition and price are both expressed per "basis":
 *   unit 'g' or 'ml' -> basis is 100 g / 100 ml
 *   unit 'piece'     -> basis is 1 piece
 * so  value(qty) = qty / basis * valuePerBasis
 */
const ingredientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    category: { type: String, enum: CATEGORIES, required: true },
    unit: { type: String, enum: ['g', 'ml', 'piece'], required: true },
    basis: { type: Number, required: true },
    nutrition: {
      calories: { type: Number, required: true, min: 0 },
      protein: { type: Number, required: true, min: 0 },
      carbs: { type: Number, required: true, min: 0 },
      fat: { type: Number, required: true, min: 0 },
    },
    price: { type: Number, required: true, min: 0 }, // INR per basis (reference price)
    storePrices: { type: Map, of: Number, default: {} }, // INR per basis, per sample store
    diet: { type: String, enum: DIETS, required: true }, // lowest diet that can eat it
    allergens: [{ type: String, enum: ALLERGENS }],
    // Ingredients in the same group can replace each other; matchBy decides equivalent quantity.
    substituteGroup: { type: String, required: true },
    matchBy: { type: String, enum: ['protein', 'calories', 'weight'], default: 'weight' },
  },
  { timestamps: true }
);

export default mongoose.model('Ingredient', ingredientSchema);
