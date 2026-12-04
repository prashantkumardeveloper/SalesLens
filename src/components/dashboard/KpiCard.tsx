import React from 'react';
import { ArrowDownRight, ArrowUpRight, Minus, type LucideIcon } from 'lucide-react';
import { formatSignedPercent } from '../../utils/formatters';

interface KpiCardProps {
  title: string;
  value: string;
  changePercent: number | null;
  comparisonLabel: string;
  icon: LucideIcon;
  accentColor?: 'blue' | 'emerald' | 'indigo' | 'amber' | 'slate' | 'cyan';
  isMarginPoints?: boolean;
  subtitle?: string;
}

const ACCENT_STYLES: Record<NonNullable<KpiCardProps['accentColor']>, string> = {
  blue: 'bg-blue-50 text-blue-600 border-blue-100',
  emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
  amber: 'bg-amber-50 text-amber-600 border-amber-100',
  cyan: 'bg-cyan-50 text-cyan-600 border-cyan-100',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
};

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  changePercent,
  comparisonLabel,
  icon: Icon,
  accentColor = 'blue',
  isMarginPoints = false,
  subtitle,
}) => {
  const hasChange = changePercent !== null && Number.isFinite(changePercent);
  const isPositive = hasChange && changePercent > 0.05;
  const isNegative = hasChange && changePercent < -0.05;

  const badgeText = !hasChange
    ? 'N/A'
    : isMarginPoints
      ? `${changePercent > 0 ? '+' : ''}${changePercent.toFixed(1)} pp`
      : formatSignedPercent(changePercent);

  const badgeStyle = !hasChange
    ? 'bg-slate-100 text-slate-600'
    : isPositive
      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
      : isNegative
        ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20'
        : 'bg-slate-100 text-slate-600';

  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {value}
          </p>
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${ACCENT_STYLES[accentColor]}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs">
        <span
          className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-semibold tabular-nums ${badgeStyle}`}
        >
          {isPositive && <ArrowUpRight className="h-3.5 w-3.5" />}
          {isNegative && <ArrowDownRight className="h-3.5 w-3.5" />}
          {!isPositive && !isNegative && <Minus className="h-3 w-3" />}
          {badgeText}
        </span>
        <span className="truncate text-slate-500">{subtitle ?? comparisonLabel}</span>
      </div>
    </div>
  );
};
