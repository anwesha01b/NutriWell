import { useEffect, useState } from 'react';
import { ArrowLeftRight, TrendingDown, Search } from 'lucide-react';
import { Modal, Spinner, EmptyState, ErrorState } from '../ui';
import { planApi } from '../../api/endpoints';
import { parseError } from '../../api/client';
import { inr, num, qty, signed } from '../../utils/format';

const MATCH_TEXT = {
  protein: 'Quantities are matched to give the same protein.',
  calories: 'Quantities are matched to give the same calories.',
  weight: 'Quantities are matched by weight.',
};

function Delta({ value, fmt, goodWhen }) {
  const good = goodWhen === 'lower' ? value < 0 : value > 0;
  const color = value === 0 ? 'text-subtle' : good ? 'text-forest-600' : 'text-clay-600';
  return <span className={`tabular-nums ${color}`}>{signed(value, fmt)}</span>;
}

export default function SubstituteModal({ planId, target, onClose, onApplied }) {
  const [state, setState] = useState({ loading: true, error: null, data: null });
  const [choice, setChoice] = useState(null);
  const [scope, setScope] = useState('item');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const open = Boolean(target);

  useEffect(() => {
    if (!target) return;
    setState({ loading: true, error: null, data: null });
    setChoice(null);
    setScope('item');
    setSaveError('');
    planApi
      .substitutes(planId, target.mealIndex, target.itemIndex)
      .then((data) => setState({ loading: false, error: null, data }))
      .catch((err) => setState({ loading: false, error: parseError(err).message, data: null }));
  }, [planId, target]);

  const apply = async () => {
    if (!choice) return;
    setSaving(true);
    setSaveError('');
    try {
      const res = await planApi.substitute(planId, { ...target, ingredientId: choice, scope });
      onApplied(res);
    } catch (err) {
      setSaveError(parseError(err).message);
    } finally {
      setSaving(false);
    }
  };

  const cur = state.data?.current;
  const options = state.data?.options || [];

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="max-w-2xl"
      title={cur ? `Substitute ${cur.name}` : 'Find a substitute'}
      description={cur ? `${qty(cur.qty, cur.unit)} · ${inr(cur.cost, true)} · ${num(cur.protein, 1)} g protein · ${num(cur.calories)} kcal` : undefined}
      footer={
        options.length > 0 && (
          <>
            <button className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button className="btn-primary" onClick={apply} disabled={!choice || saving}>
              {saving ? <Spinner /> : <ArrowLeftRight className="size-4" />} Replace & recalculate
            </button>
          </>
        )
      }
    >
      {state.loading && (
        <div className="flex items-center gap-2 text-muted py-8 justify-center">
          <Spinner /> Finding alternatives…
        </div>
      )}
      {state.error && <ErrorState message={state.error} />}
      {state.data && options.length === 0 && (
        <EmptyState
          icon={Search}
          title="No substitutes available"
          description={`There's no alternative to ${cur.name} that fits your diet and allergy settings.`}
        />
      )}

      {options.length > 0 && (
        <>
          <p className="text-[13px] text-muted mb-3">{MATCH_TEXT[cur.matchBy]} Sorted cheapest first.</p>
          <div className="border border-line rounded-md overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead className="bg-sage-50">
                <tr>
                  <th className="table-head px-3 py-2">Ingredient</th>
                  <th className="table-head px-3 py-2 text-right">Qty</th>
                  <th className="table-head px-3 py-2 text-right">Cost</th>
                  <th className="table-head px-3 py-2 text-right">Δ Cost</th>
                  <th className="table-head px-3 py-2 text-right">Δ Protein</th>
                  <th className="table-head px-3 py-2 text-right">Δ kcal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {options.map((o) => {
                  const id = o.ingredient._id;
                  const on = choice === id;
                  return (
                    <tr
                      key={id}
                      onClick={() => setChoice(id)}
                      className={`cursor-pointer ${on ? 'bg-forest-50' : 'hover:bg-sage-50'}`}
                    >
                      <td className="px-3 py-2.5">
                        <label className="flex items-center gap-2.5 cursor-pointer">
                          <input
                            type="radio"
                            name="substitute"
                            checked={on}
                            onChange={() => setChoice(id)}
                            className="accent-forest-700"
                          />
                          <span className="font-medium">{o.ingredient.name}</span>
                          {o.diff.cost < 0 && (
                            <span className="badge bg-forest-50 text-forest-700 normal-case tracking-normal">
                              <TrendingDown className="size-3" /> Cheaper
                            </span>
                          )}
                        </label>
                      </td>
                      <td className="px-3 py-2.5 text-right whitespace-nowrap">{qty(o.qty, o.unit)}</td>
                      <td className="px-3 py-2.5 text-right">{inr(o.cost, true)}</td>
                      <td className="px-3 py-2.5 text-right">
                        <Delta value={o.diff.cost} fmt={(v) => inr(v, true)} goodWhen="lower" />
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <Delta value={o.diff.protein} fmt={(v) => `${num(v, 1)} g`} goodWhen="higher" />
                      </td>
                      <td className="px-3 py-2.5 text-right text-muted tabular-nums">{signed(o.diff.calories, num)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <fieldset className="mt-4">
            <legend className="label">Apply to</legend>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={scope === 'item' ? 'chip-on' : 'chip-off'} onClick={() => setScope('item')}>
                This meal only
              </button>
              <button type="button" className={scope === 'plan' ? 'chip-on' : 'chip-off'} onClick={() => setScope('plan')}>
                Every meal using {cur.name}
              </button>
            </div>
          </fieldset>
          {saveError && <p className="text-[13px] text-clay-600 mt-3">{saveError}</p>}
        </>
      )}
    </Modal>
  );
}
