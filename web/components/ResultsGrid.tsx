'use client';

import React, { useState } from 'react';
import { Download, AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';

interface ResultsGridProps {
  columns: Array<{ name: string; type: string }>;
  rows: any[];
  rowCount: number;
  durationMs: number;
  truncated: boolean;
}

export default function ResultsGrid({
  columns,
  rows,
  rowCount,
  durationMs,
  truncated
}: ResultsGridProps) {
  const [page, setPage] = useState(0);
  const pageSize = 50;
  const totalPages = Math.ceil(rows.length / pageSize) || 1;
  const pagedRows = rows.slice(page * pageSize, (page + 1) * pageSize);

  const downloadCsv = () => {
    if (!rows.length || !columns.length) return;
    const header = columns.map(c => `"${c.name.replace(/"/g, '""')}"`).join(',');
    const body = rows.map(r =>
      columns.map(c => {
        const val = r[c.name];
        if (val === null || val === undefined) return '""';
        return `"${String(val).replace(/"/g, '""')}"`;
      }).join(',')
    ).join('\n');

    const blob = new Blob([header + '\n' + body], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `query-results-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!rows || rows.length === 0) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-ink2 bg-surface2 rounded-xl border border-line text-sm">
        <span>No results returned. Execute a SELECT query or ask SQLPilot.</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-surface border border-line rounded-xl overflow-hidden shadow-sm">
      {/* Grid Meta Header */}
      <div className="px-4 py-2.5 bg-surface border-b border-line flex items-center justify-between text-xs">
        <div className="flex items-center space-x-3">
          <span className="flex items-center space-x-1.5 text-ok bg-okweak border border-okline px-2 py-0.5 rounded-full font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Success</span>
          </span>
          <span className="text-ink2">
            <strong className="text-ink">{rowCount}</strong> {rowCount === 1 ? 'row' : 'rows'} in <strong className="text-ink">{durationMs}ms</strong>
          </span>
          {truncated && (
            <span className="flex items-center space-x-1 text-warn bg-warnweak px-2 py-0.5 rounded border border-warnline">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Row cap reached (truncated for safety)</span>
            </span>
          )}
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={downloadCsv}
            className="flex items-center space-x-1.5 px-2.5 py-1 bg-surface hover:bg-surface2 text-ink border border-line2 rounded-md transition font-medium"
          >
            <Download className="w-3.5 h-3.5 text-accenttext" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Table Container */}
      <div className="flex-1 overflow-auto max-h-[380px]">
        <table className="w-full text-left border-collapse text-xs font-mono">
          <thead className="bg-surface2 sticky top-0 z-10 border-b border-line">
            <tr>
              <th className="py-2 px-3 text-ink3 font-normal w-12 border-r border-line">#</th>
              {columns.map(col => (
                <th key={col.name} className="py-2 px-3 text-ink font-semibold border-r border-line last:border-r-0 whitespace-nowrap">
                  <span>{col.name}</span>
                  <span className="block text-[10px] text-ink3 font-normal">{col.type}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {pagedRows.map((row, idx) => (
              <tr key={idx} className="hover:bg-surface2 transition">
                <td className="py-1.5 px-3 text-ink3 border-r border-line text-[11px]">
                  {page * pageSize + idx + 1}
                </td>
                {columns.map(col => {
                  const val = row[col.name];
                  const isNull = val === null || val === undefined;
                  return (
                    <td
                      key={col.name}
                      className="py-1.5 px-3 text-ink border-r border-line last:border-r-0 whitespace-nowrap max-w-xs truncate"
                      title={String(val)}
                    >
                      {isNull ? <span className="text-ink3 italic">NULL</span> : String(val)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="px-4 py-2 bg-surface2 border-t border-line flex items-center justify-between text-xs text-ink2">
          <span>
            Page {page + 1} of {totalPages} ({rows.length} total rows)
          </span>
          <div className="flex items-center space-x-1">
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="p-1 rounded bg-surface hover:bg-surface2 border border-line text-ink disabled:opacity-40 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="p-1 rounded bg-surface hover:bg-surface2 border border-line text-ink disabled:opacity-40 transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
