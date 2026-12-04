import { CheckCircle2 } from 'lucide-react';
import { Logo } from '../ui';

const POINTS = [
  'Meal plans optimised for your budget and protein target',
  'Cheaper ingredient swaps with the nutrition difference shown',
  'Shopping lists priced across stores, plus weekly nutrition tracking',
];

export default function AuthShell({ title, subtitle, children, wide = false }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="hidden lg:flex flex-col justify-between bg-forest-800 text-white p-12">
        <Logo light />
        <div>
          <h2 className="text-[28px] leading-tight font-semibold tracking-tight max-w-sm">
            Eat well on a student budget.
          </h2>
          <p className="text-sage-300 mt-3 max-w-sm">
            NutriWell plans everyday Indian meals that hit your nutrition targets for less money.
          </p>
          <ul className="mt-8 space-y-3">
            {POINTS.map((p) => (
              <li key={p} className="flex gap-3 text-sage-200">
                <CheckCircle2 className="size-5 shrink-0 text-sage-300" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-[12px] text-sage-300">Prices in the app are illustrative sample data.</p>
      </aside>

      <main className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className={`w-full ${wide ? 'max-w-xl' : 'max-w-sm'}`}>
          <div className="lg:hidden mb-8">
            <Logo />
          </div>
          <h1 className="text-[24px] font-semibold tracking-tight">{title}</h1>
          <p className="text-muted mt-1 mb-7">{subtitle}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
