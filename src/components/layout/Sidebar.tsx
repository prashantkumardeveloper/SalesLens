import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  Globe2,
  LayoutDashboard,
  Lightbulb,
  Package,
  ReceiptText,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import { useSalesData } from '../../hooks/useSalesData';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/sales', label: 'Sales Analytics', icon: TrendingUp },
  { to: '/products', label: 'Product Analytics', icon: Package },
  { to: '/regions', label: 'Regional Analytics', icon: Globe2 },
  { to: '/customers', label: 'Customer Analytics', icon: Users },
  { to: '/insights', label: 'Business Insights', icon: Lightbulb },
  { to: '/transactions', label: 'Transactions', icon: ReceiptText },
];

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenUploadModal: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  mobileOpen,
  onCloseMobile,
  onOpenUploadModal,
}) => {
  const { datasetName, isCustomDataset, allRecords } = useSalesData();

  const navContent = (
    <div className="flex h-full flex-col bg-navy-900 text-slate-200">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-navy-700/80 px-5">
        <NavLink to="/" onClick={onCloseMobile} className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-white">
              {SITE_CONFIG.appName}
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400">
              BI Intelligence
            </span>
          </div>
        </NavLink>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-navy-800 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Primary navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Analytics Modules
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Dataset Status Card */}
      <div className="border-t border-navy-700/80 p-4">
        <div className="rounded-xl border border-navy-700 bg-navy-800/80 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Data Source
            </span>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                isCustomDataset
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-blue-500/20 text-blue-300'
              }`}
            >
              {isCustomDataset ? 'Custom CSV' : 'Sample Data'}
            </span>
          </div>
          <p className="mt-1.5 truncate text-xs font-medium text-white" title={datasetName}>
            {datasetName}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400 tabular-nums">
            {allRecords.length.toLocaleString()} order records loaded
          </p>
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onOpenUploadModal();
            }}
            className="mt-3 w-full rounded-lg bg-navy-700 px-3 py-1.5 text-xs font-medium text-slate-100 transition-colors hover:bg-brand-600"
          >
            Manage / Import CSV
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-navy-950/70 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-64 shadow-2xl">{navContent}</aside>
        </div>
      )}
    </>
  );
};
