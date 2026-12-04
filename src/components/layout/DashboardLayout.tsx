import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { GlobalFilterBar } from '../filters/GlobalFilterBar';
import { CsvUploadModal } from '../filters/CsvUploadModal';
import { Footer } from './Footer';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

export const DashboardLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-900">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenUploadModal={() => setUploadModalOpen(true)}
      />

      <div className="flex min-h-screen min-w-0 flex-col lg:pl-64">
        <Header
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenUploadModal={() => setUploadModalOpen(true)}
        />

        <main className="mx-auto w-full min-w-0 max-w-[1600px] flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          <GlobalFilterBar />
          <Outlet />
        </main>

        <Footer />
      </div>

      <CsvUploadModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
      />
    </div>
  );
};
