import React from 'react';
import { formatCurrency, formatNumber, formatPercent } from '../../utils/formatters';

interface PayloadEntry {
  name?: string;
  value?: number;
  color?: string;
  dataKey?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: PayloadEntry[];
  label?: string;
  valueType?: 'currency' | 'number' | 'percent';
}

export const ChartTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  label,
  valueType = 'currency',
}) => {
  if (!active || !payload || payload.length === 0) return null;

  const formatVal = (val: number, dataKey?: string, name?: string) => {
    const keyLower = `${dataKey ?? ''} ${name ?? ''}`.toLowerCase();
    if (keyLower.includes('margin') || keyLower.includes('growth') || valueType === 'percent') {
      return formatPercent(val);
    }
    if (keyLower.includes('order') || keyLower.includes('unit') || keyLower.includes('customer') || valueType === 'number') {
      return formatNumber(val);
    }
    return formatCurrency(val, true);
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white/95 px-3.5 py-2.5 text-xs shadow-lg backdrop-blur-sm">
      {label && <p className="mb-1.5 font-semibold text-slate-900">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={`${entry.name ?? idx}`} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-600">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color ?? '#2563EB' }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-slate-900 tabular-nums">
              {formatVal(Number(entry.value ?? 0), entry.dataKey, entry.name)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
