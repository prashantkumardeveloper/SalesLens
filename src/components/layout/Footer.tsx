import React from 'react';
import { BarChart3, Mail, Phone, UserCheck } from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-10 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-[1600px] px-4 py-7 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-navy-900 text-white">
                <BarChart3 className="h-4 w-4" />
              </div>
              <span className="text-sm font-bold text-slate-900">{SITE_CONFIG.appName}</span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs font-medium text-slate-600">{SITE_CONFIG.appTagline}</span>
            </div>
            <p className="max-w-xl text-xs text-slate-500">{SITE_CONFIG.support.description}</p>
            <p className="text-xs text-slate-400">{SITE_CONFIG.copyright}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-5 py-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-800">
              {SITE_CONFIG.support.heading}
            </h2>
            <div className="mt-2.5 flex flex-col gap-2 text-xs sm:flex-row sm:items-center sm:gap-5">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                <UserCheck className="h-3.5 w-3.5 text-brand-600" />
                Developed by {SITE_CONFIG.developer.name}
              </span>
              <a
                href={SITE_CONFIG.developer.emailHref}
                className="inline-flex items-center gap-1.5 font-medium text-brand-600 transition-colors hover:text-brand-700 hover:underline"
              >
                <Mail className="h-3.5 w-3.5" />
                {SITE_CONFIG.developer.email}
              </a>
              <a
                href={SITE_CONFIG.developer.mobileHref}
                className="inline-flex items-center gap-1.5 font-medium text-slate-700 transition-colors hover:text-brand-600 hover:underline"
              >
                <Phone className="h-3.5 w-3.5 text-emerald-600" />
                {SITE_CONFIG.developer.mobile}
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
