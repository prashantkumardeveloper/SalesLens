import React, { useState } from 'react';
import { format, isValid, parseISO, subDays } from 'date-fns';
import { Calendar, ChevronDown, ChevronUp, Filter, RotateCcw } from 'lucide-react';
import { useSalesData } from '../../hooks/useSalesData';

export const GlobalFilterBar: React.FC = () => {
  const {
    filters,
    bounds,
    availableProducts,
    activeFilterCount,
    setFilter,
    setFilters,
    resetFilters,
    filteredRecords,
    allRecords,
  } = useSalesData();

  const [mobileExpanded, setMobileExpanded] = useState(false);

  const applyPreset = (preset: 'all' | '90d' | '2026' | '2025') => {
    if (preset === 'all') {
      setFilters((prev) => ({
        ...prev,
        startDate: bounds.minDate,
        endDate: bounds.maxDate,
      }));
      return;
    }

    if (preset === '90d' && bounds.maxDate) {
      const end = parseISO(bounds.maxDate);
      if (isValid(end)) {
        const start = format(subDays(end, 89), 'yyyy-MM-dd');
        setFilters((prev) => ({
          ...prev,
          startDate: start < bounds.minDate ? bounds.minDate : start,
          endDate: bounds.maxDate,
        }));
      }
      return;
    }

    if (preset === '2026') {
      setFilters((prev) => ({
        ...prev,
        startDate: '2026-01-01',
        endDate: bounds.maxDate >= '2026-12-31' ? '2026-12-31' : bounds.maxDate,
      }));
      return;
    }

    if (preset === '2025') {
      setFilters((prev) => ({
        ...prev,
        startDate: bounds.minDate <= '2025-01-01' ? '2025-01-01' : bounds.minDate,
        endDate: '2025-12-31',
      }));
    }
  };

  return (
    <section
      aria-label="Global analytics filters"
      className="rounded-xl border border-slate-200/90 bg-white px-4 py-3.5 shadow-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700">
            <Filter className="h-3.5 w-3.5 text-brand-600" />
            Global Filters
          </span>
          {activeFilterCount > 0 && (
            <span className="inline-flex items-center rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700 ring-1 ring-inset ring-brand-600/20">
              {activeFilterCount} active
            </span>
          )}
          <span className="text-xs text-slate-500 tabular-nums" data-testid="filtered-record-count">
            Showing <strong className="font-semibold text-slate-800">{filteredRecords.length}</strong> of{' '}
            {allRecords.length} records
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1 rounded-lg bg-slate-100 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => applyPreset('all')}
              className="rounded-md px-2 py-1 font-medium text-slate-600 transition-colors hover:bg-white hover:text-slate-900"
            >
              All Time
            </button>
            <button
              type="button"
              onClick={() => applyPreset('90d')}
              className="rounded-md px-2 py-1 font-medium text-slate-600 transition-colors hover:bg-white hover:text-slate-900"
            >
              Last 90d
            </button>
            <button
              type="button"
              onClick={() => applyPreset('2026')}
              className="rounded-md px-2 py-1 font-medium text-slate-600 transition-colors hover:bg-white hover:text-slate-900"
            >
              2026
            </button>
            <button
              type="button"
              onClick={() => applyPreset('2025')}
              className="rounded-md px-2 py-1 font-medium text-slate-600 transition-colors hover:bg-white hover:text-slate-900"
            >
              2025
            </button>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            disabled={activeFilterCount === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters
          </button>

          <button
            type="button"
            onClick={() => setMobileExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 lg:hidden"
            aria-expanded={mobileExpanded}
          >
            {mobileExpanded ? 'Hide' : 'Filters'}
            {mobileExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      <div
        className={`mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 ${
          mobileExpanded ? 'grid' : 'hidden lg:grid'
        }`}
      >
        <div>
          <label htmlFor="filter-start-date" className="mb-1 flex items-center gap-1 text-[11px] font-medium text-slate-500">
            <Calendar className="h-3 w-3" />
            Start Date
          </label>
          <input
            id="filter-start-date"
            type="date"
            value={filters.startDate}
            min={bounds.minDate}
            max={filters.endDate || bounds.maxDate}
            onChange={(e) => setFilter('startDate', e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/60 px-2.5 py-1.5 text-xs text-slate-800 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>

        <div>
          <label htmlFor="filter-end-date" className="mb-1 flex items-center gap-1 text-[11px] font-medium text-slate-500">
            <Calendar className="h-3 w-3" />
            End Date
          </label>
          <input
            id="filter-end-date"
            type="date"
            value={filters.endDate}
            min={filters.startDate || bounds.minDate}
            max={bounds.maxDate}
            onChange={(e) => setFilter('endDate', e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/60 px-2.5 py-1.5 text-xs text-slate-800 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>

        <div>
          <label htmlFor="filter-region" className="mb-1 block text-[11px] font-medium text-slate-500">
            Region
          </label>
          <select
            id="filter-region"
            value={filters.region}
            onChange={(e) => setFilter('region', e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/60 px-2.5 py-1.5 text-xs text-slate-800 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          >
            <option value="ALL">All Regions</option>
            {bounds.regions.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-category" className="mb-1 block text-[11px] font-medium text-slate-500">
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={(e) => setFilter('category', e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/60 px-2.5 py-1.5 text-xs text-slate-800 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          >
            <option value="ALL">All Categories</option>
            {bounds.categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-product" className="mb-1 block text-[11px] font-medium text-slate-500">
            Product
          </label>
          <select
            id="filter-product"
            value={filters.product}
            onChange={(e) => setFilter('product', e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/60 px-2.5 py-1.5 text-xs text-slate-800 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          >
            <option value="ALL">All Products ({availableProducts.length})</option>
            {availableProducts.map((product) => (
              <option key={product} value={product}>
                {product}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-segment" className="mb-1 block text-[11px] font-medium text-slate-500">
            Sales Segment
          </label>
          <select
            id="filter-segment"
            value={filters.segment}
            onChange={(e) => setFilter('segment', e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/60 px-2.5 py-1.5 text-xs text-slate-800 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          >
            <option value="ALL">All Segments</option>
            {bounds.segments.map((segment) => (
              <option key={segment} value={segment}>
                {segment}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
};
