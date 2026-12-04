import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Crown, Repeat, UserCheck, Users } from 'lucide-react';
import { ChartTooltip } from '../components/charts/ChartTooltip';
import { Card, CardHeader } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingState } from '../components/ui/LoadingState';
import { useSalesData } from '../hooks/useSalesData';
import {
  formatCompactCurrency,
  formatCurrency,
  formatDisplayDate,
  formatNumber,
  formatPercent,
} from '../utils/formatters';

const SEGMENT_COLORS = ['#2563EB', '#059669', '#4F46E5', '#D97706'];

export const CustomerAnalyticsPage: React.FC = () => {
  const { filteredRecords, isLoading, customerAnalytics, kpis, resetFilters } = useSalesData();

  if (isLoading) return <LoadingState />;
  if (filteredRecords.length === 0) return <EmptyState onReset={resetFilters} />;

  const { customers, segments, repeatBuckets, repeatRate } = customerAnalytics;
  const top10Customers = customers.slice(0, 10);
  const top10Share = top10Customers.reduce((sum, c) => sum + c.revenueShare, 0);

  return (
    <div className="space-y-6">
      {/* Customer Summary KPI Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Unique Customers
            </span>
            <Users className="h-4 w-4 text-brand-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {formatNumber(customers.length)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Active purchasing accounts in current filter
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Repeat Customer Rate
            </span>
            <Repeat className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {formatPercent(repeatRate)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Customers with 2 or more completed orders
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Top 10 Concentration
            </span>
            <Crown className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {formatPercent(top10Share)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Share of total revenue from top 10 buyers
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Avg Revenue / Customer
            </span>
            <UserCheck className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {formatCurrency(customers.length > 0 ? kpis.totalRevenue.value / customers.length : 0)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Lifetime value across filtered period
          </p>
        </Card>
      </section>

      {/* Segmentation & Repeat Buyer Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader
            title="Customer Segmentation"
            subtitle="Revenue share and profitability across Consumer, Corporate, and Home Office"
          />
          <div className="grid grid-cols-1 items-center gap-4 px-5 pb-5 sm:grid-cols-12">
            <div className="sm:col-span-6" style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={segments}
                    dataKey="revenue"
                    nameKey="segment"
                    cx="50%"
                    cy="50%"
                    innerRadius="55%"
                    outerRadius="82%"
                    paddingAngle={3}
                    isAnimationActive={false}
                  >
                    {segments.map((seg, idx) => (
                      <Cell
                        key={seg.segment}
                        fill={SEGMENT_COLORS[idx % SEGMENT_COLORS.length]}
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
            <div className="space-y-2.5 sm:col-span-6">
              {segments.map((s, idx) => (
                <div
                  key={s.segment}
                  className="rounded-lg border border-slate-100 bg-slate-50/80 p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: SEGMENT_COLORS[idx % SEGMENT_COLORS.length] }}
                      />
                      {s.segment}
                    </span>
                    <span className="text-xs font-bold text-slate-900 tabular-nums">
                      {s.revenueShare.toFixed(1)}%
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                    <span>{s.customers} customers • {s.orders} orders</span>
                    <span>Margin: {formatPercent(s.margin)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Repeat Customer Frequency Tiers"
            subtitle="Customer distribution and revenue contribution by order count"
          />
          <div className="px-4 pb-5" style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer>
              <BarChart data={repeatBuckets} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="tier"
                  tick={{ fontSize: 11, fill: '#475569' }}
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
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="revenue" name="Tier Revenue" fill="#2563EB" radius={[4, 4, 0, 0]} maxBarSize={44} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Top Customers Revenue Contribution Chart + Leaderboard */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-5">
          <CardHeader
            title="Top 10 Customers by Revenue"
            subtitle="Highest-value accounts driving portfolio sales"
          />
          <div className="px-4 pb-5" style={{ width: '100%', height: 360 }}>
            <ResponsiveContainer>
              <BarChart
                data={top10Customers}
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
                  dataKey="customerName"
                  width={155}
                  tick={{ fontSize: 11, fill: '#334155' }}
                />
                <Tooltip content={<ChartTooltip valueType="currency" />} />
                <Bar dataKey="revenue" name="Revenue" fill="#2563EB" radius={[0, 4, 4, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="xl:col-span-7">
          <CardHeader
            title="Customer Revenue Contribution Ledger"
            subtitle="Top customer accounts ranked by net sales and order frequency"
          />
          <div className="overflow-x-auto px-5 pb-5">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-3 py-2.5">Customer</th>
                  <th className="px-3 py-2.5">Segment</th>
                  <th className="px-3 py-2.5 text-right">Orders</th>
                  <th className="px-3 py-2.5 text-right">Revenue</th>
                  <th className="px-3 py-2.5 text-right">Share</th>
                  <th className="px-3 py-2.5 text-right">Profit</th>
                  <th className="px-3 py-2.5 text-right">Last Order</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.slice(0, 12).map((c) => (
                  <tr key={c.customerId} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2.5">
                      <p className="font-semibold text-slate-900">{c.customerName}</p>
                      <p className="text-[11px] text-slate-500">{c.customerId} • {c.region}</p>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        {c.segment}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-700 tabular-nums">{c.orders}</td>
                    <td className="px-3 py-2.5 text-right font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(c.revenue)}
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-600 tabular-nums">
                      {c.revenueShare.toFixed(1)}%
                    </td>
                    <td
                      className={`px-3 py-2.5 text-right font-semibold tabular-nums ${
                        c.profit >= 0 ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {formatCurrency(c.profit)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-right text-slate-500 tabular-nums">
                      {formatDisplayDate(c.lastOrderDate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};
