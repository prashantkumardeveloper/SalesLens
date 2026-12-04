import Papa from 'papaparse';
import { format, isValid, parse, parseISO } from 'date-fns';
import type { CsvValidationResult, SalesRecord } from '../types/sales';

export const REQUIRED_CSV_COLUMNS = [
  'Order ID',
  'Order Date',
  'Customer ID',
  'Customer Name',
  'Product ID',
  'Product Name',
  'Category',
  'Subcategory',
  'Region',
  'State',
  'City',
  'Quantity',
  'Sales',
  'Discount',
  'Profit',
  'Segment',
] as const;

const HEADER_ALIASES: Record<string, (typeof REQUIRED_CSV_COLUMNS)[number]> = {
  'order id': 'Order ID',
  orderid: 'Order ID',
  'order_id': 'Order ID',
  'order date': 'Order Date',
  orderdate: 'Order Date',
  'order_date': 'Order Date',
  'customer id': 'Customer ID',
  customerid: 'Customer ID',
  'customer_id': 'Customer ID',
  'customer name': 'Customer Name',
  customername: 'Customer Name',
  'customer_name': 'Customer Name',
  'product id': 'Product ID',
  productid: 'Product ID',
  'product_id': 'Product ID',
  'product name': 'Product Name',
  productname: 'Product Name',
  'product_name': 'Product Name',
  category: 'Category',
  subcategory: 'Subcategory',
  'sub-category': 'Subcategory',
  'sub_category': 'Subcategory',
  region: 'Region',
  state: 'State',
  city: 'City',
  quantity: 'Quantity',
  sales: 'Sales',
  revenue: 'Sales',
  discount: 'Discount',
  profit: 'Profit',
  segment: 'Segment',
};

function normalizeHeader(header: string): string {
  return header.trim().toLowerCase().replace(/\s+/g, ' ');
}

function parseFlexibleDate(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Prefer strict ISO YYYY-MM-DD first
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const parsed = parseISO(trimmed);
    return isValid(parsed) ? format(parsed, 'yyyy-MM-dd') : null;
  }

  const candidateFormats = ['MM/dd/yyyy', 'M/d/yyyy', 'dd-MM-yyyy', 'yyyy/MM/dd', 'MMM d, yyyy'];
  for (const fmt of candidateFormats) {
    const parsed = parse(trimmed, fmt, new Date());
    if (isValid(parsed)) {
      return format(parsed, 'yyyy-MM-dd');
    }
  }

  const fallback = new Date(trimmed);
  if (isValid(fallback) && !Number.isNaN(fallback.getTime())) {
    return format(fallback, 'yyyy-MM-dd');
  }
  return null;
}

function parseNumericField(raw: unknown): number | null {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? raw : null;
  }
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().replace(/[$,%\s,]/g, '');
  if (!cleaned) return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

