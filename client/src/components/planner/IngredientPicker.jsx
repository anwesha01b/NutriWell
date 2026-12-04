import { useMemo, useState } from 'react';
import { Search, Check } from 'lucide-react';
import { CATEGORY_LABELS } from '../../utils/format';

/** Searchable multi-select of ingredients the user already has at home. */
export default function IngredientPicker({ ingredients, selected, onChange }) {
  const [query, setQuery] = useState('');

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const map = {};
    for (const ing of ingredients) {
      if (q && !ing.name.toLowerCase().includes(q)) continue;
      (map[ing.category] ||= []).push(ing);
    }
    return Object.entries(map);
  }, [ingredients, query]);

  const toggle = (id) => onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="label mb-0">Ingredients you already have</span>
        {selected.length > 0 && (
          <button type="button" className="text-[12px] text-muted hover:text-ink" onClick={() => onChange([])}>
            Clear ({selected.length})
          </button>
        )}
      </div>
      <p className="text-[12px] text-subtle mb-2">These count as ₹0, so the optimiser prefers recipes that use them.</p>
      <div className="relative mb-2">
        <Search className="size-4 text-subtle absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          className="input pl-9"
          placeholder="Search ingredients"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search ingredients"
        />
      </div>
      <div className="border border-line rounded-md max-h-64 overflow-y-auto divide-y divide-line">
        {groups.length === 0 && <p className="text-sm text-muted p-3">No ingredients match "{query}".</p>}
        {groups.map(([cat, items]) => (
          <div key={cat} className="px-3 py-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-subtle mb-2">{CATEGORY_LABELS[cat]}</p>
            <div className="flex flex-wrap gap-1.5">
              {items.map((ing) => {
                const on = selected.includes(ing._id);
                return (
                  <button
                    type="button"
                    key={ing._id}
                    aria-pressed={on}
                    onClick={() => toggle(ing._id)}
                    className={on ? 'chip-on' : 'chip-off'}
                  >
                    {on && <Check className="size-3.5" />}
                    {ing.name}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
