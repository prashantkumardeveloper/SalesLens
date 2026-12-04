import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltip } from '../components/charts/ChartTooltip';
import { Card, CardHeader } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingState } from '../components/ui/LoadingState';
import { useSalesData } from '../hooks/useSalesData';
import { formatCompactCurrency, formatCurrency, formatPercent } from '../utils/formatters';

const YEAR_COLORS = ['#94A3B8', '#2563EB', '#059669', '#4F46E5'];

export const SalesAnalyticsPage: React.FC = () => {
  const {
    filteredRecords,
    isLoading,
    monthlyTrends,
    dailyTrends,
    yoy,
    categories,
    subcategories,
    resetFilters,
  } = useSalesData();

  if (isLoading) return <LoadingState />;
  if (filteredRecords.length === 0) return <EmptyState onReset={resetFilters} />;

  const momData = monthlyTrends.filter((m) => m.momGrowth !== null);

  return (
    <div className="space-y-6">
      {/* Monthly Revenue & Profit Composed Chart */}
      <Card>
        <CardHeader
          title="Monthly Revenue & Profit Analysis"
          subtitle="Monthly revenue bars overlaid with net profit and profit margin trajectory"
        />
        <div className="px-4 pb-5" style={{ width: '100%', height: 320 }}>
          <ResponsiveContainer>
            <ComposedChart data={monthlyTrends} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={{ stroke: '#CBD5E1' }}
                tickLine={false}
                minTickGap={20}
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
              <Bar dataKey="revenue" name="Monthly Revenue" fill="#2563EB" radius={[4, 4, 0, 0]} maxBarSize={32} isAnimationActive={false} />
              <Line
                type="monotone"
                dataKey="profit"
                name="Net Profit"
                stroke="#059669"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* YoY Comparison & MoM Growth */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader
            title="Year-over-Year Revenue Comparison"
            subtitle="Calendar month comparison across available years"
          />
          <div className="px-4 pb-5" style={{ width: '100%', height: 290 }}>
            <ResponsiveContainer>
              <LineChart data={yoy.data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="monthLabel"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v: number) => formatCompactCurrency(v)}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  width={60}
                />
                <Tooltip content={<ChartTooltip valueType="currency" />} />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                {yoy.years.map((year, idx) => (
                  <Line
                    key={year}
                    type="monotone"
                    dataKey={year}
                    name={`${year} Revenue`}
                    stroke={YEAR_COLORS[idx % YEAR_COLORS.length]}
                    strokeWidth={2.25}
                    dot={{ r: 3 }}
                    isAnimationActive={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Month-over-Month Growth (%)"
            subtitle="Sequential monthly revenue percentage change"
          />
          <div className="px-4 pb-5" style={{ width: '100%', height: 290 }}>
            <ResponsiveContainer>
              <BarChart data={momData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                  minTickGap={22}
                />
                <YAxis
                  tickFormatter={(v: number) => `${v}%`}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                />
                <Tooltip content={<ChartTooltip valueType="percent" />} />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Bar dataKey="momGrowth" name="MoM Growth %" radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false}>
                  {momData.map((entry) => (
                    <Cell
                      key={entry.monthKey}
                      fill={(entry.momGrowth ?? 0) >= 0 ? '#059669' : '#E11D48'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Daily Sales Trends */}
      <Card>
        <CardHeader
          title="Daily Sales Trends"
          subtitle={`Granular daily revenue across ${dailyTrends.length} active transaction days`}
        />
        <div className="px-4 pb-5" style={{ width: '100%', height: 260 }}>
          <ResponsiveContainer>
            <LineChart data={dailyTrends} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={{ stroke: '#CBD5E1' }}
                tickLine={false}
                minTickGap={35}
              />
              <YAxis
                tickFormatter={(v: number) => formatCompactCurrency(v)}
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
                width={60}
              />
              <Tooltip content={<ChartTooltip valueType="currency" />} />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Line
                type="monotone"
                dataKey="revenue"
                name="Daily Revenue"
                stroke="#2563EB"
                strokeWidth={1.75}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Category & Subcategory Breakdown */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-5">
          <CardHeader
            title="Sales by Category"
            subtitle="Category-level revenue, profit, and discount impact"
          />
          <div className="overflow-x-auto px-5 pb-5">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-3 py-2.5">Category</th>
                  <th className="px-3 py-2.5 text-right">Revenue</th>
                  <th className="px-3 py-2.5 text-right">Profit</th>
                  <th className="px-3 py-2.5 text-right">Margin</th>
                  <th className="px-3 py-2.5 text-right">Avg Disc</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {categories.map((c) => (
                  <tr key={c.category} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2.5 font-semibold text-slate-900">{c.category}</td>
                    <td className="px-3 py-2.5 text-right font-medium text-slate-800 tabular-nums">
                      {formatCurrency(c.revenue)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-medium text-emerald-700 tabular-nums">
                      {formatCurrency(c.profit)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          c.margin >= 15
                            ? 'bg-emerald-50 text-emerald-700'
                            : c.margin >= 8
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {formatPercent(c.margin)}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-600 tabular-nums">
                      {formatPercent(c.avgDiscount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="xl:col-span-7">
          <CardHeader
            title="Subcategory Performance"
            subtitle="Revenue and net profit ranked across all subcategories"
          />
          <div className="px-4 pb-5" style={{ width: '100%', height: 320 }}>
            <ResponsiveContainer>
              <BarChart
                data={subcategories}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis
                  type="number"
                  tickFormatter={(v: number) => formatCompactCurrency(v)}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                />
                <YAxis
                  type="category"
                  dataKey="subcategory"
                  width={150}
                  tick={{ fontSize: 11, fill: '#334155' }}
                />
                <Tooltip content={<ChartTooltip valueType="currency" />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="revenue" name="Revenue" fill="#2563EB" radius={[0, 4, 4, 0]} isAnimationActive={false} />
                <Bar dataKey="profit" name="Net Profit" fill="#059669" radius={[0, 4, 4, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};
