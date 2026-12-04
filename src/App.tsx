import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { SalesDataProvider } from './hooks/useSalesData';
import { BusinessInsightsPage } from './pages/BusinessInsightsPage';
import { CustomerAnalyticsPage } from './pages/CustomerAnalyticsPage';
import { OverviewPage } from './pages/OverviewPage';
import { ProductAnalyticsPage } from './pages/ProductAnalyticsPage';
import { RegionalAnalyticsPage } from './pages/RegionalAnalyticsPage';
import { SalesAnalyticsPage } from './pages/SalesAnalyticsPage';
import { TransactionsPage } from './pages/TransactionsPage';

export const AppRoutes: React.FC = () => (
  <Routes>
    <Route element={<DashboardLayout />}>
      <Route path="/" element={<OverviewPage />} />
      <Route path="/sales" element={<SalesAnalyticsPage />} />
      <Route path="/products" element={<ProductAnalyticsPage />} />
      <Route path="/regions" element={<RegionalAnalyticsPage />} />
      <Route path="/customers" element={<CustomerAnalyticsPage />} />
      <Route path="/insights" element={<BusinessInsightsPage />} />
      <Route path="/transactions" element={<TransactionsPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>
  </Routes>
);

export function App() {
  return (
    <SalesDataProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </SalesDataProvider>
  );
}

export default App;
