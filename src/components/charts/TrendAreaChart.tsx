import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { MonthlyTrendPoint } from '../../types/sales';
import { formatCompactCurrency } from '../../utils/formatters';
import { ChartTooltip } from './ChartTooltip';

interface TrendAreaChartProps {
  data: MonthlyTrendPoint[];
  metric: 'revenue' | 'profit';
  color?: string;
  height?: number;
}

export const TrendAreaChart: React.FC<TrendAreaChartProps> = ({
  data,
  metric,
  color = metric === 'revenue' ? '#2563EB' : '#059669',
  height = 280,
}) => {
  const label = metric === 'revenue' ? 'Revenue' : 'Net Profit';
  const gradientId = `grad-${metric}`;

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.22} />
              <stop offset="95%" stopColor={color} stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={{ stroke: '#CBD5E1' }}
            tickLine={false}
            minTickGap={24}
          />
          <YAxis
            tickFormatter={(v: number) => formatCompactCurrency(v)}
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={false}
            tickLine={false}
            width={62}
          />
          <Tooltip content={<ChartTooltip valueType="currency" />} />
          <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
          <Area
            type="monotone"
            dataKey={metric}
            name={label}
            stroke={color}
            strokeWidth={2.25}
            fillOpacity={1}
            fill={`url(#${gradientId})`}
            activeDot={{ r: 5 }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
