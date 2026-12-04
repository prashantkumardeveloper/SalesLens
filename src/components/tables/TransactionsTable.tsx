import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Download, Search } from 'lucide-react';
import type { SalesRecord } from '../../types/sales';
import { formatCurrency, formatDisplayDate } from '../../utils/formatters';

type SortField = 'orderId' | 'orderDate' | 'customerName' | 'productName' | 'category' | 'region' | 'quantity' | 'sales' | 'profit';
type SortDirection = 'asc' | 'desc';

interface TransactionsTableProps {
  records: SalesRecord[];
  compact?: boolean;
  maxCompactRows?: number;
  onExportCsv?: () => void;
}

export const TransactionsTable: React.FC<TransactionsTableProps> = ({
  records,
  compact = false,
  maxCompactRows = 8,
  onExportCsv,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('orderDate');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  const searched = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.orderId.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.productName.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.region.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.state.toLowerCase().includes(q),
    );
  }, [records, searchQuery]);

  const sorted = useMemo(() => {
    const copy = [...searched];
    copy.sort((a, b) => {
      const av = a[sortField];
      const bv = b[sortField];
      let cmp = 0;
      if (typeof av === 'number' && typeof bv === 'number') {
        cmp = av - bv;
      } else {
        cmp = String(av).localeCompare(String(bv));
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return copy;
  }, [searched, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, totalPages);

  const visibleRows = useMemo(() => {
    if (compact) {
      return sorted.slice(0, maxCompactRows);
    }
    const start = (currentPage - 1) * pageSize;
    return sorted.slice(start, start + pageSize);
  }, [sorted, compact, maxCompactRows, currentPage, pageSize]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'orderDate' || field === 'sales' || field === 'profit' ? 'desc' : 'asc');
    }
    setPage(1);
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="h-3 w-3 text-slate-400" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3 w-3 text-brand-600" />
    ) : (
      <ArrowDown className="h-3 w-3 text-brand-600" />
    );
  };

  return (
    <div className="space-y-3">
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search order, customer, product, city..."
              aria-label="Search transactions"
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <label className="flex items-center gap-1.5 text-xs text-slate-500">
              Rows:
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-700"
              >
                <option value={10}>10</option>
                <option value={15}>15</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </label>
            {onExportCsv && (
              <button
                type="button"
                onClick={onExportCsv}
                disabled={records.length === 0}
                className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-navy-800 disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV ({records.length})
              </button>
            )}
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
          <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
            <tr>
              {[
                { key: 'orderId', label: 'Order ID', align: 'left' },
                { key: 'orderDate', label: 'Order Date', align: 'left' },
                { key: 'customerName', label: 'Customer', align: 'left' },
                { key: 'productName', label: 'Product', align: 'left' },
                { key: 'category', label: 'Category', align: 'left' },
                { key: 'region', label: 'Region', align: 'left' },
                { key: 'quantity', label: 'Qty', align: 'right' },
                { key: 'sales', label: 'Revenue', align: 'right' },
                { key: 'profit', label: 'Profit', align: 'right' },
              ].map((col) => (
                <th key={col.key} className={`whitespace-nowrap px-3.5 py-3 ${col.align === 'right' ? 'text-right' : ''}`}>
                  <button
                    type="button"
                    onClick={() => toggleSort(col.key as SortField)}
                    className={`inline-flex items-center gap-1 font-semibold uppercase hover:text-slate-900 ${
                      col.align === 'right' ? 'flex-row-reverse' : ''
                    }`}
                  >
                    {col.label}
                    {renderSortIcon(col.key as SortField)}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {visibleRows.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-xs text-slate-500">
                  No transactions match your search criteria.
                </td>
              </tr>
            ) : (
              visibleRows.map((row) => (
                <tr key={row.orderId} className="transition-colors hover:bg-slate-50/90">
                  <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-[11px] font-medium text-brand-700">
                    {row.orderId}
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-2.5 text-slate-600 tabular-nums">
                    {formatDisplayDate(row.orderDate)}
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-2.5 font-medium text-slate-900">
                    {row.customerName}
                  </td>
                  <td className="max-w-[220px] truncate px-3.5 py-2.5 text-slate-700" title={row.productName}>
                    {row.productName}
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-2.5">
                    <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                      {row.category}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-2.5 text-slate-600">{row.region}</td>
                  <td className="whitespace-nowrap px-3.5 py-2.5 text-right text-slate-700 tabular-nums">
                    {row.quantity}
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-2.5 text-right font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(row.sales, true)}
                  </td>
                  <td
                    className={`whitespace-nowrap px-3.5 py-2.5 text-right font-semibold tabular-nums ${
                      row.profit >= 0 ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {formatCurrency(row.profit, true)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!compact && sorted.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-500">
          <p className="tabular-nums">
            Showing <strong className="text-slate-800">{(currentPage - 1) * pageSize + 1}</strong>–
            <strong className="text-slate-800">{Math.min(currentPage * pageSize, sorted.length)}</strong> of{' '}
            <strong className="text-slate-800">{sorted.length}</strong> orders
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <span className="px-2 font-medium text-slate-700 tabular-nums">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
