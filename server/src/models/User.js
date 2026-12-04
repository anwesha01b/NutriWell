import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { DIETS, ALLERGENS } from '../config/constants.js';

const preferencesSchema = new mongoose.Schema(
  {
    diet: { type: String, enum: DIETS, default: 'vegetarian' },
    allergies: [{ type: String, enum: ALLERGENS }],
    calorieTarget: { type: Number, min: 1000, max: 5000, default: 2000 },
    proteinTarget: { type: Number, min: 20, max: 250, default: 60 },
    dailyBudget: { type: Number, min: 30, max: 2000, default: 150 },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    preferences: { type: preferencesSchema, default: () => ({}) },
    activePlan: { type: mongoose.Schema.Types.ObjectId, ref: 'MealPlan', default: null },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toJSON = function toJSON() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.__v;
  return obj;
};

export default mongoose.model('User', userSchema);
