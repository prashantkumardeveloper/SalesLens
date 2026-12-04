import { describe, expect, it } from 'vitest';
import { SAMPLE_SALES_DATA } from '../../data/sampleSalesData';
import { parseAndValidateSalesCsv, serializeRecordsToCsv } from '../csvProcessor';

describe('csvProcessor', () => {
  it('round-trips valid sales records through CSV serialization and parsing', () => {
    const subset = SAMPLE_SALES_DATA.slice(0, 15);
    const csv = serializeRecordsToCsv(subset);
    const result = parseAndValidateSalesCsv(csv);

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
    expect(result.records).toHaveLength(15);
    expect(result.records[0].orderId).toBe(subset[0].orderId);
    expect(result.records[0].sales).toBeCloseTo(subset[0].sales, 2);
  });

  it('rejects empty CSV input safely', () => {
    const result = parseAndValidateSalesCsv('   \n  ');
    expect(result.valid).toBe(false);
    expect(result.errors[0]).toMatch(/empty/i);
  });

  it('reports missing required columns clearly', () => {
    const badCsv = 'Order ID,Order Date,Sales\nORD-1,2026-01-01,100';
    const result = parseAndValidateSalesCsv(badCsv);

    expect(result.valid).toBe(false);
    expect(result.errors[0]).toMatch(/Missing required column/i);
    expect(result.errors[0]).toContain('Profit');
  });

  it('catches invalid numeric and date fields without crashing', () => {
    const malformedCsv = [
      'Order ID,Order Date,Customer ID,Customer Name,Product ID,Product Name,Category,Subcategory,Region,State,City,Quantity,Sales,Discount,Profit,Segment',
      'ORD-1,not-a-date,C1,Alice,P1,Laptop,Technology,Laptops,West,CA,LA,abc,-50,0.1,badprofit,Corporate',
    ].join('\n');

    const result = parseAndValidateSalesCsv(malformedCsv);

    expect(result.valid).toBe(false);
    expect(result.records).toHaveLength(0);
    expect(result.errors[0]).toMatch(/Row 2/i);
    expect(result.errors[0]).toMatch(/Order Date/i);
    expect(result.errors[0]).toMatch(/Quantity/i);
  });

  it('normalizes percentage discounts greater than 1 with a warning', () => {
    const csv = [
      'Order ID,Order Date,Customer ID,Customer Name,Product ID,Product Name,Category,Subcategory,Region,State,City,Quantity,Sales,Discount,Profit,Segment',
      'ORD-9,2026-05-10,C9,Bob,P9,Monitor,Technology,Displays,East,NY,New York City,2,1000,15,200,Consumer',
    ].join('\n');

    const result = parseAndValidateSalesCsv(csv);

    expect(result.valid).toBe(true);
    expect(result.records[0].discount).toBeCloseTo(0.15, 4);
    expect(result.warnings.length).toBeGreaterThan(0);
  });
});
