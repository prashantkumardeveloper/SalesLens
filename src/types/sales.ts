export type SalesCategory = 'Technology' | 'Furniture' | 'Office Supplies' | string;
export type SalesRegion = 'West' | 'East' | 'Central' | 'South' | string;
export type SalesSegment = 'Consumer' | 'Corporate' | 'Home Office' | string;

export interface SalesRecord {
  orderId: string;
  orderDate: string; // YYYY-MM-DD
  customerId: string;
  customerName: string;
  productId: string;
  productName: string;
  category: SalesCategory;
  subcategory: string;
  region: SalesRegion;
  state: string;
  city: string;
  quantity: number;
  sales: number;
  discount: number; // decimal 0..1 (e.g. 0.15 = 15%)
  profit: number;
  segment: SalesSegment;
}

export interface FilterState {
  startDate: string;
  endDate: string;
  region: string;
  category: string;
  product: string;
  segment: string;
}

export interface KpiMetricWithChange {
  value: number;
  previousValue: number | null;
  changePercent: number | null;
}

export interface KpiSummary {
  totalRevenue: KpiMetricWithChange;
  totalProfit: KpiMetricWithChange;
  totalOrders: KpiMetricWithChange;
  totalCustomers: KpiMetricWithChange;
  averageOrderValue: KpiMetricWithChange;
  profitMargin: KpiMetricWithChange;
  totalUnits: number;
  averageDiscount: number;
}

export interface MonthlyTrendPoint {
  monthKey: string; // YYYY-MM
  label: string; // e.g., Jan 2025
  revenue: number;
  profit: number;
  orders: number;
  margin: number;
  momGrowth: number | null;
}

export interface DailyTrendPoint {
  date: string;
  label: string;
  revenue: number;
  profit: number;
  orders: number;
}

export interface YearOverYearPoint {
  monthIndex: number;
  monthLabel: string;
  [yearKey: string]: number | string;
}

export interface CategoryMetric {
  category: string;
  revenue: number;
  profit: number;
  orders: number;
  units: number;
  margin: number;
  revenueShare: number;
  avgDiscount: number;
}

export interface SubcategoryMetric {
  subcategory: string;
  category: string;
  revenue: number;
  profit: number;
  units: number;
  margin: number;
}

export interface ProductMetric {
  productId: string;
  productName: string;
  category: string;
  subcategory: string;
  revenue: number;
  profit: number;
  units: number;
  orders: number;
  margin: number;
  avgDiscount: number;
}

export interface RegionMetric {
  region: string;
  revenue: number;
  profit: number;
  orders: number;
  units: number;
  customers: number;
  margin: number;
  revenueShare: number;
}

export interface LocationMetric {
  state: string;
  city: string;
  region: string;
  revenue: number;
  profit: number;
  orders: number;
  margin: number;
}

export interface CustomerMetric {
  customerId: string;
  customerName: string;
  segment: string;
  region: string;
  revenue: number;
  profit: number;
  orders: number;
  units: number;
  margin: number;
  revenueShare: number;
  lastOrderDate: string;
}

export interface CustomerSegmentMetric {
  segment: string;
  customers: number;
  orders: number;
  revenue: number;
  profit: number;
  margin: number;
  revenueShare: number;
}

export interface RepeatCustomerBucket {
  tier: string;
  customers: number;
  share: number;
  revenue: number;
}

export type InsightSeverity = 'positive' | 'warning' | 'critical' | 'info';

export interface InsightObservation {
  id: string;
  title: string;
  metricBadge: string;
  description: string;
  severity: InsightSeverity;
  domain: 'revenue' | 'category' | 'region' | 'product' | 'customer' | 'pricing';
}

export type RecommendationPriority = 'High' | 'Medium' | 'Strategic';

export interface BusinessRecommendation {
  id: string;
  title: string;
  priority: RecommendationPriority;
  targetArea: string;
  rationale: string;
  action: string;
}

export interface InsightsReport {
  observations: InsightObservation[];
  recommendations: BusinessRecommendation[];
}

export interface DataDictionaryField {
  field: string;
  csvHeader: string;
  type: 'String' | 'Date (YYYY-MM-DD)' | 'Integer' | 'Currency (USD)' | 'Percentage (0–1)';
  required: boolean;
  example: string;
  description: string;
}

export interface CsvValidationResult {
  valid: boolean;
  records: SalesRecord[];
  errors: string[];
  warnings: string[];
  rowCount: number;
}
