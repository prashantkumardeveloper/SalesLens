import React from 'react';

export const LoadingState: React.FC<{ label?: string }> = ({
  label = 'Computing analytics...',
}) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-brand-600" />
    <p className="mt-3 text-sm font-medium text-slate-600">{label}</p>
  </div>
);
