import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import { DATA_DICTIONARY } from '../../data/dataDictionary';
import { useSalesData } from '../../hooks/useSalesData';
import type { CsvValidationResult } from '../../types/sales';
import { REQUIRED_CSV_COLUMNS } from '../../utils/csvProcessor';

interface CsvUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CsvUploadModal: React.FC<CsvUploadModalProps> = ({ isOpen, onClose }) => {
  const {
    datasetName,
    isCustomDataset,
    allRecords,
    importCsvText,
    resetDashboard,
    downloadSampleCsv,
  } = useSalesData();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [activeTab, setActiveTab] = useState<'upload' | 'dictionary'>('upload');
  const [isDragging, setIsDragging] = useState(false);
  const [result, setResult] = useState<CsvValidationResult | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string>('');

  if (!isOpen) return null;

  const processFile = async (file: File) => {
    setSelectedFileName(file.name);
    if (!file.name.toLowerCase().endsWith('.csv') && file.type && !file.type.includes('csv') && !file.type.includes('text')) {
      setResult({
        valid: false,
        records: [],
        errors: ['Unsupported file type. Please upload a valid .csv file.'],
        warnings: [],
        rowCount: 0,
      });
      return;
    }

    try {
      const text = await file.text();
      const validation = importCsvText(text, file.name);
      setResult(validation);
    } catch {
      setResult({
        valid: false,
        records: [],
        errors: ['Unable to read the selected file. Please verify file permissions and encoding (UTF-8).'],
        warnings: [],
        rowCount: 0,
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleResetSample = () => {
    resetDashboard();
    setResult(null);
    setSelectedFileName('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="csv-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <h2 id="csv-modal-title" className="text-base font-semibold text-slate-900">
                Dataset Manager &amp; CSV Import
              </h2>
              <p className="text-xs text-slate-500">
                Active dataset: <strong className="font-medium text-slate-700">{datasetName}</strong> (
                {allRecords.length.toLocaleString()} records)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex border-b border-slate-200 bg-slate-50 px-6">
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`inline-flex items-center gap-2 border-b-2 px-3 py-2.5 text-xs font-semibold transition-colors ${
              activeTab === 'upload'
                ? 'border-brand-600 text-brand-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Upload className="h-3.5 w-3.5" />
            Upload CSV
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('dictionary')}
            className={`inline-flex items-center gap-2 border-b-2 px-3 py-2.5 text-xs font-semibold transition-colors ${
              activeTab === 'dictionary'
                ? 'border-brand-600 text-brand-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Data Dictionary ({DATA_DICTIONARY.length} fields)
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'upload' ? (
            <div className="space-y-5">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                  isDragging
                    ? 'border-brand-500 bg-brand-50/60'
                    : 'border-slate-300 bg-slate-50/70 hover:border-slate-400'
                }`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand-600 shadow-sm ring-1 ring-slate-200">
                  <Upload className="h-5 w-5" />
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-900">
                  Drag and drop your retail sales CSV here
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Validates required headers, date formatting, and numeric fields automatically.
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileChange}
                  className="hidden"
                  data-testid="csv-file-input"
                />

                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-navy-800"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Select CSV File
                  </button>
                  <button
                    type="button"
                    onClick={downloadSampleCsv}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download Sample Dataset
                  </button>
                  {isCustomDataset && (
                    <button
                      type="button"
                      onClick={handleResetSample}
                      className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Restore Default Dataset
                    </button>
                  )}
                </div>
              </div>

              {result && (
                <div
                  className={`rounded-xl border p-4 ${
                    result.valid
                      ? 'border-emerald-200 bg-emerald-50/70'
                      : 'border-rose-200 bg-rose-50/70'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {result.valid ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                    )}
                    <div className="min-w-0 flex-1">
                      <h4
                        className={`text-sm font-semibold ${
                          result.valid ? 'text-emerald-900' : 'text-rose-900'
                        }`}
                      >
                        {result.valid
                          ? `Successfully imported "${selectedFileName}" (${result.records.length} records)`
                          : `Validation failed for "${selectedFileName || 'CSV'}"`}
                      </h4>

                      {result.errors.length > 0 && (
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-rose-800">
                          {result.errors.map((err, idx) => (
                            <li key={idx}>{err}</li>
                          ))}
                        </ul>
                      )}

                      {result.warnings.length > 0 && (
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-amber-800">
                          {result.warnings.map((warn, idx) => (
                            <li key={idx}>{warn}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold text-slate-800">Required CSV Columns</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {REQUIRED_CSV_COLUMNS.map((col) => (
                    <span
                      key={col}
                      className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700"
                    >
                      {col}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                  <tr>
                    <th className="px-3.5 py-2.5">Column Header</th>
                    <th className="px-3.5 py-2.5">Type</th>
                    <th className="px-3.5 py-2.5">Example</th>
                    <th className="px-3.5 py-2.5">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {DATA_DICTIONARY.map((item) => (
                    <tr key={item.field} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-3.5 py-2.5 font-semibold text-slate-900">
                        {item.csvHeader}
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-2.5 text-slate-600">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px]">
                          {item.type}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-[11px] text-brand-700">
                        {item.example}
                      </td>
                      <td className="px-3.5 py-2.5 text-slate-600">{item.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-navy-800"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
