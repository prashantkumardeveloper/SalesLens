import { describe, expect, it } from 'vitest';
import { SAMPLE_SALES_DATA } from '../../data/sampleSalesData';
import { createDefaultFilters, filterSalesRecords } from '../analyticsEngine';
import { generateBusinessInsights } from '../insightsEngine';

describe('insightsEngine', () => {
  it('generates dynamic observations and recommendations for the full dataset', () => {
    const filters = createDefaultFilters(SAMPLE_SALES_DATA);
    const report = generateBusinessInsights(SAMPLE_SALES_DATA, SAMPLE_SALES_DATA, filters);

    expect(report.observations.length).toBeGreaterThanOrEqual(4);
    expect(report.recommendations.length).toBeGreaterThanOrEqual(3);
    expect(report.observations.some((o) => o.domain === 'category')).toBe(true);
    expect(report.observations.some((o) => o.domain === 'region')).toBe(true);
    expect(report.observations.some((o) => o.domain === 'product')).toBe(true);
  });

  it('updates insights dynamically when filtered to Furniture', () => {
    const filters = {
      ...createDefaultFilters(SAMPLE_SALES_DATA),
      category: 'Furniture',
    };
    const filtered = filterSalesRecords(SAMPLE_SALES_DATA, filters);
    const report = generateBusinessInsights(filtered, SAMPLE_SALES_DATA, filters);

    expect(report.observations.some((o) => o.title.includes('Furniture'))).toBe(true);
  });

  it('returns empty insights when filtered dataset is empty', () => {
    const filters = createDefaultFilters(SAMPLE_SALES_DATA);
    const report = generateBusinessInsights([], SAMPLE_SALES_DATA, filters);

    expect(report.observations).toHaveLength(0);
    expect(report.recommendations).toHaveLength(0);
  });
});
