import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from 'recharts';
import { dayLabel } from '../../utils/format';

// Validated chart colours (see README): series green + amber target line.
export const CHART = {
  series: '#2A7A52',
  over: '#B4532A',
  target: '#C4862F',
  grid: '#EEEBE3',
  axis: '#8F948E',
};

function ChartTooltip({ active, payload, label, format, target, targetLabel }) {
  if (!active || !payload?.length) return null;
  const v = payload[0].value;
  return (
    <div className="card px-3 py-2 text-[12px] shadow-[0_4px_16px_rgba(35,39,42,0.08)]">
      <p className="font-medium text-ink mb-0.5">{dayLabel(label, { weekday: 'short', day: 'numeric', month: 'short' })}</p>
      <p className="text-ink">
        <span className="inline-block size-2 rounded-sm mr-1.5 align-middle" style={{ background: CHART.series }} />
        {format(v)}
      </p>
      {target != null && (
        <p className="text-muted">
          {targetLabel}: {format(target)}
        </p>
      )}
    </div>
  );
}

/**
 * One measure per day as bars, with the daily target as a dashed reference line.
 * When `overIsBad`, days above target are drawn in clay (e.g. overspending).
 */
export default function TargetBarChart({ data, dataKey, target, format, targetLabel = 'Target', overIsBad = false, height = 220 }) {
  // Pick a clean tick step (1, 2, 2.5 or 5 × 10^k) so the axis reads 0, 25, 50… not 0, 38, 113.
  const raw = Math.max(target || 0, ...data.map((d) => d[dataKey])) * 1.08 || 10;
  const mag = 10 ** Math.floor(Math.log10(raw / 5));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw / 5);
  const max = Math.ceil(raw / step) * step;
  const ticks = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 16, right: 8, left: -8, bottom: 0 }} barCategoryGap="28%">
        <CartesianGrid vertical={false} stroke={CHART.grid} />
        <XAxis
          dataKey="date"
          tickFormatter={(d) => dayLabel(d, data.length > 8 ? { day: 'numeric' } : { weekday: 'short' })}
          tickLine={false}
          axisLine={{ stroke: CHART.grid }}
          tick={{ fill: CHART.axis, fontSize: 12 }}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={{ fill: CHART.axis, fontSize: 12 }}
          width={52}
          domain={[0, max]}
          ticks={ticks}
          tickFormatter={(v) => format(v, true)}
        />
        <Tooltip
          cursor={{ fill: '#F1F6F2' }}
          content={<ChartTooltip format={format} target={target} targetLabel={targetLabel} />}
        />
        {target != null && (
          <ReferenceLine
            y={target}
            stroke={CHART.target}
            strokeDasharray="5 4"
            strokeWidth={2}
            label={{ value: targetLabel, position: 'insideTopRight', fill: '#8a5a17', fontSize: 11 }}
          />
        )}
        <Bar dataKey={dataKey} radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false}>
          {data.map((d) => (
            <Cell key={d.date} fill={overIsBad && target != null && d[dataKey] > target ? CHART.over : CHART.series} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
