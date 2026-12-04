import { ProgressBar } from './ui';

/** Headline number with a target and progress bar. */
export default function StatTile({ icon: Icon, label, value, target, display, targetDisplay, overIsBad = false, footnote }) {
  const ratio = target ? value / target : 0;
  const remaining = target - value;
  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 text-[13px] text-muted">
        {Icon && <Icon className="size-4 text-forest-700" />}
        {label}
      </div>
      <p className="mt-2 text-[24px] font-semibold tracking-tight leading-none">
        {display}
        <span className="text-[13px] font-normal text-subtle"> / {targetDisplay}</span>
      </p>
      <div className="mt-3">
        <ProgressBar value={value} max={target} overIsBad={overIsBad} label={label} />
      </div>
      <p className={`mt-2 text-[12px] ${overIsBad && ratio > 1 ? 'text-clay-600' : 'text-muted'}`}>
        {footnote ?? `${Math.round(ratio * 100)}% of target${remaining > 0 ? '' : ' reached'}`}
      </p>
    </div>
  );
}
