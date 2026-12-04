import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CreditCard,
  DollarSign,
  Lightbulb,
  Percent,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react';
import { CategoryDonutChart } from '../components/charts/CategoryDonutChart';
import { RegionalBarChart } from '../components/charts/RegionalBarChart';
import { TrendAreaChart } from '../components/charts/TrendAreaChart';
import { KpiCard } from '../components/dashboard/KpiCard';
import { TransactionsTable } from '../components/tables/TransactionsTable';
import { Card, CardHeader } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingState } from '../components/ui/LoadingState';
import { useSalesData } from '../hooks/useSalesData';
import { formatCurrency, formatNumber, formatPercent } from '../utils/formatters';

export const OverviewPage: React.FC = () => {
  const {
    filteredRecords,
    isLoading,
    kpis,
    monthlyTrends,
    categories,
    regions,
    insights,
    resetFilters,
  } = useSalesData();

  if (isLoading) return <LoadingState />;
  if (filteredRecords.length === 0) return <EmptyState onReset={resetFilters} />;

  return (
    <div className="space-y-6">
      {/* 6 Executive KPI Cards */}
      <section aria-label="Key Performance Indicators" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <KpiCard
          title="Total Revenue"
          value={formatCurrency(kpis.totalRevenue.value)}
          changePercent={kpis.totalRevenue.changePercent}
          comparisonLabel={kpis.comparisonLabel}
          icon={DollarSign}
          accentColor="blue"
        />
        <KpiCard
          title="Total Profit"
          value={formatCurrency(kpis.totalProfit.value)}
          changePercent={kpis.totalProfit.changePercent}
          comparisonLabel={kpis.comparisonLabel}
          icon={TrendingUp}
          accentColor="emerald"
        />
        <KpiCard
          title="Total Orders"
          value={formatNumber(kpis.totalOrders.value)}
          changePercent={kpis.totalOrders.changePercent}
          comparisonLabel={kpis.comparisonLabel}
          icon={ShoppingBag}
          accentColor="indigo"
        />
        <KpiCard
          title="Total Customers"
          value={formatNumber(kpis.totalCustomers.value)}
          changePercent={kpis.totalCustomers.changePercent}
          comparisonLabel={kpis.comparisonLabel}
          icon={Users}
          accentColor="cyan"
        />
        <KpiCard
          title="Average Order Value"
          value={formatCurrency(kpis.averageOrderValue.value, true)}
          changePercent={kpis.averageOrderValue.changePercent}
          comparisonLabel={kpis.comparisonLabel}
          icon={CreditCard}
          accentColor="amber"
        />
        <KpiCard
          title="Profit Margin"
          value={formatPercent(kpis.profitMargin.value)}
          changePercent={kpis.profitMargin.changePercent}
          comparisonLabel={kpis.comparisonLabel}
          icon={Percent}
          accentColor="slate"
          isMarginPoints
        />
      </section>

      {/* Revenue & Profit Trend Charts */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader
            title="Revenue Trend"
            subtitle="Monthly net sales trajectory across selected filters"
            action={
              <Link
                to="/sales"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
              >
                Deep Dive <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="px-4 pb-5">
            <TrendAreaChart data={monthlyTrends} metric="revenue" />
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Profit Trend"
            subtitle="Monthly net profit performance after discounts and COGS"
            action={
              <Link
                to="/sales"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
              >
                Growth Analysis <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="px-4 pb-5">
            <TrendAreaChart data={monthlyTrends} metric="profit" />
          </div>
        </Card>
      </section>

      {/* Category & Regional Performance */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader
            title="Sales by Category"
            subtitle="Revenue contribution and profit margin by product category"
            action={
              <Link
                to="/products"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
              >
                Product Mix <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="px-5 pb-5">
            <CategoryDonutChart data={categories} height={260} />
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Regional Performance"
            subtitle="Revenue vs. net profit comparison across sales territories"
            action={
              <Link
                to="/regions"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
              >
                Territory View <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="px-4 pb-5">
            <RegionalBarChart data={regions} height={260} />
          </div>
        </Card>
      </section>

      {/* Automated Executive Insights Highlight */}
      {insights.observations.length > 0 && (
        <Card>
          <CardHeader
            title="Executive Insights Summary"
            subtitle="Live analytical observations calculated from the active dataset"
            action={
              <Link
                to="/insights"
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 transition-colors hover:bg-brand-100"
              >
                <Lightbulb className="h-3.5 w-3.5" />
                View All Insights &amp; Recommendations
              </Link>
            }
          />
          <div className="grid grid-cols-1 gap-3 px-5 pb-5 md:grid-cols-3">
            {insights.observations.slice(0, 3).map((obs) => (
              <div
                key={obs.id}
                className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    {obs.domain}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                      obs.severity === 'positive'
                        ? 'bg-emerald-100 text-emerald-800'
                        : obs.severity === 'critical'
                          ? 'bg-rose-100 text-rose-800'
                          : obs.severity === 'warning'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {obs.metricBadge}
                  </span>
                </div>
                <h4 className="mt-2 text-sm font-semibold text-slate-900">{obs.title}</h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{obs.description}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Recent Transactions */}
      <Card>
        <CardHeader
          title="Recent Transactions"
          subtitle="Latest orders matching your active filters"
          action={
            <Link
              to="/transactions"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              Open Full Ledger <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        />
        <div className="px-5 pb-5">
          <TransactionsTable records={filteredRecords} compact maxCompactRows={8} />
        </div>
      </Card>
    </div>
  );
};
