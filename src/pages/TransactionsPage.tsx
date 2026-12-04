import React from 'react';
import { TransactionsTable } from '../components/tables/TransactionsTable';
import { Card, CardHeader } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingState } from '../components/ui/LoadingState';
import { useSalesData } from '../hooks/useSalesData';
import { formatCurrency, formatNumber } from '../utils/formatters';

export const TransactionsPage: React.FC = () => {
  const {
    filteredRecords,
    isLoading,
    kpis,
    downloadFilteredCsv,
    resetFilters,
  } = useSalesData();

  if (isLoading) return <LoadingState />;
  if (filteredRecords.length === 0) return <EmptyState onReset={resetFilters} />;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Filtered Line Items
          </p>
          <p className="mt-1.5 text-xl font-bold text-slate-900 tabular-nums">
            {formatNumber(filteredRecords.length)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Filtered Revenue Total
          </p>
          <p className="mt-1.5 text-xl font-bold text-slate-900 tabular-nums">
            {formatCurrency(kpis.totalRevenue.value, true)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Filtered Net Profit
          </p>
          <p
            className={`mt-1.5 text-xl font-bold tabular-nums ${
              kpis.totalProfit.value >= 0 ? 'text-emerald-700' : 'text-rose-600'
            }`}
          >
            {formatCurrency(kpis.totalProfit.value, true)}
          </p>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="All Filtered Transactions"
          subtitle="Click column headers to sort, search across fields, or export the active view to CSV"
        />
        <div className="px-5 pb-5">
          <TransactionsTable
            records={filteredRecords}
            onExportCsv={downloadFilteredCsv}
          />
        </div>
      </Card>
    </div>
  );
};
