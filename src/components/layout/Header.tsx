import React from 'react';
import { useLocation } from 'react-router-dom';
import { Download, FileDown, Menu, RotateCcw, Upload } from 'lucide-react';
import { useSalesData } from '../../hooks/useSalesData';

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  '/': {
    title: 'Executive Overview',
    subtitle: 'Real-time revenue performance, profitability KPIs, and strategic alerts',
  },
  '/sales': {
    title: 'Sales Analytics',
    subtitle: 'Monthly & daily revenue trajectories, YoY comparisons, and growth velocity',
  },
  '/products': {
    title: 'Product Analytics',
    subtitle: 'SKU revenue rankings, margin leaders, and underperforming product diagnostics',
  },
  '/regions': {
    title: 'Regional Analytics',
    subtitle: 'Territory revenue share, state/city hotspots, and regional profitability',
  },
  '/customers': {
    title: 'Customer Analytics',
    subtitle: 'Account revenue concentration, repeat buyer cohorts, and segment mix',
  },
  '/insights': {
    title: 'Business Insights & Recommendations',
    subtitle: 'Automated dataset observations paired with prioritized management actions',
  },
  '/transactions': {
    title: 'Transactions Ledger',
    subtitle: 'Searchable, sortable order-level audit table with filtered CSV export',
  },
};

interface HeaderProps {
  onOpenMobileMenu: () => void;
  onOpenUploadModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenMobileMenu,
  onOpenUploadModal,
}) => {
  const { pathname } = useLocation();
  const {
    isCustomDataset,
    filteredRecords,
    downloadFilteredCsv,
    downloadSampleCsv,
    resetDashboard,
  } = useSalesData();

  const meta = PAGE_TITLES[pathname] ?? PAGE_TITLES['/'];

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
      <div className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight text-slate-900 sm:text-xl">
              {meta.title}
            </h1>
            <p className="hidden text-xs text-slate-500 sm:block">{meta.subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenUploadModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-navy-800"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Upload CSV</span>
          </button>

          <button
            type="button"
            onClick={downloadFilteredCsv}
            disabled={filteredRecords.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5 text-brand-600" />
            <span className="hidden sm:inline">Export Filtered CSV</span>
            <span className="sm:hidden">Export</span>
          </button>

          <button
            type="button"
            onClick={downloadSampleCsv}
            title="Download Sample Dataset CSV"
            className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
          >
            <FileDown className="h-3.5 w-3.5" />
            <span>Sample CSV</span>
          </button>

          {isCustomDataset && (
            <button
              type="button"
              onClick={resetDashboard}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset Dashboard</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
