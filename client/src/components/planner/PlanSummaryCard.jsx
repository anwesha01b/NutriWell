import { PiggyBank, Scale, CheckCircle2 } from 'lucide-react';
import { ProgressBar, Spinner } from '../ui';
import { inr, num } from '../../utils/format';

const META = {
  saver: { icon: PiggyBank, blurb: 'Lowest cost that still meets your calorie and protein targets.' },
  balanced: { icon: Scale, blurb: 'Closest to your targets with a healthy macro split and more variety.' },
};

function Metric({ label, value, target, unit, overIsBad, format = num }) {
  return (
    <div>
      <div className="flex items-baseline justify-between text-[13px] mb-1">
        <span className="text-muted">{label}</span>
        <span>
          <span className="font-semibold text-ink">{format(value)}</span>
          <span className="text-subtle">
            {' '}
            / {format(target)}
            {unit}
          </span>
        </span>
      </div>
      <ProgressBar value={value} max={target} overIsBad={overIsBad} label={label} />
    </div>
  );
}

export default function PlanSummaryCard({ plan, viewing, isActive, onView, onSelect, selecting }) {
  const { icon: Icon, blurb } = META[plan.type];
  const t = plan.totals;
  const i = plan.inputs;

  return (
    <div
      className={`card p-5 transition-colors ${viewing ? 'border-forest-700 ring-1 ring-forest-700' : 'hover:border-sage-300'}`}
    >
      <button type="button" onClick={onView} className="w-full text-left" aria-pressed={viewing}>
        <div className="flex items-start gap-3">
          <div className="size-9 rounded-md bg-forest-50 text-forest-700 flex items-center justify-center shrink-0">
            <Icon className="size-[18px]" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold">{plan.title}</h3>
              {isActive && (
                <span className="badge bg-forest-700 text-white">
                  <CheckCircle2 className="size-3" /> Active
                </span>
              )}
            </div>
            <p className="text-[13px] text-muted mt-0.5">{blurb}</p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-[22px] font-semibold leading-none tracking-tight">{inr(t.outOfPocket)}</p>
            <p className="text-[12px] text-subtle mt-1">per day</p>
          </div>
        </div>

        <div className="space-y-3 mt-5">
          <Metric label="Cost" value={t.outOfPocket} target={i.dailyBudget} overIsBad format={(v) => inr(v)} />
          <Metric label="Calories" value={t.calories} target={i.calorieTarget} unit=" kcal" />
          <Metric label="Protein" value={t.protein} target={i.proteinTarget} unit=" g" />
        </div>
      </button>

      <div className="flex items-center justify-between gap-3 mt-5 pt-4 border-t border-line">
        <p className="text-[12px] text-subtle">
          C {num(t.carbs)} g · F {num(t.fat)} g
        </p>
        {isActive ? (
          <span className="text-[13px] text-forest-700 font-medium">Shown on your dashboard</span>
        ) : (
          <button type="button" className="btn-primary h-8" onClick={onSelect} disabled={selecting}>
            {selecting && <Spinner />} Use this plan
          </button>
        )}
      </div>
    </div>
  );
}
