import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as s from '../validators/schemas.js';
import * as auth from '../controllers/authController.js';
import * as plans from '../controllers/planController.js';
import * as catalog from '../controllers/catalogController.js';
import * as logs from '../controllers/logController.js';

const router = Router();

router.get('/health', (_req, res) => res.json({ status: 'ok' }));

// Auth & profile
router.post('/auth/register', validate(s.registerSchema), auth.register);
router.post('/auth/login', validate(s.loginSchema), auth.login);
router.get('/auth/me', protect, auth.me);
router.put('/users/profile', protect, validate(s.profileSchema), auth.updateProfile);
router.put('/users/password', protect, validate(s.passwordSchema), auth.changePassword);

// Catalogue
router.get('/meta', catalog.meta);
router.get('/ingredients', protect, catalog.listIngredients);

// Meal planner
router.post('/plans/generate', protect, validate(s.generateSchema), plans.generate);
router.get('/plans/latest', protect, plans.latest);
router.get('/plans/active', protect, plans.active);
router.get('/plans/:id', protect, plans.getOne);
router.post('/plans/:id/select', protect, plans.select);
router.get('/plans/:id/substitutes', protect, validate(s.substituteQuerySchema, 'query'), plans.substitutes);
router.patch('/plans/:id/substitute', protect, validate(s.substituteSchema), plans.substitute);

// Grocery comparison (sample data)
router.get('/grocery/compare', protect, catalog.compare);
router.get('/grocery/shopping-list', protect, validate(s.shoppingQuerySchema, 'query'), catalog.shoppingList);

// Meal logging & analytics
router.get('/logs', protect, validate(s.dateQuerySchema, 'query'), logs.listForDate);
router.post('/logs', protect, validate(s.logSchema), logs.create);
router.post('/logs/from-plan', protect, validate(s.logFromPlanSchema), logs.createFromPlan);
router.delete('/logs/:id', protect, logs.remove);
router.get('/logs/summary', protect, validate(s.summaryQuerySchema, 'query'), logs.summary);

export default router;
