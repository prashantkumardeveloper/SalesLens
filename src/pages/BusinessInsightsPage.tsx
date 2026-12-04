import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Info,
  Lightbulb,
  ShieldAlert,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingState } from '../components/ui/LoadingState';
import { useSalesData } from '../hooks/useSalesData';
import type { InsightSeverity, RecommendationPriority } from '../types/sales';

const SEVERITY_CONFIG: Record<
  InsightSeverity,
  { icon: typeof Info; badgeClass: string; borderClass: string }
> = {
  positive: {
    icon: CheckCircle2,
    badgeClass: 'bg-emerald-100 text-emerald-800',
    borderClass: 'border-l-emerald-500',
  },
  warning: {
    icon: AlertTriangle,
    badgeClass: 'bg-amber-100 text-amber-800',
    borderClass: 'border-l-amber-500',
  },
  critical: {
    icon: ShieldAlert,
    badgeClass: 'bg-rose-100 text-rose-800',
    borderClass: 'border-l-rose-500',
  },
  info: {
    icon: Info,
    badgeClass: 'bg-blue-100 text-blue-800',
    borderClass: 'border-l-blue-500',
  },
};

const PRIORITY_BADGE: Record<RecommendationPriority, string> = {
  High: 'bg-rose-100 text-rose-800 ring-1 ring-inset ring-rose-600/20',
  Medium: 'bg-amber-100 text-amber-800 ring-1 ring-inset ring-amber-600/20',
  Strategic: 'bg-indigo-100 text-indigo-800 ring-1 ring-inset ring-indigo-600/20',
};

export const BusinessInsightsPage: React.FC = () => {
  const { filteredRecords, isLoading, insights, resetFilters } = useSalesData();

  if (isLoading) return <LoadingState />;
  if (filteredRecords.length === 0) return <EmptyState onReset={resetFilters} />;

  return (
    <div className="space-y-8">
      {/* Banner explaining dynamic calculation vs management actions */}
      <div className="rounded-xl border border-navy-700 bg-navy-900 px-6 py-5 text-white shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-white">
              <Lightbulb className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">
                Dynamic Intelligence Engine
              </h2>
              <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-300">
                Every observation below is computed directly from the active{' '}
                <strong className="text-white">{filteredRecords.length}</strong> filtered order
                records—not static text. Quantitative findings are separated from recommended
                management actions for clear executive decision-making.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs tabular-nums">
            <div className="rounded-lg border border-navy-700 bg-navy-800 px-3.5 py-2 text-center">
              <p className="text-slate-400">Observations</p>
              <p className="text-base font-bold text-white">{insights.observations.length}</p>
            </div>
            <div className="rounded-lg border border-navy-700 bg-navy-800 px-3.5 py-2 text-center">
              <p className="text-slate-400">Action Items</p>
              <p className="text-base font-bold text-emerald-400">
                {insights.recommendations.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Section 1: Calculated Observations */}
      <section aria-labelledby="observations-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <Compass className="h-5 w-5 text-brand-600" />
          <div>
            <h3 id="observations-heading" className="text-base font-bold text-slate-900">
              1. Calculated Data Observations
            </h3>
            <p className="text-xs text-slate-500">
              Factual metrics and variance patterns detected in your active dataset slice
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {insights.observations.map((obs) => {
            const cfg = SEVERITY_CONFIG[obs.severity];
            const Icon = cfg.icon;
            return (
              <Card
                key={obs.id}
                className={`border-l-4 p-5 ${cfg.borderClass}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 shrink-0 text-slate-700" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      {obs.domain} observation
                    </span>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums ${cfg.badgeClass}`}
                  >
                    {obs.metricBadge}
                  </span>
                </div>
                <h4 className="mt-2.5 text-sm font-bold text-slate-900">{obs.title}</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{obs.description}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Section 2: Recommended Management Actions */}
      <section aria-labelledby="recommendations-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="h-5 w-5 text-emerald-600" />
          <div>
            <h3 id="recommendations-heading" className="text-base font-bold text-slate-900">
              2. Recommended Business Actions
            </h3>
            <p className="text-xs text-slate-500">
              Prioritized strategic next steps for management based on calculated findings
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {insights.recommendations.map((rec) => (
            <Card key={rec.id} className="flex flex-col justify-between p-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                    Focus: {rec.targetArea}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${PRIORITY_BADGE[rec.priority]}`}
                  >
                    {rec.priority} Priority
                  </span>
                </div>
                <h4 className="mt-3 text-sm font-bold text-slate-900">{rec.title}</h4>
                <p className="mt-1.5 text-xs text-slate-500">
                  <strong className="font-semibold text-slate-700">Data Rationale:</strong>{' '}
                  {rec.rationale}
                </p>
              </div>
              <div className="mt-4 rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
                  Recommended Action
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">{rec.action}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
};