export function parseAndValidateSalesCsv(csvText: string): CsvValidationResult {
  if (!csvText || !csvText.trim()) {
    return {
      valid: false,
      records: [],
      errors: ['The uploaded CSV file is empty.'],
      warnings: [],
      rowCount: 0,
    };
  }

  const parsed = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (header) => {
      const normalized = normalizeHeader(header);
      return HEADER_ALIASES[normalized] ?? header.trim();
    },
  });

  const errors: string[] = [];
  const warnings: string[] = [];

  if (parsed.errors.length > 0) {
    const criticalErrors = parsed.errors
      .slice(0, 5)
      .map((err) => `CSV syntax error at row ${(err.row ?? 0) + 1}: ${err.message}`);
    errors.push(...criticalErrors);
  }

  const fields = parsed.meta.fields ?? [];
  const missingColumns = REQUIRED_CSV_COLUMNS.filter((col) => !fields.includes(col));

  if (missingColumns.length > 0) {
    errors.push(`Missing required column(s): ${missingColumns.join(', ')}.`);
    return {
      valid: false,
      records: [],
      errors,
      warnings,
      rowCount: parsed.data.length,
    };
  }

  const records: SalesRecord[] = [];
  const maxErrorsToReport = 12;

  parsed.data.forEach((row, index) => {
    const rowNum = index + 2; // 1-indexed + header row

    const orderId = (row['Order ID'] ?? '').trim();
    const orderDate = parseFlexibleDate(row['Order Date'] ?? '');
    const customerId = (row['Customer ID'] ?? '').trim();
    const customerName = (row['Customer Name'] ?? '').trim();
    const productId = (row['Product ID'] ?? '').trim();
    const productName = (row['Product Name'] ?? '').trim();
    const category = (row['Category'] ?? '').trim();
    const subcategory = (row['Subcategory'] ?? '').trim();
    const region = (row['Region'] ?? '').trim();
    const state = (row['State'] ?? '').trim();
    const city = (row['City'] ?? '').trim();
    const segment = (row['Segment'] ?? '').trim();

    const quantity = parseNumericField(row['Quantity']);
    const sales = parseNumericField(row['Sales']);
    let discount = parseNumericField(row['Discount']);
    const profit = parseNumericField(row['Profit']);

    const rowErrors: string[] = [];

    if (!orderId) rowErrors.push('Order ID is required');
    if (!orderDate) rowErrors.push(`Invalid Order Date "${row['Order Date'] ?? ''}"`);
    if (!customerId || !customerName) rowErrors.push('Customer ID and Customer Name are required');
    if (!productId || !productName) rowErrors.push('Product ID and Product Name are required');
    if (!category || !subcategory) rowErrors.push('Category and Subcategory are required');
    if (!region || !state || !city) rowErrors.push('Region, State, and City are required');
    if (!segment) rowErrors.push('Segment is required');

    if (quantity === null || quantity <= 0 || !Number.isInteger(quantity)) {
      rowErrors.push(`Quantity must be a positive integer (got "${row['Quantity'] ?? ''}")`);
    }
    if (sales === null || sales < 0) {
      rowErrors.push(`Sales must be a valid non-negative number (got "${row['Sales'] ?? ''}")`);
    }
    if (discount === null || discount < 0) {
      rowErrors.push(`Discount must be a valid number between 0 and 1 (got "${row['Discount'] ?? ''}")`);
    } else if (discount > 1 && discount <= 100) {
      discount = Number((discount / 100).toFixed(4));
      if (warnings.length < 3) {
        warnings.push(`Row ${rowNum}: Discount > 1 interpreted as percentage (${(discount * 100).toFixed(1)}%).`);
      }
    } else if (discount > 100) {
      rowErrors.push(`Discount cannot exceed 100% (got "${row['Discount'] ?? ''}")`);
    }

    if (profit === null) {
      rowErrors.push(`Profit must be a valid number (got "${row['Profit'] ?? ''}")`);
    }

    if (rowErrors.length > 0) {
      if (errors.length < maxErrorsToReport) {
        errors.push(`Row ${rowNum}: ${rowErrors.join('; ')}.`);
      }
      return;
    }

    records.push({
      orderId,
      orderDate: orderDate!,
      customerId,
      customerName,
      productId,
      productName,
      category,
      subcategory,
      region,
      state,
      city,
      quantity: quantity!,
      sales: Number(sales!.toFixed(2)),
      discount: Number(discount!.toFixed(4)),
      profit: Number(profit!.toFixed(2)),
      segment,
    });
  });

  if (records.length === 0 && errors.length === 0) {
    errors.push('No valid sales rows were found in the uploaded CSV.');
  }

  return {
    valid: errors.length === 0 && records.length > 0,
    records,
    errors,
    warnings,
    rowCount: parsed.data.length,
  };
}

export function serializeRecordsToCsv(records: SalesRecord[]): string {
  const rows = records.map((r) => ({
    'Order ID': r.orderId,
    'Order Date': r.orderDate,
    'Customer ID': r.customerId,
    'Customer Name': r.customerName,
    'Product ID': r.productId,
    'Product Name': r.productName,
    Category: r.category,
    Subcategory: r.subcategory,
    Region: r.region,
    State: r.state,
    City: r.city,
    Quantity: r.quantity,
    Sales: r.sales.toFixed(2),
    Discount: r.discount.toFixed(2),
    Profit: r.profit.toFixed(2),
    Segment: r.segment,
  }));

  return Papa.unparse(rows);
}

export function triggerCsvDownload(csvContent: string, filename: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
