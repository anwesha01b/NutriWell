# NutriWell – Smart Nutrition & Grocery Budget Optimizer

A full-stack MERN application that plans affordable, protein-rich Indian meals within a daily food budget. It generates two optimised meal plans, suggests cheaper ingredient swaps, compares grocery prices across sample stores and tracks daily nutrition and spending.

> **Note:** All prices are **illustrative sample data** in INR, not live market prices. Nutrition values are approximate.

---

## Features

| Area | What it does |
|---|---|
| **Authentication** | Register (2-step: account → targets), login, JWT-protected routes, profile & password management |
| **Dashboard** | Today's spend, calories and protein vs targets; weekly spending chart; active plan with one-click "Log as eaten" |
| **Smart Meal Planner** | Enter budget, calorie & protein targets, diet, allergies and ingredients already at home → get a **Budget Saver** and a **Balanced Nutrition** plan (breakfast, lunch, evening snack, dinner) with quantities, cost, calories and protein |
| **Optimisation engine** | Constraint-based branch-and-bound search over recipes × portion sizes, using ingredient data from MongoDB (no randomness, no AI APIs) |
| **Ingredient substitution** | Swap any ingredient (e.g. paneer → soya chunks). Shows Δ cost / Δ protein / Δ kcal; applies to one meal or the whole plan and recalculates totals |
| **Grocery comparison** | Shopping list (1 day / 1 week) priced at 3 sample stores, cheapest store per item, best single store and split-basket savings; full price comparison table |
| **Nutrition analytics** | Log meals (from plan, by ingredient + quantity, or custom), daily progress, 7/14/30-day calorie, protein and spending charts, table view |

## Tech stack

- **Frontend:** React 19 (Vite), Tailwind CSS v4, React Router, Context API, Recharts, Lucide React, Axios
- **Backend:** Node.js, Express 5, MongoDB with Mongoose, JWT, bcrypt, Zod validation

---

## Getting started

### Prerequisites

- **Node.js 20+** (developed on Node 26)
- **MongoDB** running locally on `mongodb://127.0.0.1:27017`, or a MongoDB Atlas connection string

### 1. Install dependencies

```bash
npm run install:all
```

(This installs the root, `server/` and `client/` packages.)

### 2. Configure environment variables

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env     # optional – defaults work in development
```

Edit `server/.env` and set a long random `JWT_SECRET`. Change `MONGO_URI` if you use Atlas.

| Variable (server) | Description |
|---|---|
| `PORT` | API port (default `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret for signing tokens |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `CLIENT_URL` | Allowed CORS origin (default `http://localhost:5173`) |

| Variable (client) | Description |
|---|---|
| `VITE_API_URL` | API base URL (default `/api`, proxied to port 5000 by Vite) |

### 3. Seed the database

```bash
npm run seed         # 37 ingredients + 39 recipe templates
npm run seed:demo    # optional: demo account with an active plan and ~2 weeks of meal logs
```

Demo login (after `seed:demo`): **demo@nutriwell.test / demo1234**

### 4. Run the app

```bash
npm run dev
```

This starts the API on http://localhost:5000 and the React app on **http://localhost:5173**.

To run them separately: `npm run dev --prefix server` and `npm run dev --prefix client`.

### Optional: check the optimiser from the command line

```bash
npm run test:optimizer --prefix server
```

Runs four scenarios (vegetarian, vegan with soy allergy, high-protein non-veg, very tight budget) and prints both plans with timings.

---

## How the meal optimiser works

Source: [`server/src/services/optimizer.js`](server/src/services/optimizer.js)

1. **Filter:** remove every recipe containing an ingredient outside the user's diet (diet levels: vegan < vegetarian < eggetarian < non-vegetarian) or containing an allergen they selected.
2. **Expand:** turn each recipe into *options* at portion sizes 0.5×–2.5×. Quantities are rounded to realistic amounts (whole rotis and eggs, 5 g steps), and cost and nutrition are calculated from the ingredient documents. Options far from the slot's expected calorie share (breakfast 25%, lunch 35%, snack 12%, dinner 28%) are discarded.
3. **Search:** depth-first **branch-and-bound** over the four meal slots.
   - Hard constraints: total calories within ±8% of target, protein ≥ target, out-of-pocket cost ≤ budget.
   - Pruning uses suffix bounds (minimum remaining cost, min/max remaining calories, max remaining protein), so impossible branches are cut early.
