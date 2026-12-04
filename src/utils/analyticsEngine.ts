import {
  differenceInCalendarDays,
  format,
  isValid,
  parseISO,
  subDays,
  addDays,
} from 'date-fns';
import type {
  CategoryMetric,
  CustomerMetric,
  CustomerSegmentMetric,
  DailyTrendPoint,
  FilterState,
  KpiMetricWithChange,
  KpiSummary,
  LocationMetric,
  MonthlyTrendPoint,
  ProductMetric,
  RegionMetric,
  RepeatCustomerBucket,
  SalesRecord,
  SubcategoryMetric,
  YearOverYearPoint,
} from '../types/sales';

export function getDatasetBounds(records: SalesRecord[]): {
  minDate: string;
  maxDate: string;
  regions: string[];
  categories: string[];
  products: string[];
  segments: string[];
} {
  if (records.length === 0) {
    return {
      minDate: '',
      maxDate: '',
      regions: [],
      categories: [],
      products: [],
      segments: [],
    };
  }

  let minDate = records[0].orderDate;
  let maxDate = records[0].orderDate;
  const regionSet = new Set<string>();
  const categorySet = new Set<string>();
  const productSet = new Set<string>();
  const segmentSet = new Set<string>();

  for (const r of records) {
    if (r.orderDate < minDate) minDate = r.orderDate;
    if (r.orderDate > maxDate) maxDate = r.orderDate;
    regionSet.add(r.region);
    categorySet.add(r.category);
    productSet.add(r.productName);
    segmentSet.add(r.segment);
  }

  return {
    minDate,
    maxDate,
    regions: Array.from(regionSet).sort(),
    categories: Array.from(categorySet).sort(),
    products: Array.from(productSet).sort(),
    segments: Array.from(segmentSet).sort(),
  };
}

export function createDefaultFilters(records: SalesRecord[]): FilterState {
  const { minDate, maxDate } = getDatasetBounds(records);
  return {
    startDate: minDate,
    endDate: maxDate,
    region: 'ALL',
    category: 'ALL',
    product: 'ALL',
    segment: 'ALL',
  };
}

export function filterSalesRecords(
  records: SalesRecord[],
  filters: FilterState,
): SalesRecord[] {
  return records.filter((r) => {
    if (filters.startDate && r.orderDate < filters.startDate) return false;
    if (filters.endDate && r.orderDate > filters.endDate) return false;
    if (filters.region !== 'ALL' && r.region !== filters.region) return false;
    if (filters.category !== 'ALL' && r.category !== filters.category) return false;
    if (filters.product !== 'ALL' && r.productName !== filters.product) return false;
    if (filters.segment !== 'ALL' && r.segment !== filters.segment) return false;
    return true;
  });
}

function calculateRawTotals(records: SalesRecord[]) {
  let revenue = 0;
  let profit = 0;
  let units = 0;
  let discountSum = 0;
  const orderIds = new Set<string>();
  const customerIds = new Set<string>();

  for (const r of records) {
    revenue += r.sales;
    profit += r.profit;
    units += r.quantity;
    discountSum += r.discount;
    orderIds.add(r.orderId);
    customerIds.add(r.customerId);
  }

  const orders = orderIds.size;
  const customers = customerIds.size;
  const aov = orders > 0 ? revenue / orders : 0;
  const margin = revenue > 0 ? (profit / revenue) * 100 : 0;
  const avgDiscount = records.length > 0 ? (discountSum / records.length) * 100 : 0;

  return {
    revenue,
    profit,
    orders,
    customers,
    aov,
    margin,
    units,
    avgDiscount,
  };
}

function pctChange(current: number, previous: number | null): number | null {
  if (previous === null || previous === 0) return null;
  return ((current - previous) / Math.abs(previous)) * 100;
}

function makeMetric(value: number, previousValue: number | null): KpiMetricWithChange {
  return {
    value,
    previousValue,
    changePercent: pctChange(value, previousValue),
  };
}

export interface KpiResult extends KpiSummary {
  comparisonLabel: string;
}

