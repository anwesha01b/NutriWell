import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBasket, Store, Search, Trophy, Printer, ListChecks, Tags, Home } from 'lucide-react';
import { PageHeader, Card, EmptyState, ErrorState, Skeleton, SampleDataNote } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { groceryApi } from '../api/endpoints';
import useFetch from '../utils/useFetch';
import { CATEGORY_LABELS, inr } from '../utils/format';

function Segmented({ options, value, onChange, label }) {
  return (
    <div className="inline-flex gap-1 p-1 bg-sage-100 rounded-md" role="group" aria-label={label}>
      {options.map(([v, text, Icon]) => (
        <button
          key={v}
          onClick={() => onChange(v)}
          aria-pressed={value === v}
          className={`px-3 h-8 rounded text-[13px] font-medium flex items-center gap-1.5 ${
            value === v ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'
          }`}
        >
          {Icon && <Icon className="size-4" />}
          {text}
        </button>
      ))}
    </div>
  );
}

function ShoppingList() {
  const { user } = useAuth();
  const [days, setDays] = useState(7);
  const { data, loading, error, reload } = useFetch(() => groceryApi.shoppingList({ days }), [days, user.activePlan]);

  if (loading && !data) return <Skeleton className="h-96" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data.list)
    return (
      <Card>
        <EmptyState
          icon={ListChecks}
          title="No active meal plan"
          description="Choose a plan in the Meal Planner and its shopping list will be generated here."
          action={
            <Link to="/planner" className="btn-primary">
              Go to planner
            </Link>
          }
        />
      </Card>
    );

  const { stores, list, plan } = data;
  const storeName = Object.fromEntries(stores.map((s) => [s.id, s.name]));
  const toBuy = list.items.filter((i) => !i.available);
  const haveIt = list.items.filter((i) => i.available);

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <p className="text-[13px] text-muted">
          From <span className="font-medium text-ink">{plan.title}</span>
        </p>
        <Segmented
          label="Shopping period"
          value={days}
          onChange={setDays}
          options={[
            [1, '1 day'],
            [7, '1 week'],
          ]}
        />
        <button className="btn-secondary ml-auto print:hidden" onClick={() => window.print()}>
          <Printer className="size-4" /> Print
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-6">
        {stores.map((s) => {
          const best = s.id === list.bestSingleStore;
          return (
            <div key={s.id} className={`card p-4 ${best ? 'border-forest-700' : ''}`}>
              <p className="text-[13px] text-muted truncate">{s.name}</p>
              <div className="flex items-center justify-between gap-2 mt-1">
                <p className="text-[22px] font-semibold tracking-tight">{inr(list.storeTotals[s.id])}</p>
                {best && (
                  <span className="badge bg-forest-700 text-white">
                    <Trophy className="size-3" /> Cheapest
                  </span>
                )}
              </div>
              <p className="text-[12px] text-subtle">{s.type} · everything in one store</p>
            </div>
          );
        })}
        <div className="card p-4 bg-forest-50 border-forest-100">
          <p className="text-[13px] text-forest-700 font-medium">Split across stores</p>
          <p className="text-[22px] font-semibold tracking-tight mt-1">{inr(list.bestMixTotal)}</p>
          <p className="text-[12px] text-forest-700">
            Saves up to {inr(list.maxSavings)} vs the priciest store
          </p>
        </div>
      </div>

      <Card bodyClass="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead className="bg-sage-50 border-b border-line">
              <tr>
                <th className="table-head px-4 py-2.5">Item</th>
                <th className="table-head px-4 py-2.5 text-right">Quantity</th>
                {stores.map((s) => (
                  <th key={s.id} className="table-head px-4 py-2.5 text-right whitespace-nowrap">
                    {s.name.split(' ')[0]}
                  </th>
                ))}
                <th className="table-head px-4 py-2.5">Buy at</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {toBuy.map((i) => (
                <tr key={i.ingredient}>
                  <td className="px-4 py-2.5">
                    <p className="font-medium">{i.name}</p>
                    <p className="text-[12px] text-subtle">{CATEGORY_LABELS[i.category]}</p>
                  </td>
                  <td className="px-4 py-2.5 text-right whitespace-nowrap">{i.displayQty}</td>
                  {stores.map((s) => (
                    <td
                      key={s.id}
                      className={`px-4 py-2.5 text-right tabular-nums ${
                        s.id === i.cheapestStore ? 'text-forest-700 font-semibold' : 'text-muted'
                      }`}
                    >
                      {inr(i.costs[s.id], true)}
                    </td>
                  ))}
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    <span className="badge bg-forest-50 text-forest-700 normal-case tracking-normal">
                      {storeName[i.cheapestStore]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {haveIt.length > 0 && (
          <div className="px-4 py-3 border-t border-line text-[13px] text-muted flex items-start gap-2">
            <Home className="size-4 mt-0.5 shrink-0 text-forest-600" />
            <span>
              Already at home (not included in totals): {haveIt.map((i) => `${i.name} (${i.displayQty})`).join(', ')}
            </span>
          </div>
        )}
      </Card>
    </>
  );
}

function PriceComparison() {
  const { data, loading, error, reload } = useFetch(() => groceryApi.compare(), []);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');

  const items = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    return data.items.filter(
      (i) => (category === 'all' || i.category === category) && (!q || i.name.toLowerCase().includes(q))
    );
  }, [data, query, category]);

  if (loading) return <Skeleton className="h-96" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const { stores } = data;
  const wins = Object.fromEntries(stores.map((s) => [s.id, data.items.filter((i) => i.cheapestStore === s.id).length]));

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3 mb-4">
        {stores.map((s) => (
          <div key={s.id} className="card p-4 flex items-center gap-3">
            <div className="size-9 rounded-md bg-sage-100 text-forest-700 flex items-center justify-center">
              <Store className="size-[18px]" />
            </div>
            <div>
              <p className="font-medium text-[14px]">{s.name}</p>
              <p className="text-[12px] text-muted">
                Cheapest for {wins[s.id]} of {data.items.length} items
              </p>
            </div>
          </div>
        ))}
      </div>

      <Card bodyClass="p-0">
        <div className="flex flex-wrap gap-3 p-4 border-b border-line">
          <div className="relative flex-1 min-w-48">
            <Search className="size-4 text-subtle absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              className="input pl-9"
              placeholder="Search ingredients"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search ingredients"
            />
          </div>
          <select className="input w-auto" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
            <option value="all">All categories</option>
            {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        {items.length === 0 ? (
          <EmptyState icon={Search} title="No matching ingredients" description="Try a different search or category." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead className="bg-sage-50 border-b border-line">
                <tr>
                  <th className="table-head px-4 py-2.5">Ingredient</th>
                  <th className="table-head px-4 py-2.5">Per</th>
                  {stores.map((s) => (
                    <th key={s.id} className="table-head px-4 py-2.5 text-right whitespace-nowrap">
                      {s.name}
                    </th>
                  ))}
                  <th className="table-head px-4 py-2.5 text-right">Spread</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((i) => (
                  <tr key={i._id} className="hover:bg-sage-50/60">
                    <td className="px-4 py-2.5">
                      <p className="font-medium">{i.name}</p>
                      <p className="text-[12px] text-subtle">{CATEGORY_LABELS[i.category]}</p>
                    </td>
                    <td className="px-4 py-2.5 text-muted">{i.unit}</td>
                    {stores.map((s) => {
                      const best = s.id === i.cheapestStore;
                      return (
                        <td key={s.id} className="px-4 py-2.5 text-right tabular-nums">
                          <span className={best ? 'text-forest-700 font-semibold' : 'text-muted'}>
                            {inr(i.prices[s.id], i.unit === 'piece')}
                          </span>
                          {best && <span className="sr-only"> (cheapest)</span>}
                        </td>
                      );
                    })}
                    <td className="px-4 py-2.5 text-right text-muted tabular-nums">{i.savingsPct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}

export default function Grocery() {
  const [tab, setTab] = useState('list');
  return (
    <>
      <PageHeader
        title="Grocery Comparison"
        description="Price your plan across stores and find where each ingredient is cheapest."
        actions={<SampleDataNote />}
      />
      <div className="mb-5 print:hidden">
        <Segmented
          label="Grocery view"
          value={tab}
          onChange={setTab}
          options={[
            ['list', 'Shopping list', ShoppingBasket],
            ['compare', 'Price comparison', Tags],
          ]}
        />
      </div>
      {tab === 'list' ? <ShoppingList /> : <PriceComparison />}
    </>
  );
}
