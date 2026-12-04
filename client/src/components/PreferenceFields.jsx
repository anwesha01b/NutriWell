import { Field } from './ui';
import { ALLERGEN_LABELS, DIET_LABELS } from '../utils/format';

/**
 * Diet, allergies and daily targets. Used by registration, profile and the planner.
 * `value` holds { diet, allergies, calorieTarget, proteinTarget, dailyBudget }.
 */
export default function PreferenceFields({ value, onChange, errors = {}, idPrefix = 'pref' }) {
  const set = (key, v) => onChange({ ...value, [key]: v });
  const toggleAllergy = (a) =>
    set('allergies', value.allergies.includes(a) ? value.allergies.filter((x) => x !== a) : [...value.allergies, a]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Field label="Daily food budget (₹)" error={errors.dailyBudget} htmlFor={`${idPrefix}-budget`}>
          <input
            id={`${idPrefix}-budget`}
            type="number"
            min={30}
            max={2000}
            className={`input ${errors.dailyBudget ? 'input-error' : ''}`}
            value={value.dailyBudget}
            onChange={(e) => set('dailyBudget', e.target.value)}
          />
        </Field>
        <Field label="Calories (kcal/day)" error={errors.calorieTarget} htmlFor={`${idPrefix}-cal`}>
          <input
            id={`${idPrefix}-cal`}
            type="number"
            min={1000}
            max={5000}
            step={50}
            className={`input ${errors.calorieTarget ? 'input-error' : ''}`}
            value={value.calorieTarget}
            onChange={(e) => set('calorieTarget', e.target.value)}
          />
        </Field>
        <Field label="Protein (g/day)" error={errors.proteinTarget} htmlFor={`${idPrefix}-prot`}>
          <input
            id={`${idPrefix}-prot`}
            type="number"
            min={20}
            max={250}
            className={`input ${errors.proteinTarget ? 'input-error' : ''}`}
            value={value.proteinTarget}
            onChange={(e) => set('proteinTarget', e.target.value)}
          />
        </Field>
      </div>

      <Field label="Dietary preference" error={errors.diet}>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Dietary preference">
          {Object.entries(DIET_LABELS).map(([k, label]) => (
            <button
              type="button"
              role="radio"
              aria-checked={value.diet === k}
              key={k}
              className={value.diet === k ? 'chip-on' : 'chip-off'}
              onClick={() => set('diet', k)}
            >
              {label}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Allergies & intolerances" hint="Recipes containing these are never suggested.">
        <div className="flex flex-wrap gap-2">
          {Object.entries(ALLERGEN_LABELS).map(([k, label]) => (
            <button
              type="button"
              aria-pressed={value.allergies.includes(k)}
              key={k}
              className={value.allergies.includes(k) ? 'chip-on' : 'chip-off'}
              onClick={() => toggleAllergy(k)}
            >
              {label}
            </button>
          ))}
        </div>
      </Field>
    </div>
  );
}

export const DEFAULT_PREFS = {
  diet: 'vegetarian',
  allergies: [],
  calorieTarget: 2000,
  proteinTarget: 60,
  dailyBudget: 150,
};

/** Convert form strings to numbers before sending. */
export function normalizePrefs(p) {
  return {
    diet: p.diet,
    allergies: p.allergies,
    calorieTarget: Number(p.calorieTarget),
    proteinTarget: Number(p.proteinTarget),
    dailyBudget: Number(p.dailyBudget),
  };
}