export function computeKpiSummary(
  filteredRecords: SalesRecord[],
  allRecords: SalesRecord[],
  filters: FilterState,
): KpiResult {
  const current = calculateRawTotals(filteredRecords);

  if (filteredRecords.length === 0) {
    return {
      totalRevenue: makeMetric(0, null),
      totalProfit: makeMetric(0, null),
      totalOrders: makeMetric(0, null),
      totalCustomers: makeMetric(0, null),
      averageOrderValue: makeMetric(0, null),
      profitMargin: makeMetric(0, null),
      totalUnits: 0,
      averageDiscount: 0,
      comparisonLabel: 'No comparison data',
    };
  }

  const bounds = getDatasetBounds(filteredRecords);
  const startStr = filters.startDate || bounds.minDate;
  const endStr = filters.endDate || bounds.maxDate;
  const start = parseISO(startStr);
  const end = parseISO(endStr);

  if (!isValid(start) || !isValid(end) || end < start) {
    return {
      totalRevenue: makeMetric(current.revenue, null),
      totalProfit: makeMetric(current.profit, null),
      totalOrders: makeMetric(current.orders, null),
      totalCustomers: makeMetric(current.customers, null),
      averageOrderValue: makeMetric(current.aov, null),
      profitMargin: { value: current.margin, previousValue: null, changePercent: null },
      totalUnits: current.units,
      averageDiscount: current.avgDiscount,
      comparisonLabel: 'vs prior period',
    };
  }

  const spanDays = Math.max(1, differenceInCalendarDays(end, start) + 1);
  const prevEnd = format(subDays(start, 1), 'yyyy-MM-dd');
  const prevStart = format(subDays(start, spanDays), 'yyyy-MM-dd');

  const priorPeriodRecords = filterSalesRecords(allRecords, {
    ...filters,
    startDate: prevStart,
    endDate: prevEnd,
  });

  if (priorPeriodRecords.length > 0) {
    const prev = calculateRawTotals(priorPeriodRecords);
    return {
      totalRevenue: makeMetric(current.revenue, prev.revenue),
      totalProfit: makeMetric(current.profit, prev.profit),
      totalOrders: makeMetric(current.orders, prev.orders),
      totalCustomers: makeMetric(current.customers, prev.customers),
      averageOrderValue: makeMetric(current.aov, prev.aov),
      profitMargin: {
        value: current.margin,
        previousValue: prev.margin,
        changePercent: current.margin - prev.margin,
      },
      totalUnits: current.units,
      averageDiscount: current.avgDiscount,
      comparisonLabel: 'vs previous period',
    };
  }

  // When viewing the full date range without an earlier window, compare 2nd half vs 1st half
  if (spanDays >= 14) {
    const halfDays = Math.floor(spanDays / 2);
    const midpointDate = format(addDays(start, halfDays - 1), 'yyyy-MM-dd');
    const secondHalfStart = format(addDays(start, halfDays), 'yyyy-MM-dd');

    const firstHalf = filteredRecords.filter((r) => r.orderDate <= midpointDate);
    const secondHalf = filteredRecords.filter((r) => r.orderDate >= secondHalfStart);

    if (firstHalf.length > 0 && secondHalf.length > 0) {
      const h1 = calculateRawTotals(firstHalf);
      const h2 = calculateRawTotals(secondHalf);
      return {
        totalRevenue: {
          value: current.revenue,
          previousValue: h1.revenue,
          changePercent: pctChange(h2.revenue, h1.revenue),
        },
        totalProfit: {
          value: current.profit,
          previousValue: h1.profit,
          changePercent: pctChange(h2.profit, h1.profit),
        },
        totalOrders: {
          value: current.orders,
          previousValue: h1.orders,
          changePercent: pctChange(h2.orders, h1.orders),
        },
        totalCustomers: {
          value: current.customers,
          previousValue: h1.customers,
          changePercent: pctChange(h2.customers, h1.customers),
        },
        averageOrderValue: {
          value: current.aov,
          previousValue: h1.aov,
          changePercent: pctChange(h2.aov, h1.aov),
        },
        profitMargin: {
          value: current.margin,
          previousValue: h1.margin,
          changePercent: h2.margin - h1.margin,
        },
        totalUnits: current.units,
        averageDiscount: current.avgDiscount,
        comparisonLabel: '2nd half vs 1st half',
      };
    }
  }

  return {
    totalRevenue: makeMetric(current.revenue, null),
    totalProfit: makeMetric(current.profit, null),
    totalOrders: makeMetric(current.orders, null),
    totalCustomers: makeMetric(current.customers, null),
    averageOrderValue: makeMetric(current.aov, null),
    profitMargin: { value: current.margin, previousValue: null, changePercent: null },
    totalUnits: current.units,
    averageDiscount: current.avgDiscount,
    comparisonLabel: 'No prior baseline',
  };
}

