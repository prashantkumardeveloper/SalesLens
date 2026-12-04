import React from 'react';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { CategoryMetric } from '../../types/sales';
import { formatCompactCurrency, formatPercent } from '../../utils/formatters';
import { ChartTooltip } from './ChartTooltip';

const CATEGORY_COLORS = ['#2563EB', '#059669', '#4F46E5', '#D97706', '#0891B2'];

interface CategoryDonutChartProps {
  data: CategoryMetric[];
  height?: number;
}

export const CategoryDonutChart: React.FC<CategoryDonutChartProps> = ({ data, height = 280 }) => {
  return (
    <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
      <div className="sm:col-span-7" style={{ width: '100%', height }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={data}
              dataKey="revenue"
              nameKey="category"
              cx="50%"
              cy="50%"
              innerRadius="56%"
              outerRadius="82%"
              paddingAngle={3}
              isAnimationActive={false}
            >
              {data.map((entry, idx) => (
                <Cell
                  key={entry.category}
                  fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip valueType="currency" />} />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="space-y-2.5 sm:col-span-5">
        {data.map((item, idx) => (
          <div
            key={item.category}
            className="rounded-lg border border-slate-100 bg-slate-50/80 p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: CATEGORY_COLORS[idx % CATEGORY_COLORS.length] }}
                />
                {item.category}
              </span>
              <span className="text-xs font-bold text-slate-900 tabular-nums">
                {item.revenueShare.toFixed(1)}%
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
              <span>Rev: {formatCompactCurrency(item.revenue)}</span>
              <span>Margin: {formatPercent(item.margin)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
