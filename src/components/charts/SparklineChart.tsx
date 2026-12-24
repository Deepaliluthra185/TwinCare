'use client';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceArea,
} from 'recharts';

interface Props {
  values: number[];
  normalMin?: number;
  normalMax?: number;
  height?: number;
  unit?: string;
  label?: string;
}

export function SparklineChart({
  values,
  normalMin,
  normalMax,
  height = 140,
  unit = '',
  label = 'Value',
}: Props) {
  if (values.length < 2) return null;

  const data = values.map((value, idx) => {
    const daysAgo = values.length - 1 - idx;
    return {
      day: daysAgo === 0 ? 'Today' : `${daysAgo}d ago`,
      value,
      isLast: idx === values.length - 1,
    };
  });

  const latest = values[values.length - 1];
  const minVal = Math.min(...values, normalMin ?? Infinity);
  const maxVal = Math.max(...values, normalMax ?? -Infinity);
  const pad = Math.max(0.5, (maxVal - minVal) * 0.14);
  const domainMin = Math.floor((minVal - pad) * 10) / 10;
  const domainMax = Math.ceil((maxVal + pad) * 10) / 10;

  return (
    <div style={{ width: '100%' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 8,
          gap: 8,
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontSize: '12.5px', fontWeight: 500, color: 'var(--text-primary)' }}>
          {label}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {normalMin != null && normalMax != null && (
            <span style={{ fontSize: '11.5px', color: 'var(--status-normal)', fontWeight: 500 }}>
              Normal: {normalMin}–{normalMax}
            </span>
          )}
          <span
            style={{
              fontSize: '12px',
              fontWeight: 600,
              color: 'var(--accent)',
              background: 'var(--accent-subtle)',
              padding: '2px 10px',
              borderRadius: 9999,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            Latest: {latest} {unit}
          </span>
        </div>
      </div>

      <div style={{ width: '100%', height }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 12, left: -14, bottom: 2 }}>
            <defs>
              <linearGradient id="tcAreaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2F5BEA" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#2F5BEA" stopOpacity={0.02} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="rgba(20, 24, 43, 0.08)" vertical={false} />

            {normalMin != null && normalMax != null && (
              <ReferenceArea
                y1={normalMin}
                y2={normalMax}
                fill="#16A34A"
                fillOpacity={0.10}
                stroke="#16A34A"
                strokeOpacity={0.25}
                strokeDasharray="3 3"
              />
            )}

            <XAxis
              dataKey="day"
              stroke="#4A5170"
              tick={{ fontSize: 11, fill: '#4A5170' }}
              tickLine={false}
              axisLine={{ stroke: 'rgba(20, 24, 43, 0.10)' }}
              interval={Math.max(1, Math.floor(data.length / 4))}
            />
            <YAxis
              domain={[domainMin, domainMax]}
              stroke="#4A5170"
              tick={{ fontSize: 11, fill: '#4A5170' }}
              tickLine={false}
              axisLine={false}
              width={44}
            />
            <Tooltip
              formatter={(v: unknown) => [`${v} ${unit}`.trim(), label]}
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.96)',
                border: '1px solid rgba(20, 24, 43, 0.12)',
                borderRadius: 12,
                boxShadow: '0 8px 24px rgba(60, 80, 160, 0.14)',
                fontSize: 12,
                color: '#14182B',
              }}
              labelStyle={{ color: '#4A5170', fontWeight: 500, marginBottom: 2 }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#2F5BEA"
              strokeWidth={2.2}
              fill="url(#tcAreaFill)"
              isAnimationActive={true}
              animationDuration={950}
              animationEasing="ease-out"
              dot={(dotProps: { cx?: number; cy?: number; payload?: { isLast?: boolean }; index?: number }) => {
                const { cx, cy, payload, index } = dotProps;
                if (cx == null || cy == null) return <g key={`empty-${index}`} />;
                if (payload?.isLast) {
                  return (
                    <g key={`last-${index}`}>
                      <circle cx={cx} cy={cy} r={6} fill="#2F5BEA" className="tc-latest-pulse" />
                      <circle cx={cx} cy={cy} r={4.5} fill="#2F5BEA" stroke="#FFFFFF" strokeWidth={2} />
                    </g>
                  );
                }
                return <g key={`dot-${index}`} />;
              }}
              activeDot={{ r: 5, fill: '#2F5BEA', stroke: '#FFFFFF', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
