import { useEffect, useMemo, useState } from 'react';
import { Modal, Field, Spinner } from './ui';
import { logApi } from '../api/endpoints';
import { parseError } from '../api/client';
import { SLOT_LABELS, SLOTS, inr, num } from '../utils/format';

const TABS = [
  { id: 'plan', label: 'From my plan' },
  { id: 'ingredient', label: 'Ingredient' },
  { id: 'custom', label: 'Custom meal' },
];

export default function LogMealModal({ open, onClose, date, plan, ingredients, onLogged }) {
  const [tab, setTab] = useState(plan ? 'plan' : 'ingredient');
  const [slot, setSlot] = useState('lunch');
  const [slots, setSlots] = useState([]);
  const [ing, setIng] = useState({ ingredientId: '', qty: '' });
  const [custom, setCustom] = useState({ name: '', calories: '', protein: '', cost: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTab(plan ? 'plan' : 'ingredient');
    setSlots([]);
    setErrors({});
    setFormError('');
  }, [open, plan]);

  const selectedIng = ingredients.find((i) => i._id === ing.ingredientId);
  const preview = useMemo(() => {
    if (!selectedIng || !(Number(ing.qty) > 0)) return null;
    const f = Number(ing.qty) / selectedIng.basis;
    return {
      calories: selectedIng.nutrition.calories * f,
      protein: selectedIng.nutrition.protein * f,
      cost: selectedIng.price * f,
    };
  }, [selectedIng, ing.qty]);

  const submit = async (e) => {
    e.preventDefault();
    setErrors({});
    setFormError('');
    const local = {};
    if (tab === 'plan' && !slots.length) local.slots = 'Choose at least one meal';
    if (tab === 'ingredient') {
      if (!ing.ingredientId) local.ingredientId = 'Choose an ingredient';
      if (!(Number(ing.qty) > 0)) local.qty = 'Enter a quantity';
    }
    if (tab === 'custom') {
      if (!custom.name.trim()) local.name = 'Name is required';
      if (custom.calories === '' || Number(custom.calories) < 0) local.calories = 'Enter calories';
      if (custom.protein === '' || Number(custom.protein) < 0) local.protein = 'Enter protein';
    }
    if (Object.keys(local).length) return setErrors(local);

    setSaving(true);
    try {
      let message = 'Meal logged';
      if (tab === 'plan') {
        message = (await logApi.fromPlan({ date, slots })).message;
      } else if (tab === 'ingredient') {
        await logApi.create({ date, slot, ingredientId: ing.ingredientId, qty: Number(ing.qty) });
      } else {
        await logApi.create({
          date,
          slot,
          name: custom.name.trim(),
          calories: Number(custom.calories),
          protein: Number(custom.protein),
          cost: Number(custom.cost || 0),
        });
      }
      setIng({ ingredientId: '', qty: '' });
      setCustom({ name: '', calories: '', protein: '', cost: '' });
      onLogged(message);
    } catch (err) {
      const { message, fields } = parseError(err);
      setErrors(fields);
      setFormError(message);
    } finally {
      setSaving(false);
    }
  };

  const slotPicker = (
    <Field label="Meal">
      <div className="flex flex-wrap gap-2">
        {SLOTS.map((s) => (
          <button type="button" key={s} className={slot === s ? 'chip-on' : 'chip-off'} onClick={() => setSlot(s)}>
            {SLOT_LABELS[s]}
          </button>
        ))}
      </div>
    </Field>
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Log a meal"
      description={new Date(`${date}T00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" form="log-form" disabled={saving}>
            {saving && <Spinner />} Save
          </button>
        </>
      }
    >
      <div className="flex gap-1 p-1 bg-sage-100 rounded-md mb-5" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            type="button"
            disabled={t.id === 'plan' && !plan}
            onClick={() => setTab(t.id)}
            className={`flex-1 h-8 rounded text-[13px] font-medium transition-colors disabled:opacity-40 ${
              tab === t.id ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <form id="log-form" onSubmit={submit} noValidate className="space-y-4">
        {tab === 'plan' && plan && (
          <Field label={`Meals from "${plan.title}"`} error={errors.slots}>
            <div className="space-y-2">
              {plan.meals.map((m) => {
                const on = slots.includes(m.slot);
                return (
                  <label
                    key={m.slot}
                    className={`flex items-center gap-3 rounded-md border px-3 py-2.5 cursor-pointer ${
                      on ? 'border-forest-700 bg-forest-50' : 'border-line hover:bg-sage-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="accent-forest-700 size-4"
                      checked={on}
                      onChange={() => setSlots(on ? slots.filter((s) => s !== m.slot) : [...slots, m.slot])}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] text-subtle">{SLOT_LABELS[m.slot]}</p>
                      <p className="text-[14px] font-medium truncate">{m.name}</p>
                    </div>
                    <p className="text-[12px] text-muted text-right">
                      {inr(m.totals.outOfPocket)}
                      <br />
                      {num(m.totals.calories)} kcal · {num(m.totals.protein)} g
                    </p>
                  </label>
                );
              })}
            </div>
          </Field>
        )}

        {tab === 'ingredient' && (
          <>
            {slotPicker}
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <Field label="Ingredient" error={errors.ingredientId} htmlFor="log-ing">
                  <select
                    id="log-ing"
                    className={`input ${errors.ingredientId ? 'input-error' : ''}`}
                    value={ing.ingredientId}
                    onChange={(e) => setIng({ ...ing, ingredientId: e.target.value })}
                  >
                    <option value="">Select…</option>
                    {ingredients.map((i) => (
                      <option key={i._id} value={i._id}>
                        {i.name}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field
                label={`Qty (${selectedIng ? (selectedIng.unit === 'piece' ? 'pcs' : selectedIng.unit) : 'g'})`}
                error={errors.qty}
                htmlFor="log-qty"
              >
                <input
                  id="log-qty"
                  type="number"
                  min="0"
                  className={`input ${errors.qty ? 'input-error' : ''}`}
                  value={ing.qty}
                  onChange={(e) => setIng({ ...ing, qty: e.target.value })}
                />
              </Field>
            </div>
            {preview && (
              <p className="text-[13px] text-muted bg-sage-50 rounded-md px-3 py-2">
                ≈ {num(preview.calories)} kcal · {num(preview.protein, 1)} g protein · {inr(preview.cost, true)}
              </p>
            )}
          </>
        )}

        {tab === 'custom' && (
          <>
            {slotPicker}
            <Field label="What did you eat?" error={errors.name} htmlFor="log-name">
              <input
                id="log-name"
                className={`input ${errors.name ? 'input-error' : ''}`}
                placeholder="e.g. Canteen thali"
                value={custom.name}
                onChange={(e) => setCustom({ ...custom, name: e.target.value })}
              />
            </Field>
            <div className="grid grid-cols-3 gap-3">
              {[
                ['calories', 'Calories'],
                ['protein', 'Protein (g)'],
                ['cost', 'Cost (₹)'],
              ].map(([k, label]) => (
                <Field key={k} label={label} error={errors[k]} htmlFor={`log-${k}`}>
                  <input
                    id={`log-${k}`}
                    type="number"
                    min="0"
                    className={`input ${errors[k] ? 'input-error' : ''}`}
                    value={custom[k]}
                    onChange={(e) => setCustom({ ...custom, [k]: e.target.value })}
                  />
                </Field>
              ))}
            </div>
          </>
        )}
        {formError && <p className="text-[13px] text-clay-600">{formError}</p>}
      </form>
    </Modal>
  );
}
