import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, Award, PackageCheck } from 'lucide-react';
import { ChartTooltip } from '../components/charts/ChartTooltip';
import { Card, CardHeader } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingState } from '../components/ui/LoadingState';
import { useSalesData } from '../hooks/useSalesData';
import { formatCompactCurrency, formatCurrency, formatNumber, formatPercent } from '../utils/formatters';

export const ProductAnalyticsPage: React.FC = () => {
  const { filteredRecords, isLoading, products, categories, resetFilters } = useSalesData();

  if (isLoading) return <LoadingState />;
  if (filteredRecords.length === 0) return <EmptyState onReset={resetFilters} />;

  const top10Products = products.slice(0, 10);
  const lowestProducts = [...products].sort((a, b) => a.profit - b.profit).slice(0, 8);

  return (
    <div className="space-y-6">
      {/* Category-Wise Summary Cards */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {categories.map((cat) => (
          <Card key={cat.category} className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {cat.category}
              </span>
              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 tabular-nums">
                {cat.revenueShare.toFixed(1)}% of sales
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
              {formatCurrency(cat.revenue)}
            </p>
            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600 tabular-nums">
              <span>Profit: <strong className="text-emerald-700">{formatCurrency(cat.profit)}</strong></span>
              <span>Units: <strong className="text-slate-900">{formatNumber(cat.units)}</strong></span>
              <span>Margin: <strong className="text-slate-900">{formatPercent(cat.margin)}</strong></span>
            </div>
          </Card>
        ))}
      </section>

      {/* Top 10 Products Chart */}
      <Card>
        <CardHeader
          title="Top 10 Products by Revenue"
          subtitle="Highest-grossing SKUs compared against net profit generated"
          action={
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              <Award className="h-3.5 w-3.5" />
              Top Performers
            </span>
          }
        />
        <div className="px-4 pb-5" style={{ width: '100%', height: 360 }}>
          <ResponsiveContainer>
            <BarChart
              data={top10Products}
              layout="vertical"
              margin={{ top: 8, right: 24, left: 10, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
              <XAxis
                type="number"
                tickFormatter={(v: number) => formatCompactCurrency(v)}
                tick={{ fontSize: 11, fill: '#64748B' }}
              />
              <YAxis
                type="category"
                dataKey="productName"
                width={215}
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

      {/* Top 10 Table & Lowest Performing Products */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader
            title="Top 10 Product Scorecard"
            subtitle="Revenue, net profit, units sold, and margin breakdown"
            action={<PackageCheck className="h-4 w-4 text-brand-600" />}
          />
          <div className="overflow-x-auto px-5 pb-5">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-3 py-2.5">Product</th>
                  <th className="px-3 py-2.5 text-right">Units</th>
                  <th className="px-3 py-2.5 text-right">Revenue</th>
                  <th className="px-3 py-2.5 text-right">Profit</th>
                  <th className="px-3 py-2.5 text-right">Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {top10Products.map((p) => (
                  <tr key={p.productId} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2.5">
                      <p className="font-semibold text-slate-900">{p.productName}</p>
                      <p className="text-[11px] text-slate-500">{p.category} • {p.subcategory}</p>
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-700 tabular-nums">
                      {formatNumber(p.units)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(p.revenue)}
                    </td>
                    <td
                      className={`px-3 py-2.5 text-right font-semibold tabular-nums ${
                        p.profit >= 0 ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {formatCurrency(p.profit)}
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-700 tabular-nums">
                      {formatPercent(p.margin)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Lowest-Performing Products (Profitability)"
            subtitle="SKUs with lowest or negative net profit requiring pricing review"
            action={<AlertTriangle className="h-4 w-4 text-amber-600" />}
          />
          <div className="overflow-x-auto px-5 pb-5">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-3 py-2.5">Product</th>
                  <th className="px-3 py-2.5 text-right">Revenue</th>
                  <th className="px-3 py-2.5 text-right">Avg Disc</th>
                  <th className="px-3 py-2.5 text-right">Profit</th>
                  <th className="px-3 py-2.5 text-right">Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lowestProducts.map((p) => (
                  <tr key={p.productId} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2.5">
                      <p className="font-semibold text-slate-900">{p.productName}</p>
                      <p className="text-[11px] text-slate-500">{p.category} • {p.units} units</p>
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-800 tabular-nums">
                      {formatCurrency(p.revenue)}
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-600 tabular-nums">
                      {formatPercent(p.avgDiscount)}
                    </td>
                    <td
                      className={`px-3 py-2.5 text-right font-semibold tabular-nums ${
                        p.profit >= 0 ? 'text-slate-800' : 'text-rose-600'
                      }`}
                    >
                      {formatCurrency(p.profit)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          p.margin < 0
                            ? 'bg-rose-100 text-rose-700'
                            : p.margin < 10
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {formatPercent(p.margin)}
                      </span>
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
