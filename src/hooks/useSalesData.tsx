import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { SAMPLE_SALES_DATA } from '../data/sampleSalesData';
import type { CsvValidationResult, FilterState, SalesRecord } from '../types/sales';
import {
  computeCategoryMetrics,
  computeCustomerMetrics,
  computeDailyTrends,
  computeKpiSummary,
  computeLocationMetrics,
  computeMonthlyTrends,
  computeProductMetrics,
  computeRegionMetrics,
  computeSubcategoryMetrics,
  computeYearOverYear,
  createDefaultFilters,
  filterSalesRecords,
  getDatasetBounds,
} from '../utils/analyticsEngine';
import {
  parseAndValidateSalesCsv,
  serializeRecordsToCsv,
  triggerCsvDownload,
} from '../utils/csvProcessor';
import { generateBusinessInsights } from '../utils/insightsEngine';

interface SalesDataContextValue {
  allRecords: SalesRecord[];
  filteredRecords: SalesRecord[];
  datasetName: string;
  isCustomDataset: boolean;
  isLoading: boolean;
  filters: FilterState;
  bounds: ReturnType<typeof getDatasetBounds>;
  availableProducts: string[];
  activeFilterCount: number;
  setFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  resetFilters: () => void;
  resetDashboard: () => void;
  importCsvText: (csvText: string, fileName: string) => CsvValidationResult;
  downloadFilteredCsv: () => void;
  downloadSampleCsv: () => void;
  kpis: ReturnType<typeof computeKpiSummary>;
  monthlyTrends: ReturnType<typeof computeMonthlyTrends>;
  dailyTrends: ReturnType<typeof computeDailyTrends>;
  yoy: ReturnType<typeof computeYearOverYear>;
  categories: ReturnType<typeof computeCategoryMetrics>;
  subcategories: ReturnType<typeof computeSubcategoryMetrics>;
  products: ReturnType<typeof computeProductMetrics>;
  regions: ReturnType<typeof computeRegionMetrics>;
  locations: ReturnType<typeof computeLocationMetrics>;
  customerAnalytics: ReturnType<typeof computeCustomerMetrics>;
  insights: ReturnType<typeof generateBusinessInsights>;
}

const SalesDataContext = createContext<SalesDataContextValue | null>(null);

export const SalesDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [allRecords, setAllRecords] = useState<SalesRecord[]>(SAMPLE_SALES_DATA);
  const [datasetName, setDatasetName] = useState<string>('sample_sales_data.csv');
  const [isCustomDataset, setIsCustomDataset] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [filters, setFilters] = useState<FilterState>(() => createDefaultFilters(SAMPLE_SALES_DATA));

  const bounds = useMemo(() => getDatasetBounds(allRecords), [allRecords]);

  const availableProducts = useMemo(() => {
    const source =
      filters.category === 'ALL'
        ? allRecords
        : allRecords.filter((r) => r.category === filters.category);
    return Array.from(new Set(source.map((r) => r.productName))).sort();
  }, [allRecords, filters.category]);

  const setFilter = useCallback(<K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'category' && value !== 'ALL') {
        const validInCategory = allRecords.some(
          (r) => r.category === value && r.productName === prev.product,
        );
        if (!validInCategory) {
          next.product = 'ALL';
        }
      }
      return next;
    });
  }, [allRecords]);

  const resetFilters = useCallback(() => {
    setFilters(createDefaultFilters(allRecords));
  }, [allRecords]);

  const resetDashboard = useCallback(() => {
    setAllRecords(SAMPLE_SALES_DATA);
    setDatasetName('sample_sales_data.csv');
    setIsCustomDataset(false);
    setFilters(createDefaultFilters(SAMPLE_SALES_DATA));
  }, []);

  const importCsvText = useCallback((csvText: string, fileName: string): CsvValidationResult => {
    setIsLoading(true);
    try {
      const result = parseAndValidateSalesCsv(csvText);
      if (result.valid) {
        setAllRecords(result.records);
        setDatasetName(fileName);
        setIsCustomDataset(true);
        setFilters(createDefaultFilters(result.records));
      }
      return result;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const filteredRecords = useMemo(
    () => filterSalesRecords(allRecords, filters),
    [allRecords, filters],
  );

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.startDate && filters.startDate !== bounds.minDate) count++;
    if (filters.endDate && filters.endDate !== bounds.maxDate) count++;
    if (filters.region !== 'ALL') count++;
    if (filters.category !== 'ALL') count++;
    if (filters.product !== 'ALL') count++;
    if (filters.segment !== 'ALL') count++;
    return count;
  }, [filters, bounds.minDate, bounds.maxDate]);

  const downloadFilteredCsv = useCallback(() => {
    const csv = serializeRecordsToCsv(filteredRecords);
    const stamp = new Date().toISOString().slice(0, 10);
    triggerCsvDownload(csv, `saleslens_filtered_${stamp}.csv`);
  }, [filteredRecords]);

  const downloadSampleCsv = useCallback(() => {
    const csv = serializeRecordsToCsv(SAMPLE_SALES_DATA);
    triggerCsvDownload(csv, 'saleslens_sample_data.csv');
  }, []);

  const kpis = useMemo(
    () => computeKpiSummary(filteredRecords, allRecords, filters),
    [filteredRecords, allRecords, filters],
  );
  const monthlyTrends = useMemo(() => computeMonthlyTrends(filteredRecords), [filteredRecords]);
  const dailyTrends = useMemo(() => computeDailyTrends(filteredRecords), [filteredRecords]);
  const yoy = useMemo(() => computeYearOverYear(filteredRecords), [filteredRecords]);
  const categories = useMemo(() => computeCategoryMetrics(filteredRecords), [filteredRecords]);
  const subcategories = useMemo(() => computeSubcategoryMetrics(filteredRecords), [filteredRecords]);
  const products = useMemo(() => computeProductMetrics(filteredRecords), [filteredRecords]);
  const regions = useMemo(() => computeRegionMetrics(filteredRecords), [filteredRecords]);
  const locations = useMemo(() => computeLocationMetrics(filteredRecords), [filteredRecords]);
  const customerAnalytics = useMemo(() => computeCustomerMetrics(filteredRecords), [filteredRecords]);
  const insights = useMemo(
    () => generateBusinessInsights(filteredRecords, allRecords, filters),
    [filteredRecords, allRecords, filters],
  );

  const value: SalesDataContextValue = {
    allRecords,
    filteredRecords,
    datasetName,
    isCustomDataset,
    isLoading,
    filters,
    bounds,
    availableProducts,
    activeFilterCount,
    setFilter,
    setFilters,
    resetFilters,
    resetDashboard,
    importCsvText,
    downloadFilteredCsv,
    downloadSampleCsv,
    kpis,
    monthlyTrends,
    dailyTrends,
    yoy,
    categories,
    subcategories,
    products,
    regions,
    locations,
    customerAnalytics,
    insights,
  };

  return <SalesDataContext.Provider value={value}>{children}</SalesDataContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export function useSalesData(): SalesDataContextValue {
  const ctx = useContext(SalesDataContext);
  if (!ctx) {
    throw new Error('useSalesData must be used within a SalesDataProvider');
  }
  return ctx;
}