export function computeMonthlyTrends(records: SalesRecord[]): MonthlyTrendPoint[] {
  const buckets = new Map<
    string,
    { revenue: number; profit: number; orders: Set<string> }
  >();

  for (const r of records) {
    const monthKey = r.orderDate.slice(0, 7);
    const existing = buckets.get(monthKey) ?? {
      revenue: 0,
      profit: 0,
      orders: new Set<string>(),
    };
    existing.revenue += r.sales;
    existing.profit += r.profit;
    existing.orders.add(r.orderId);
    buckets.set(monthKey, existing);
  }

  const sortedKeys = Array.from(buckets.keys()).sort();

  return sortedKeys.map((monthKey, idx) => {
    const bucket = buckets.get(monthKey)!;
    const parsed = parseISO(`${monthKey}-01`);
    const label = isValid(parsed) ? format(parsed, 'MMM yyyy') : monthKey;
    const margin = bucket.revenue > 0 ? (bucket.profit / bucket.revenue) * 100 : 0;

    let momGrowth: number | null = null;
    if (idx > 0) {
      const prevBucket = buckets.get(sortedKeys[idx - 1])!;
      if (prevBucket.revenue > 0) {
        momGrowth = ((bucket.revenue - prevBucket.revenue) / prevBucket.revenue) * 100;
      }
    }

    return {
      monthKey,
      label,
      revenue: Number(bucket.revenue.toFixed(2)),
      profit: Number(bucket.profit.toFixed(2)),
      orders: bucket.orders.size,
      margin: Number(margin.toFixed(2)),
      momGrowth: momGrowth !== null ? Number(momGrowth.toFixed(2)) : null,
    };
  });
}

