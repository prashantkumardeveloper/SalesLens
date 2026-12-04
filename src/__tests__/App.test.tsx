import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import { SITE_CONFIG } from '../config/site';
import { SalesDataProvider } from '../hooks/useSalesData';
import { SAMPLE_SALES_DATA } from '../data/sampleSalesData';
import { serializeRecordsToCsv } from '../utils/csvProcessor';

function renderApp(initialRoute = '/') {
  return render(
    <SalesDataProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <AppRoutes />
      </MemoryRouter>
    </SalesDataProvider>,
  );
}

describe('SalesLens Application Integration', () => {
  it('renders executive overview KPIs and developer branding links', () => {
    renderApp('/');

    expect(screen.getByText('Executive Overview')).toBeInTheDocument();
    expect(screen.getByText('Total Revenue')).toBeInTheDocument();
    expect(screen.getByText('Total Profit')).toBeInTheDocument();
    expect(screen.getByText('Total Orders')).toBeInTheDocument();
    expect(screen.getByText('Total Customers')).toBeInTheDocument();
    expect(screen.getByText('Average Order Value')).toBeInTheDocument();
    expect(screen.getByText('Profit Margin')).toBeInTheDocument();

    // Verify developer branding from src/config/site.ts
    expect(screen.getByText(SITE_CONFIG.support.heading)).toBeInTheDocument();
    expect(screen.getByText(`Developed by ${SITE_CONFIG.developer.name}`)).toBeInTheDocument();

    const emailLink = screen.getByRole('link', { name: SITE_CONFIG.developer.email });
    expect(emailLink).toHaveAttribute('href', SITE_CONFIG.developer.emailHref);

    const phoneLink = screen.getByRole('link', { name: SITE_CONFIG.developer.mobile });
    expect(phoneLink).toHaveAttribute('href', SITE_CONFIG.developer.mobileHref);
  });

  it('updates KPIs and record counts when global filters change and resets cleanly', () => {
    renderApp('/');

    const westCount = SAMPLE_SALES_DATA.filter((r) => r.region === 'West').length;

    const regionSelect = screen.getByLabelText('Region');
    fireEvent.change(regionSelect, { target: { value: 'West' } });

    expect(screen.getByTestId('filtered-record-count')).toHaveTextContent(
      `Showing ${westCount} of ${SAMPLE_SALES_DATA.length} records`,
    );

    const resetBtn = screen.getByRole('button', { name: /Reset Filters/i });
    fireEvent.click(resetBtn);

    expect(screen.getByTestId('filtered-record-count')).toHaveTextContent(
      `Showing ${SAMPLE_SALES_DATA.length} of ${SAMPLE_SALES_DATA.length} records`,
    );
  });

  it('navigates across analytics pages', () => {
    renderApp('/');

    fireEvent.click(screen.getByRole('link', { name: /Sales Analytics/i }));
    expect(screen.getByText('Monthly Revenue & Profit Analysis')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /Product Analytics/i }));
    expect(screen.getByText('Top 10 Products by Revenue')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /Regional Analytics/i }));
    expect(screen.getByText('Regional Revenue vs. Profit Comparison')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /Customer Analytics/i }));
    expect(screen.getByText('Repeat Customer Frequency Tiers')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /Business Insights/i }));
    expect(screen.getByText('1. Calculated Data Observations')).toBeInTheDocument();
    expect(screen.getByText('2. Recommended Business Actions')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /Transactions/i }));
    expect(screen.getByText('All Filtered Transactions')).toBeInTheDocument();
  });

  it('supports CSV upload validation and valid dataset replacement in modal', async () => {
    renderApp('/');

    fireEvent.click(screen.getByRole('button', { name: /Upload CSV/i }));
    expect(screen.getByText(/Dataset Manager & CSV Import/i)).toBeInTheDocument();

    const fileInput = screen.getByTestId('csv-file-input') as HTMLInputElement;

    // 1. Upload invalid CSV
    const badFile = new File(['Order ID,Sales\nORD-1,100'], 'bad.csv', { type: 'text/csv' });
    Object.defineProperty(badFile, 'text', {
      value: async () => 'Order ID,Sales\nORD-1,100',
    });
    fireEvent.change(fileInput, { target: { files: [badFile] } });

    await waitFor(() => {
      expect(screen.getByText(/Validation failed/i)).toBeInTheDocument();
    });

    // 2. Upload valid CSV
    const validCsvText = serializeRecordsToCsv(SAMPLE_SALES_DATA.slice(0, 12));
    const goodFile = new File([validCsvText], 'custom_sales.csv', { type: 'text/csv' });
    Object.defineProperty(goodFile, 'text', {
      value: async () => validCsvText,
    });
    fireEvent.change(fileInput, { target: { files: [goodFile] } });

    await waitFor(() => {
      expect(screen.getByText(/Successfully imported "custom_sales\.csv" \(12 records\)/i)).toBeInTheDocument();
    });
  });
});
