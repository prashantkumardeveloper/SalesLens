import { describe, expect, it } from 'vitest';
import { SAMPLE_SALES_DATA } from '../../data/sampleSalesData';
import {
  computeCategoryMetrics,
  computeCustomerMetrics,
  computeKpiSummary,
  computeMonthlyTrends,
  computeProductMetrics,
  computeRegionMetrics,
  createDefaultFilters,
  filterSalesRecords,
} from '../analyticsEngine';

describe('analyticsEngine', () => {
  it('computes accurate totals across the full sample dataset', () => {
    const filters = createDefaultFilters(SAMPLE_SALES_DATA);
    const kpis = computeKpiSummary(SAMPLE_SALES_DATA, SAMPLE_SALES_DATA, filters);

    const expectedRevenue = SAMPLE_SALES_DATA.reduce((sum, r) => sum + r.sales, 0);
    const expectedProfit = SAMPLE_SALES_DATA.reduce((sum, r) => sum + r.profit, 0);
    const expectedOrders = new Set(SAMPLE_SALES_DATA.map((r) => r.orderId)).size;
    const expectedCustomers = new Set(SAMPLE_SALES_DATA.map((r) => r.customerId)).size;

    expect(kpis.totalRevenue.value).toBeCloseTo(expectedRevenue, 2);
    expect(kpis.totalProfit.value).toBeCloseTo(expectedProfit, 2);
    expect(kpis.totalOrders.value).toBe(expectedOrders);
    expect(kpis.totalCustomers.value).toBe(expectedCustomers);
    expect(kpis.averageOrderValue.value).toBeCloseTo(expectedRevenue / expectedOrders, 2);
    expect(kpis.profitMargin.value).toBeCloseTo((expectedProfit / expectedRevenue) * 100, 2);
    expect(kpis.totalRevenue.changePercent).not.toBeNull();
  });

  it('compares against prior period when date range is narrowed to 2026', () => {
    const filters = {
      ...createDefaultFilters(SAMPLE_SALES_DATA),
      startDate: '2026-01-01',
      endDate: '2026-11-30',
    };
    const filtered = filterSalesRecords(SAMPLE_SALES_DATA, filters);
    const kpis = computeKpiSummary(filtered, SAMPLE_SALES_DATA, filters);

    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.every((r) => r.orderDate >= '2026-01-01')).toBe(true);
    expect(kpis.comparisonLabel).toBe('vs previous period');
    expect(kpis.totalRevenue.previousValue).toBeGreaterThan(0);
  });

  it('filters correctly by region, category, and segment', () => {
    const filters = {
      ...createDefaultFilters(SAMPLE_SALES_DATA),
      region: 'West',
      category: 'Technology',
      segment: 'Corporate',
    };
    const filtered = filterSalesRecords(SAMPLE_SALES_DATA, filters);

    expect(filtered.length).toBeGreaterThan(0);
    expect(
      filtered.every(
        (r) => r.region === 'West' && r.category === 'Technology' && r.segment === 'Corporate',
      ),
    ).toBe(true);
  });

  it('handles empty record arrays gracefully without NaN', () => {
    const filters = createDefaultFilters(SAMPLE_SALES_DATA);
    const kpis = computeKpiSummary([], SAMPLE_SALES_DATA, filters);

    expect(kpis.totalRevenue.value).toBe(0);
    expect(kpis.totalProfit.value).toBe(0);
    expect(kpis.averageOrderValue.value).toBe(0);
    expect(kpis.profitMargin.value).toBe(0);
    expect(kpis.totalRevenue.changePercent).toBeNull();
  });

  it('computes consistent category, product, region, customer, and monthly breakdowns', () => {
    const categories = computeCategoryMetrics(SAMPLE_SALES_DATA);
    const regions = computeRegionMetrics(SAMPLE_SALES_DATA);
    const products = computeProductMetrics(SAMPLE_SALES_DATA);
    const customers = computeCustomerMetrics(SAMPLE_SALES_DATA);
    const monthly = computeMonthlyTrends(SAMPLE_SALES_DATA);

    const shareSumCat = categories.reduce((s, c) => s + c.revenueShare, 0);
    const shareSumReg = regions.reduce((s, r) => s + r.revenueShare, 0);

    expect(shareSumCat).toBeCloseTo(100, 0);
    expect(shareSumReg).toBeCloseTo(100, 0);
    expect(products.length).toBeGreaterThanOrEqual(20);
    expect(customers.customers.length).toBeGreaterThan(20);
    expect(customers.repeatRate).toBeGreaterThan(0);
    expect(monthly.length).toBe(23);
    expect(monthly[0].momGrowth).toBeNull();
    expect(monthly[1].momGrowth).not.toBeNull();
  });
});
