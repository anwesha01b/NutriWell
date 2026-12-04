import mongoose from 'mongoose';
import { MEAL_SLOTS } from '../config/constants.js';

const mealLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ }, // user's local date
    slot: { type: String, enum: MEAL_SLOTS, required: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    calories: { type: Number, required: true, min: 0 },
    protein: { type: Number, required: true, min: 0 },
    cost: { type: Number, default: 0, min: 0 },
    source: { type: String, enum: ['plan', 'custom'], default: 'custom' },
  },
  { timestamps: true }
);

mealLogSchema.index({ user: 1, date: 1 });

export default mongoose.model('MealLog', mealLogSchema);
