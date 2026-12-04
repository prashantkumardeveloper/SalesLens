import type {
  BusinessRecommendation,
  FilterState,
  InsightObservation,
  InsightsReport,
  SalesRecord,
} from '../types/sales';
import {
  computeCategoryMetrics,
  computeCustomerMetrics,
  computeKpiSummary,
  computeMonthlyTrends,
  computeProductMetrics,
  computeRegionMetrics,
} from './analyticsEngine';
import { formatCompactCurrency, formatCurrency, formatPercent, formatSignedPercent } from './formatters';

/**
 * Generates dynamic, quantitative observations and actionable management recommendations
 * strictly derived from the active filtered sales records.
 */
export function generateBusinessInsights(
  filteredRecords: SalesRecord[],
  allRecords: SalesRecord[],
  filters: FilterState,
): InsightsReport {
  if (filteredRecords.length === 0) {
    return {
      observations: [],
      recommendations: [],
    };
  }

  const observations: InsightObservation[] = [];
  const recommendations: BusinessRecommendation[] = [];

  const kpis = computeKpiSummary(filteredRecords, allRecords, filters);
  const categories = computeCategoryMetrics(filteredRecords);
  const regions = computeRegionMetrics(filteredRecords);
  const products = computeProductMetrics(filteredRecords);
  const monthly = computeMonthlyTrends(filteredRecords);
  const { customers, repeatRate } = computeCustomerMetrics(filteredRecords);

  // 1. Revenue & Profit Trend Observation
  if (kpis.totalRevenue.changePercent !== null) {
    const revDelta = kpis.totalRevenue.changePercent;
    const profitDelta = kpis.totalProfit.changePercent;
    const direction = revDelta >= 0 ? 'increased' : 'decreased';
    const severity = revDelta >= 5 ? 'positive' : revDelta < 0 ? 'warning' : 'info';

    observations.push({
      id: 'obs-revenue-trend',
      title: `Revenue ${direction} by ${Math.abs(revDelta).toFixed(1)}% (${kpis.comparisonLabel})`,
      metricBadge: formatSignedPercent(revDelta),
      description: `Filtered revenue reached ${formatCompactCurrency(kpis.totalRevenue.value)} across ${kpis.totalOrders.value.toLocaleString()} orders.${
        profitDelta !== null
          ? ` Net profit moved ${formatSignedPercent(profitDelta)} over the same comparison window, yielding a ${formatPercent(kpis.profitMargin.value)} overall margin.`
          : ''
      }`,
      severity,
      domain: 'revenue',
    });

    if (revDelta < 0) {
      recommendations.push({
        id: 'rec-revenue-recovery',
        title: 'Launch Targeted Revenue Recovery Campaign',
        priority: 'High',
        targetArea: 'Revenue Growth',
        rationale: `Revenue declined by ${Math.abs(revDelta).toFixed(1)}% (${kpis.comparisonLabel}).`,
        action:
          'Audit order volume drop-offs by month and bundle top-selling SKUs with high-margin accessories to lift Average Order Value above ' +
          formatCurrency(kpis.averageOrderValue.value * 1.1) +
          '.',
      });
    }
  } else if (monthly.length >= 2) {
    const latest = monthly[monthly.length - 1];
    const peak = [...monthly].sort((a, b) => b.revenue - a.revenue)[0];
    observations.push({
      id: 'obs-monthly-peak',
      title: `Peak monthly revenue recorded in ${peak.label}`,
      metricBadge: formatCompactCurrency(peak.revenue),
      description: `${peak.label} generated ${formatCurrency(peak.revenue)} (${peak.orders} orders, ${formatPercent(peak.margin)} margin), while the most recent month (${latest.label}) recorded ${formatCurrency(latest.revenue)}.`,
      severity: 'info',
      domain: 'revenue',
    });
  }

  // 2. Category Concentration & Margin Compression
  if (categories.length > 0) {
    const topCategory = categories[0];
    observations.push({
      id: 'obs-top-category',
      title: `${topCategory.category} contributes ${topCategory.revenueShare.toFixed(1)}% of total revenue`,
      metricBadge: `${topCategory.revenueShare.toFixed(1)}% share`,
      description: `${topCategory.category} generated ${formatCurrency(topCategory.revenue)} in revenue and ${formatCurrency(topCategory.profit)} in profit (${formatPercent(topCategory.margin)} profit margin across ${topCategory.units.toLocaleString()} units).`,
      severity: topCategory.margin >= 15 ? 'positive' : 'info',
      domain: 'category',
    });

    const highestMarginCategory = [...categories].sort((a, b) => b.margin - a.margin)[0];
    const lowMarginHighSales = categories.find(
      (c) => c.revenueShare >= 18 && c.margin < 10,
    );

    if (lowMarginHighSales) {
      observations.push({
        id: 'obs-category-margin-squeeze',
        title: `${lowMarginHighSales.category} has high sales (${lowMarginHighSales.revenueShare.toFixed(1)}%) but low ${lowMarginHighSales.margin.toFixed(1)}% margin`,
        metricBadge: `${lowMarginHighSales.margin.toFixed(1)}% margin`,
        description: `Despite generating ${formatCurrency(lowMarginHighSales.revenue)} in sales, ${lowMarginHighSales.category} averages a ${lowMarginHighSales.avgDiscount.toFixed(1)}% discount, compressing net profit to ${formatCurrency(lowMarginHighSales.profit)}.`,
        severity: 'warning',
        domain: 'pricing',
      });

      recommendations.push({
        id: 'rec-discount-cap',
        title: `Review Pricing & Discount Caps in ${lowMarginHighSales.category}`,
        priority: 'High',
        targetArea: `${lowMarginHighSales.category} Margin`,
        rationale: `${lowMarginHighSales.category} carries an average discount of ${lowMarginHighSales.avgDiscount.toFixed(1)}%, dragging category margin down to ${lowMarginHighSales.margin.toFixed(1)}%.`,
        action: `Introduce a 15% maximum promotional discount threshold in ${lowMarginHighSales.category} and require manager approval for deeper markdowns to restore 12%+ category profitability.`,
      });
    }

    recommendations.push({
      id: 'rec-invest-top-category',
      title: `Expand Inventory & Marketing in ${highestMarginCategory.category}`,
      priority: 'Medium',
      targetArea: `${highestMarginCategory.category} Growth`,
      rationale: `${highestMarginCategory.category} achieves the strongest unit economics at ${highestMarginCategory.margin.toFixed(1)}% profit margin (${formatCurrency(highestMarginCategory.profit)} profit).`,
      action: `Reallocate 15–20% of paid acquisition budget toward ${highestMarginCategory.category} and cross-sell its top SKUs during checkout.`,
    });
  }

  // 3. Regional Performance Spread
  if (regions.length >= 2) {
    const bestRegion = regions[0];
    const lowestRegion = regions[regions.length - 1];
    const lowestMarginRegion = [...regions].sort((a, b) => a.margin - b.margin)[0];

    observations.push({
      id: 'obs-regional-leader',
      title: `${bestRegion.region} leads regional revenue at ${bestRegion.revenueShare.toFixed(1)}% share`,
      metricBadge: formatCompactCurrency(bestRegion.revenue),
      description: `The ${bestRegion.region} region produced ${formatCurrency(bestRegion.revenue)} across ${bestRegion.orders} orders (${formatPercent(bestRegion.margin)} margin), outperforming ${lowestRegion.region} (${formatCurrency(lowestRegion.revenue)}, ${lowestRegion.revenueShare.toFixed(1)}% share).`,
      severity: 'positive',
      domain: 'region',
    });

    if (lowestRegion.region !== bestRegion.region) {
      recommendations.push({
        id: 'rec-regional-strategy',
        title: `Strengthen Regional Sales Strategy in ${lowestRegion.region}`,
        priority: lowestMarginRegion.margin < 10 ? 'High' : 'Medium',
        targetArea: `${lowestRegion.region} Territory`,
        rationale: `${lowestRegion.region} accounts for only ${lowestRegion.revenueShare.toFixed(1)}% of revenue (${formatCurrency(lowestRegion.revenue)}) while ${lowestMarginRegion.region} posts the lowest regional margin (${lowestMarginRegion.margin.toFixed(1)}%).`,
        action: `Deploy localized B2B outreach in ${lowestRegion.region}'s top metro hubs and replicate ${bestRegion.region}'s corporate account playbook.`,
      });
    }
  }

  // 4. Unprofitable / Declining Products
  const lossMakingProducts = products.filter((p) => p.profit < 0).sort((a, b) => a.profit - b.profit);
  if (lossMakingProducts.length > 0) {
    const worst = lossMakingProducts[0];
    const totalLoss = lossMakingProducts.reduce((sum, p) => sum + p.profit, 0);
    observations.push({
      id: 'obs-negative-profit-products',
      title: `${lossMakingProducts.length} product(s) generated negative net profit`,
      metricBadge: formatCurrency(totalLoss),
      description: `${worst.productName} (${worst.category}) lost ${formatCurrency(Math.abs(worst.profit))} on ${formatCurrency(worst.revenue)} of sales due to an average ${worst.avgDiscount.toFixed(1)}% discount.`,
      severity: 'critical',
      domain: 'product',
    });

    recommendations.push({
      id: 'rec-unprofitable-skus',
      title: `Audit & Reprice ${lossMakingProducts.length} Loss-Making SKU(s)`,
      priority: 'High',
      targetArea: 'Product Portfolio',
      rationale: `${worst.productName} and ${Math.max(0, lossMakingProducts.length - 1)} other SKU(s) eroded ${formatCurrency(Math.abs(totalLoss))} in net profit.`,
      action: `Eliminate blanket discounting on ${worst.productName}, renegotiate supplier unit costs, or bundle low-margin SKUs with high-margin service/accessory tiers.`,
    });
  } else if (products.length >= 2) {
    const lowestMarginProd = [...products].sort((a, b) => a.margin - b.margin)[0];
    observations.push({
      id: 'obs-lowest-margin-product',
      title: `${lowestMarginProd.productName} has the tightest margin (${lowestMarginProd.margin.toFixed(1)}%)`,
      metricBadge: `${lowestMarginProd.margin.toFixed(1)}% margin`,
      description: `While profitable overall (${formatCurrency(lowestMarginProd.profit)}), ${lowestMarginProd.productName} carries an average discount of ${lowestMarginProd.avgDiscount.toFixed(1)}%.`,
      severity: 'info',
      domain: 'product',
    });
  }

  // 5. High-Discount Impact Analysis
  const heavilyDiscounted = filteredRecords.filter((r) => r.discount >= 0.25);
  const standardDiscounted = filteredRecords.filter((r) => r.discount < 0.25);
  if (heavilyDiscounted.length >= 5 && standardDiscounted.length >= 5) {
    const heavySales = heavilyDiscounted.reduce((s, r) => s + r.sales, 0);
    const heavyProfit = heavilyDiscounted.reduce((s, r) => s + r.profit, 0);
    const heavyMargin = heavySales > 0 ? (heavyProfit / heavySales) * 100 : 0;

    const stdSales = standardDiscounted.reduce((s, r) => s + r.sales, 0);
    const stdProfit = standardDiscounted.reduce((s, r) => s + r.profit, 0);
    const stdMargin = stdSales > 0 ? (stdProfit / stdSales) * 100 : 0;

    if (stdMargin - heavyMargin >= 5) {
      observations.push({
        id: 'obs-discount-erosion',
        title: `Orders with ≥25% discount yield ${heavyMargin.toFixed(1)}% margin vs ${stdMargin.toFixed(1)}% otherwise`,
        metricBadge: `${(heavyMargin - stdMargin).toFixed(1)} pp gap`,
        description: `${heavilyDiscounted.length} heavily discounted line items (${formatCurrency(heavySales)} revenue) averaged ${heavyMargin.toFixed(1)}% margin compared to ${stdMargin.toFixed(1)}% on standard-priced orders.`,
        severity: heavyMargin < 5 ? 'critical' : 'warning',
        domain: 'pricing',
      });
    }
  }

  // 6. Customer Concentration & Retention
  if (customers.length >= 5) {
    const top5 = customers.slice(0, Math.min(5, customers.length));
    const top5Share = top5.reduce((sum, c) => sum + c.revenueShare, 0);
    const topCustomer = customers[0];

    observations.push({
      id: 'obs-customer-retention',
      title: `Top 5 accounts drive ${top5Share.toFixed(1)}% of revenue; ${repeatRate.toFixed(1)}% repeat buyer rate`,
      metricBadge: `${repeatRate.toFixed(1)}% repeat`,
      description: `${topCustomer.customerName} (${topCustomer.segment}) is the top account at ${formatCurrency(topCustomer.revenue)} across ${topCustomer.orders} orders. Out of ${customers.length} unique customers, ${repeatRate.toFixed(1)}% placed 2 or more orders.`,
      severity: repeatRate >= 55 ? 'positive' : 'info',
      domain: 'customer',
    });

    recommendations.push({
      id: 'rec-customer-retention',
      title: 'Focus Key Account Retention & Loyalty Tiering',
      priority: 'Strategic',
      targetArea: 'Customer Retention',
      rationale: `Top 5 customers contribute ${top5Share.toFixed(1)}% of total revenue (${formatCurrency(top5.reduce((s, c) => s + c.revenue, 0))}), creating high-value retention leverage.`,
      action:
        'Assign dedicated quarterly business reviews for top VIP accounts and launch automated re-order incentives for one-time buyers within 45 days of initial purchase.',
    });
  }

  return {
    observations,
    recommendations,
  };
}