4. **Objectives:**
   - **Budget Saver:** minimise rupee cost (calorie deviation and protein shortfall only break ties).
   - **Balanced Nutrition:** minimise a weighted score of calorie deviation, protein gap, macro balance (carbs 45–60%, fat 18–32% of energy), slot calorie distribution and repeated protein sources, with cost as a light secondary term.
5. **Relaxation:** if nothing is feasible, constraints are relaxed step by step (±12% calories and 90% protein, then protein maximised within budget, then the closest plan over budget). The plan carries a note explaining what was relaxed.

Ingredients the user already has count as ₹0 out-of-pocket, so the optimiser prefers recipes that use them. A typical run evaluates 10⁴–10⁶ complete combinations in under 250 ms.

**Substitution** ([`services/substitution.js`](server/src/services/substitution.js)): ingredients belong to substitute groups (protein mains, pulses, staples, breakfast grains, milk, snacks…). Each group matches the replacement quantity by **protein**, **calories** or **weight**. For example, 50 g paneer (9 g protein) becomes about 15 g soya chunks.

---

## Project structure

```
├── client/                      React + Vite frontend
│   └── src/
│       ├── api/                 Axios instance + endpoint functions
│       ├── components/
│       │   ├── layout/          AppLayout (sidebar/top bar), AuthShell
│       │   ├── planner/         PlanSummaryCard, MealCard, SubstituteModal, IngredientPicker
│       │   ├── charts/          TargetBarChart (Recharts)
│       │   └── ui/              Card, Modal, Field, ProgressBar, Empty/Error states…
│       ├── context/             AuthContext, ToastContext
│       ├── pages/               Dashboard, Planner, Grocery, Nutrition, Profile, Login, Register
│       └── utils/               formatting helpers, useFetch hook
└── server/                      Express API
    └── src/
        ├── config/              env, db connection, domain constants (diets, stores, slots)
        ├── models/              User, Ingredient, Recipe, MealPlan, MealLog
        ├── controllers/         auth, plans, catalog/grocery, logs
        ├── services/            optimizer, substitution, grocery, nutrition helpers
        ├── middleware/          JWT auth, Zod validation, error handler
        ├── validators/          request schemas
        ├── routes/              all /api routes
        └── seed/                seed data, seed scripts, optimiser test
```

## API overview

All routes are prefixed with `/api`. Routes marked 🔒 need `Authorization: Bearer <token>`.

| Method | Route | Description |
|---|---|---|
| POST | `/auth/register` | Create account (+ optional preferences) |
| POST | `/auth/login` | Log in, returns JWT |
| GET 🔒 | `/auth/me` | Current user |
| PUT 🔒 | `/users/profile` | Update name / preferences |
| PUT 🔒 | `/users/password` | Change password |
| GET 🔒 | `/ingredients` | Ingredient catalogue |
| POST 🔒 | `/plans/generate` | Run optimiser, returns Budget Saver + Balanced plans |
| GET 🔒 | `/plans/latest` · `/plans/active` · `/plans/:id` | Fetch plans |
| POST 🔒 | `/plans/:id/select` | Make a plan active |
| GET 🔒 | `/plans/:id/substitutes?mealIndex=&itemIndex=` | Substitute options for one ingredient |
| PATCH 🔒 | `/plans/:id/substitute` | Apply a substitution (`scope: item \| plan`) |
| GET 🔒 | `/grocery/compare` | Per-store prices for all ingredients |
| GET 🔒 | `/grocery/shopping-list?days=1\|7` | Shopping list for the active plan |
| GET 🔒 | `/logs?date=` · POST `/logs` · POST `/logs/from-plan` · DELETE `/logs/:id` | Meal logging |
| GET 🔒 | `/logs/summary?end=&days=` | Daily totals for charts |

Validation errors return `400` with `{ message, errors: { field: message } }`.

## Design notes

- Palette: deep forest green (`#1F4D3A`) primary, soft sage secondary, warm off-white (`#FAF8F3`) background, white cards with subtle borders, charcoal text, Inter font.
- Chart colours (`#2A7A52` series, `#C4862F` target line) were checked for colour-blind separation and contrast. Over-budget days are drawn in clay (`#B4532A`). Every chart has a table view.
- Every data view has loading (skeleton), error (with retry) and empty states.

## Scope

Pantry inventory, expiry tracking, chatbots, payments, live grocery APIs and barcode scanning are deliberately left out to keep this a focused mini-project.
