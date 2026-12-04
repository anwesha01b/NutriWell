import { z } from 'zod';
import mongoose from 'mongoose';
import { DIETS, ALLERGENS, MEAL_SLOTS } from '../config/constants.js';

const objectId = z.string().refine((v) => mongoose.isValidObjectId(v), 'Invalid id');
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD');

const calorieTarget = z.coerce.number().int().min(1000, 'Calorie target must be at least 1000').max(5000, 'Calorie target must be at most 5000');
const proteinTarget = z.coerce.number().min(20, 'Protein target must be at least 20 g').max(250, 'Protein target must be at most 250 g');
const dailyBudget = z.coerce.number().min(30, 'Daily budget must be at least ₹30').max(2000, 'Daily budget must be at most ₹2000');
const diet = z.enum(DIETS, { message: 'Choose a valid dietary preference' });
const allergies = z.array(z.enum(ALLERGENS)).max(ALLERGENS.length).default([]);

export const preferencesSchema = z.object({ diet, allergies, calorieTarget, proteinTarget, dailyBudget });

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100),
  preferences: preferencesSchema.partial().optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60).optional(),
  preferences: preferencesSchema.partial().optional(),
});

export const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters').max(100),
});

export const generateSchema = z.object({
  dailyBudget,
  calorieTarget,
  proteinTarget,
  diet,
  allergies,
  availableIngredients: z.array(objectId).max(50).default([]),
});

export const substituteSchema = z.object({
  mealIndex: z.coerce.number().int().min(0).max(MEAL_SLOTS.length - 1),
  itemIndex: z.coerce.number().int().min(0).max(30),
  ingredientId: objectId,
  scope: z.enum(['item', 'plan']).default('item'),
});

export const substituteQuerySchema = z.object({
  mealIndex: z.coerce.number().int().min(0).max(MEAL_SLOTS.length - 1),
  itemIndex: z.coerce.number().int().min(0).max(30),
});

export const logSchema = z
  .object({
    date,
    slot: z.enum(MEAL_SLOTS, { message: 'Choose a meal' }),
    name: z.string().trim().min(1, 'Meal name is required').max(80).optional(),
    calories: z.coerce.number().min(0).max(5000).optional(),
    protein: z.coerce.number().min(0).max(300).optional(),
    cost: z.coerce.number().min(0).max(5000).default(0),
    // Either give nutrition directly, or an ingredient + quantity to calculate it.
    ingredientId: objectId.optional(),
    qty: z.coerce.number().positive('Quantity must be positive').max(5000).optional(),
  })
  .refine((d) => (d.ingredientId ? d.qty : d.name && d.calories !== undefined && d.protein !== undefined), {
    message: 'Provide a meal name with calories and protein, or pick an ingredient and quantity',
  });

export const logFromPlanSchema = z.object({
  date,
  slots: z.array(z.enum(MEAL_SLOTS)).min(1, 'Choose at least one meal').max(4),
});

export const dateQuerySchema = z.object({ date: date.optional() });
export const summaryQuerySchema = z.object({ end: date.optional(), days: z.coerce.number().int().min(1).max(31).default(7) });
export const shoppingQuerySchema = z.object({ planId: objectId.optional(), days: z.coerce.number().int().min(1).max(7).default(7) });
