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
import { ArrowDownCircle, ArrowUpCircle, MapPin } from 'lucide-react';
import { ChartTooltip } from '../components/charts/ChartTooltip';
import { RegionalBarChart } from '../components/charts/RegionalBarChart';
import { Card, CardHeader } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingState } from '../components/ui/LoadingState';
import { useSalesData } from '../hooks/useSalesData';
import { formatCompactCurrency, formatCurrency, formatNumber, formatPercent } from '../utils/formatters';

export const RegionalAnalyticsPage: React.FC = () => {
  const { filteredRecords, isLoading, regions, locations, resetFilters } = useSalesData();

  if (isLoading) return <LoadingState />;
  if (filteredRecords.length === 0) return <EmptyState onReset={resetFilters} />;

  const bestRegion = regions[0];
  const underperformingRegion = regions[regions.length - 1];
  const topCities = locations.slice(0, 10);

  return (
    <div className="space-y-6">
      {/* Best vs Underperforming Regional Highlights */}
      {regions.length > 0 && (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card className="border-emerald-200/80 bg-emerald-50/30 p-5">
            <div className="flex items-start justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  <ArrowUpCircle className="h-4 w-4" />
                  Best-Performing Region
                </span>
                <h3 className="mt-2 text-2xl font-bold text-slate-900">{bestRegion.region}</h3>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 tabular-nums">
                {bestRegion.revenueShare.toFixed(1)}% Share
              </span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 border-t border-emerald-200/60 pt-3 text-xs tabular-nums">
              <div>
                <p className="text-slate-500">Revenue</p>
                <p className="mt-0.5 font-bold text-slate-900">{formatCurrency(bestRegion.revenue)}</p>
              </div>
              <div>
                <p className="text-slate-500">Net Profit</p>
                <p className="mt-0.5 font-bold text-emerald-700">{formatCurrency(bestRegion.profit)}</p>
              </div>
              <div>
                <p className="text-slate-500">Margin</p>
                <p className="mt-0.5 font-bold text-slate-900">{formatPercent(bestRegion.margin)}</p>
              </div>
            </div>
          </Card>

          <Card className="border-amber-200/80 bg-amber-50/30 p-5">
            <div className="flex items-start justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-700">
                  <ArrowDownCircle className="h-4 w-4" />
                  Underperforming / Opportunity Region
                </span>
                <h3 className="mt-2 text-2xl font-bold text-slate-900">
                  {underperformingRegion.region}
                </h3>
              </div>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 tabular-nums">
                {underperformingRegion.revenueShare.toFixed(1)}% Share
              </span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 border-t border-amber-200/60 pt-3 text-xs tabular-nums">
              <div>
                <p className="text-slate-500">Revenue</p>
                <p className="mt-0.5 font-bold text-slate-900">
                  {formatCurrency(underperformingRegion.revenue)}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Net Profit</p>
                <p className="mt-0.5 font-bold text-slate-900">
                  {formatCurrency(underperformingRegion.profit)}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Margin</p>
                <p className="mt-0.5 font-bold text-amber-800">
                  {formatPercent(underperformingRegion.margin)}
                </p>
              </div>
            </div>
          </Card>
        </section>
      )}

      {/* Regional Revenue & Profit Chart + Top Cities Chart */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader
            title="Regional Revenue vs. Profit Comparison"
            subtitle="Territory-level revenue and net profit side-by-side"
          />
          <div className="px-4 pb-5">
            <RegionalBarChart data={regions} height={310} />
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Top 10 Cities by Revenue"
            subtitle="Highest-performing metropolitan markets"
            action={<MapPin className="h-4 w-4 text-brand-600" />}
          />
          <div className="px-4 pb-5" style={{ width: '100%', height: 310 }}>
            <ResponsiveContainer>
              <BarChart
                data={topCities}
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
                  dataKey="city"
                  width={110}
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

      {/* Regional & State/City Breakdown Tables */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-5">
          <CardHeader title="Regional Scorecard" subtitle="Orders, units, customers, and margins" />
          <div className="overflow-x-auto px-5 pb-5">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-3 py-2.5">Region</th>
                  <th className="px-3 py-2.5 text-right">Orders</th>
                  <th className="px-3 py-2.5 text-right">Revenue</th>
                  <th className="px-3 py-2.5 text-right">Profit</th>
                  <th className="px-3 py-2.5 text-right">Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {regions.map((r) => (
                  <tr key={r.region} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2.5 font-semibold text-slate-900">{r.region}</td>
                    <td className="px-3 py-2.5 text-right text-slate-700 tabular-nums">
                      {formatNumber(r.orders)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(r.revenue)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold text-emerald-700 tabular-nums">
                      {formatCurrency(r.profit)}
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-700 tabular-nums">
                      {formatPercent(r.margin)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="xl:col-span-7">
          <CardHeader
            title="State & City Performance"
            subtitle="Detailed geographic breakdown sorted by net revenue"
          />
          <div className="overflow-x-auto px-5 pb-5">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-3 py-2.5">City</th>
                  <th className="px-3 py-2.5">State</th>
                  <th className="px-3 py-2.5">Region</th>
                  <th className="px-3 py-2.5 text-right">Orders</th>
                  <th className="px-3 py-2.5 text-right">Revenue</th>
                  <th className="px-3 py-2.5 text-right">Profit</th>
                  <th className="px-3 py-2.5 text-right">Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {locations.slice(0, 16).map((loc) => (
                  <tr key={`${loc.state}-${loc.city}`} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2.5 font-semibold text-slate-900">{loc.city}</td>
                    <td className="px-3 py-2.5 text-slate-600">{loc.state}</td>
                    <td className="px-3 py-2.5 text-slate-600">{loc.region}</td>
                    <td className="px-3 py-2.5 text-right text-slate-700 tabular-nums">
                      {loc.orders}
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(loc.revenue)}
                    </td>
                    <td
                      className={`px-3 py-2.5 text-right font-semibold tabular-nums ${
                        loc.profit >= 0 ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {formatCurrency(loc.profit)}
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-700 tabular-nums">
                      {formatPercent(loc.margin)}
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