export function computeDailyTrends(records: SalesRecord[]): DailyTrendPoint[] {
  const buckets = new Map<
    string,
    { revenue: number; profit: number; orders: Set<string> }
  >();

  for (const r of records) {
    const existing = buckets.get(r.orderDate) ?? {
      revenue: 0,
      profit: 0,
      orders: new Set<string>(),
    };
    existing.revenue += r.sales;
    existing.profit += r.profit;
    existing.orders.add(r.orderId);
    buckets.set(r.orderDate, existing);
  }

  return Array.from(buckets.keys())
    .sort()
    .map((date) => {
      const bucket = buckets.get(date)!;
      const parsed = parseISO(date);
      return {
        date,
        label: isValid(parsed) ? format(parsed, 'MMM d, yy') : date,
        revenue: Number(bucket.revenue.toFixed(2)),
        profit: Number(bucket.profit.toFixed(2)),
        orders: bucket.orders.size,
      };
    });
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function computeYearOverYear(records: SalesRecord[]): {
  data: YearOverYearPoint[];
  years: string[];
} {
  const yearSet = new Set<string>();
  const map = new Map<string, number>();
  let maxYm = '';

  for (const r of records) {
    const ym = r.orderDate.slice(0, 7);
    if (ym > maxYm) maxYm = ym;
    const year = r.orderDate.slice(0, 4);
    const month = Number(r.orderDate.slice(5, 7));
    yearSet.add(year);
    const key = `${year}-${month}`;
    map.set(key, (map.get(key) ?? 0) + r.sales);
  }

  const years = Array.from(yearSet).sort();
  const data: YearOverYearPoint[] = MONTH_NAMES.map((monthLabel, index) => {
    const monthNum = index + 1;
    const monthStr = String(monthNum).padStart(2, '0');
    const point: YearOverYearPoint = {
      monthIndex: monthNum,
      monthLabel,
    };
    for (const year of years) {
      const ym = `${year}-${monthStr}`;
      if (maxYm && ym > maxYm) continue;
      const val = map.get(`${year}-${monthNum}`) ?? 0;
      point[year] = Number(val.toFixed(2));
    }
    return point;
  });

  return { data, years };
}

export function computeCategoryMetrics(records: SalesRecord[]): CategoryMetric[] {
  const totalRevenue = records.reduce((sum, r) => sum + r.sales, 0);
  const buckets = new Map<
    string,
    {
      revenue: number;
      profit: number;
      orders: Set<string>;
      units: number;
      discountSum: number;
      count: number;
    }
  >();

  for (const r of records) {
    const b = buckets.get(r.category) ?? {
      revenue: 0,
      profit: 0,
      orders: new Set<string>(),
      units: 0,
      discountSum: 0,
      count: 0,
    };
    b.revenue += r.sales;
    b.profit += r.profit;
    b.orders.add(r.orderId);
    b.units += r.quantity;
    b.discountSum += r.discount;
    b.count += 1;
    buckets.set(r.category, b);
  }

  return Array.from(buckets.entries())
    .map(([category, b]) => ({
      category,
      revenue: Number(b.revenue.toFixed(2)),
      profit: Number(b.profit.toFixed(2)),
      orders: b.orders.size,
      units: b.units,
      margin: b.revenue > 0 ? Number(((b.profit / b.revenue) * 100).toFixed(2)) : 0,
      revenueShare: totalRevenue > 0 ? Number(((b.revenue / totalRevenue) * 100).toFixed(1)) : 0,
      avgDiscount: b.count > 0 ? Number(((b.discountSum / b.count) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);
}

export function computeSubcategoryMetrics(records: SalesRecord[]): SubcategoryMetric[] {
  const buckets = new Map<
    string,
    { category: string; revenue: number; profit: number; units: number }
  >();

  for (const r of records) {
    const key = `${r.category}::${r.subcategory}`;
    const b = buckets.get(key) ?? {
      category: r.category,
      revenue: 0,
      profit: 0,
      units: 0,
    };
    b.revenue += r.sales;
    b.profit += r.profit;
    b.units += r.quantity;
    buckets.set(key, b);
  }

  return Array.from(buckets.entries())
    .map(([key, b]) => ({
      subcategory: key.split('::')[1],
      category: b.category,
      revenue: Number(b.revenue.toFixed(2)),
      profit: Number(b.profit.toFixed(2)),
      units: b.units,
      margin: b.revenue > 0 ? Number(((b.profit / b.revenue) * 100).toFixed(2)) : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);
}

export function computeProductMetrics(records: SalesRecord[]): ProductMetric[] {
  const buckets = new Map<
    string,
    {
      productId: string;
      productName: string;
      category: string;
      subcategory: string;
      revenue: number;
      profit: number;
      units: number;
      orders: Set<string>;
      discountSum: number;
      count: number;
    }
  >();

  for (const r of records) {
    const b = buckets.get(r.productId) ?? {
      productId: r.productId,
      productName: r.productName,
      category: r.category,
      subcategory: r.subcategory,
      revenue: 0,
      profit: 0,
      units: 0,
      orders: new Set<string>(),
      discountSum: 0,
      count: 0,
    };
    b.revenue += r.sales;
    b.profit += r.profit;
    b.units += r.quantity;
    b.orders.add(r.orderId);
    b.discountSum += r.discount;
    b.count += 1;
    buckets.set(r.productId, b);
  }

  return Array.from(buckets.values())
    .map((b) => ({
      productId: b.productId,
      productName: b.productName,
      category: b.category,
      subcategory: b.subcategory,
      revenue: Number(b.revenue.toFixed(2)),
      profit: Number(b.profit.toFixed(2)),
      units: b.units,
      orders: b.orders.size,
      margin: b.revenue > 0 ? Number(((b.profit / b.revenue) * 100).toFixed(2)) : 0,
      avgDiscount: b.count > 0 ? Number(((b.discountSum / b.count) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);
}

export function computeRegionMetrics(records: SalesRecord[]): RegionMetric[] {
  const totalRevenue = records.reduce((sum, r) => sum + r.sales, 0);
  const buckets = new Map<
    string,
    {
      revenue: number;
      profit: number;
      orders: Set<string>;
      units: number;
      customers: Set<string>;
    }
  >();

  for (const r of records) {
    const b = buckets.get(r.region) ?? {
      revenue: 0,
      profit: 0,
      orders: new Set<string>(),
      units: 0,
      customers: new Set<string>(),
    };
    b.revenue += r.sales;
    b.profit += r.profit;
    b.orders.add(r.orderId);
    b.units += r.quantity;
    b.customers.add(r.customerId);
    buckets.set(r.region, b);
  }

  return Array.from(buckets.entries())
    .map(([region, b]) => ({
      region,
      revenue: Number(b.revenue.toFixed(2)),
      profit: Number(b.profit.toFixed(2)),
      orders: b.orders.size,
      units: b.units,
      customers: b.customers.size,
      margin: b.revenue > 0 ? Number(((b.profit / b.revenue) * 100).toFixed(2)) : 0,
      revenueShare: totalRevenue > 0 ? Number(((b.revenue / totalRevenue) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);
}

export function computeLocationMetrics(records: SalesRecord[]): LocationMetric[] {
  const buckets = new Map<
    string,
    { state: string; city: string; region: string; revenue: number; profit: number; orders: Set<string> }
  >();

  for (const r of records) {
    const key = `${r.state}::${r.city}`;
    const b = buckets.get(key) ?? {
      state: r.state,
      city: r.city,
      region: r.region,
      revenue: 0,
      profit: 0,
      orders: new Set<string>(),
    };
    b.revenue += r.sales;
    b.profit += r.profit;
    b.orders.add(r.orderId);
    buckets.set(key, b);
  }

  return Array.from(buckets.values())
    .map((b) => ({
      state: b.state,
      city: b.city,
      region: b.region,
      revenue: Number(b.revenue.toFixed(2)),
      profit: Number(b.profit.toFixed(2)),
      orders: b.orders.size,
      margin: b.revenue > 0 ? Number(((b.profit / b.revenue) * 100).toFixed(2)) : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);
}

export function computeCustomerMetrics(records: SalesRecord[]): {
  customers: CustomerMetric[];
  segments: CustomerSegmentMetric[];
  repeatBuckets: RepeatCustomerBucket[];
  repeatRate: number;
} {
  const totalRevenue = records.reduce((sum, r) => sum + r.sales, 0);
  const custMap = new Map<
    string,
    {
      customerId: string;
      customerName: string;
      segment: string;
      region: string;
      revenue: number;
      profit: number;
      orders: Set<string>;
      units: number;
      lastOrderDate: string;
    }
  >();

  const segMap = new Map<
    string,
    {
      customers: Set<string>;
      orders: Set<string>;
      revenue: number;
      profit: number;
    }
  >();

  for (const r of records) {
    const c = custMap.get(r.customerId) ?? {
      customerId: r.customerId,
      customerName: r.customerName,
      segment: r.segment,
      region: r.region,
      revenue: 0,
      profit: 0,
      orders: new Set<string>(),
      units: 0,
      lastOrderDate: r.orderDate,
    };
    c.revenue += r.sales;
    c.profit += r.profit;
    c.orders.add(r.orderId);
    c.units += r.quantity;
    if (r.orderDate > c.lastOrderDate) c.lastOrderDate = r.orderDate;
    custMap.set(r.customerId, c);

    const s = segMap.get(r.segment) ?? {
      customers: new Set<string>(),
      orders: new Set<string>(),
      revenue: 0,
      profit: 0,
    };
    s.customers.add(r.customerId);
    s.orders.add(r.orderId);
    s.revenue += r.sales;
    s.profit += r.profit;
    segMap.set(r.segment, s);
  }

  const customers: CustomerMetric[] = Array.from(custMap.values())
    .map((c) => ({
      customerId: c.customerId,
      customerName: c.customerName,
      segment: c.segment,
      region: c.region,
      revenue: Number(c.revenue.toFixed(2)),
      profit: Number(c.profit.toFixed(2)),
      orders: c.orders.size,
      units: c.units,
      margin: c.revenue > 0 ? Number(((c.profit / c.revenue) * 100).toFixed(2)) : 0,
      revenueShare: totalRevenue > 0 ? Number(((c.revenue / totalRevenue) * 100).toFixed(2)) : 0,
      lastOrderDate: c.lastOrderDate,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  const segments: CustomerSegmentMetric[] = Array.from(segMap.entries())
    .map(([segment, s]) => ({
      segment,
      customers: s.customers.size,
      orders: s.orders.size,
      revenue: Number(s.revenue.toFixed(2)),
      profit: Number(s.profit.toFixed(2)),
      margin: s.revenue > 0 ? Number(((s.profit / s.revenue) * 100).toFixed(2)) : 0,
      revenueShare: totalRevenue > 0 ? Number(((s.revenue / totalRevenue) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  const tierDef = [
    { tier: '1 Order', min: 1, max: 1 },
    { tier: '2–4 Orders', min: 2, max: 4 },
    { tier: '5–8 Orders', min: 5, max: 8 },
    { tier: '9+ Orders', min: 9, max: Infinity },
  ];

  const repeatBuckets: RepeatCustomerBucket[] = tierDef.map((def) => {
    const matched = customers.filter((c) => c.orders >= def.min && c.orders <= def.max);
    const bucketRevenue = matched.reduce((sum, c) => sum + c.revenue, 0);
    return {
      tier: def.tier,
      customers: matched.length,
      share: customers.length > 0 ? Number(((matched.length / customers.length) * 100).toFixed(1)) : 0,
      revenue: Number(bucketRevenue.toFixed(2)),
    };
  });

  const repeatCount = customers.filter((c) => c.orders >= 2).length;
  const repeatRate = customers.length > 0 ? Number(((repeatCount / customers.length) * 100).toFixed(1)) : 0;

  return {
    customers,
    segments,
    repeatBuckets,
    repeatRate,
  };
}
