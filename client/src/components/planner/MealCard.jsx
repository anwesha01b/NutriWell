import { Sunrise, Sun, Cookie, Moon, ArrowLeftRight, Home } from 'lucide-react';
import { SLOT_LABELS, inr, num, qty } from '../../utils/format';

const ICONS = { breakfast: Sunrise, lunch: Sun, snack: Cookie, dinner: Moon };

export default function MealCard({ meal, onSwap }) {
  const Icon = ICONS[meal.slot];
  return (
    <article className="card">
      <header className="flex items-start gap-3 px-5 pt-4 pb-3 border-b border-line">
        <div className="size-9 rounded-md bg-sage-100 text-forest-700 flex items-center justify-center shrink-0">
          <Icon className="size-[18px]" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[12px] font-medium uppercase tracking-wide text-subtle">{SLOT_LABELS[meal.slot]}</p>
          <h3 className="font-semibold leading-snug">{meal.name}</h3>
        </div>
        <div className="text-right shrink-0">
          <p className="font-semibold">{inr(meal.totals.outOfPocket, true)}</p>
          <p className="text-[12px] text-muted">
            {num(meal.totals.calories)} kcal · {num(meal.totals.protein, 1)} g protein
          </p>
        </div>
      </header>

      <ul className="divide-y divide-line">
        {meal.items.map((it, idx) => (
          <li key={`${it.ingredient}-${idx}`} className="flex items-center gap-3 px-5 py-2.5">
            <div className="flex-1 min-w-0">
              <p className="text-[14px] truncate">
                {it.name}
                {it.available && (
                  <span className="badge bg-sage-100 text-forest-700 ml-2 align-middle normal-case tracking-normal">
                    <Home className="size-3" /> Have it
                  </span>
                )}
              </p>
              <p className="text-[12px] text-subtle">
                {qty(it.qty, it.unit)} · {num(it.calories)} kcal · {num(it.protein, 1)} g protein
                {it.substitutedFrom && <span className="text-forest-600"> · swapped from {it.substitutedFrom}</span>}
              </p>
            </div>
            <span className={`text-[13px] tabular-nums ${it.available ? 'text-subtle line-through' : ''}`}>
              {inr(it.cost, true)}
            </span>
            {onSwap && (
              <button
                type="button"
                className="btn-ghost h-8 px-2 text-[13px]"
                onClick={() => onSwap(idx)}
                aria-label={`Find substitutes for ${it.name}`}
                title="Find a substitute"
              >
                <ArrowLeftRight className="size-4" />
                <span className="hidden sm:inline">Swap</span>
              </button>
            )}
          </li>
        ))}
      </ul>
    </article>
  );
}
