'use client';

import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import {
  Activity,
  Zap,
  Clock,
  Copy,
  Check,
  RefreshCw,
  Sparkles
} from 'lucide-react';

export default function PerformancePage() {
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadReport = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const connId = localStorage.getItem('sqlpilot_active_conn')
        ? parseInt(localStorage.getItem('sqlpilot_active_conn')!, 10)
        : 1;

      const data = await api.performance.getReport(connId);
      setReport(data);
    } catch (err) {
      console.warn('Failed to load DMV performance report:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadReport();
    const handleConnChange = () => loadReport();
    window.addEventListener('sqlpilot_connection_changed', handleConnChange);
    return () => window.removeEventListener('sqlpilot_connection_changed', handleConnChange);
  }, []);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <h1 className="text-2xl font-bold text-ink tracking-tight flex items-center space-x-2.5">
            <Activity className="w-6 h-6 text-ok" />
            <span>SQL Server DMV Performance Diagnostics</span>
          </h1>
          <p className="text-sm text-ink2 mt-1">
            Engine statistics from <code className="bg-surface2 px-1 py-0.5 rounded text-ink font-mono">sys.dm_db_missing_index_*</code> and <code className="bg-surface2 px-1 py-0.5 rounded text-ink font-mono">sys.dm_exec_query_stats</code> with AI rationales.
          </p>
        </div>

        <button
          onClick={() => loadReport(true)}
          disabled={refreshing}
          className="inline-flex items-center space-x-2 px-3.5 py-2 bg-surface hover:bg-surface2 text-ink border border-line2 rounded-lg text-xs font-semibold transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-ok' : ''}`} />
          <span>{refreshing ? 'Analyzing DMVs...' : 'Refresh DMVs'}</span>
        </button>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center text-ink2 space-y-3">
          <RefreshCw className="w-6 h-6 animate-spin text-ok" />
          <span className="text-sm">Reading SQL Server dynamic management views...</span>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Missing Indexes Section */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Zap className="w-5 h-5 text-warn" />
              <h2 className="text-lg font-bold text-ink">Missing Index Recommendations</h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-warnweak text-warn border border-warnline font-medium">
                {report?.missing_indexes?.length || 0} Detected
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {report?.missing_indexes?.map((idx: any, i: number) => (
                <div
                  key={i}
                  className="bg-surface border border-line rounded-xl p-5 space-y-3 hover:border-line2 transition shadow-sm"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-mono px-2 py-1 bg-surface2 text-accenttext rounded border border-line">
                        [{idx.table_name}]
                      </span>
                      <span className="text-xs text-ink2">
                        Est. Seeks: <strong className="text-ink">{idx.user_seeks}</strong>
                      </span>
                    </div>

                    <div className="flex items-center space-x-2 text-xs">
                      <span className="text-ink2">Improvement Impact:</span>
                      <span className="font-bold text-ok bg-okweak px-2 py-0.5 rounded border border-okline">
                        +{idx.avg_user_impact}%
                      </span>
                    </div>
                  </div>

                  {/* Suggested SQL */}
                  <div className="relative group bg-surface2 border border-line rounded-lg p-3 font-mono text-xs text-ink">
                    <pre className="overflow-x-auto whitespace-pre-wrap pr-8">{idx.suggested_index}</pre>
                    <button
                      onClick={() => handleCopy(idx.suggested_index, `idx-${i}`)}
                      className="absolute right-2 top-2 p-1.5 bg-surface hover:bg-surface2 text-ink2 hover:text-ink rounded border border-line transition"
                      title="Copy T-SQL"
                    >
                      {copiedId === `idx-${i}` ? (
                        <Check className="w-3.5 h-3.5 text-ok" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  {/* AI Rationale */}
                  <div className="bg-accentweak border border-line rounded-lg p-3 text-xs text-accenttext flex items-start space-x-2.5">
                    <Sparkles className="w-4 h-4 text-accenttext shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold">DBA Rationale: </span>
                      <span>
                        {idx.rationale ||
                          `Adding this covering index eliminates full table scans on [${idx.table_name}], converting user lookups into high-speed seeks with an estimated improvement of ~${idx.avg_user_impact}%.`}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Slow Queries Section */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Clock className="w-5 h-5 text-danger" />
              <h2 className="text-lg font-bold text-ink">Top Slow Queries (DMV Execution Stats)</h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-dangerweak text-dangertext border border-danger font-medium">
                {report?.slow_queries?.length || 0} Monitored
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {report?.slow_queries?.map((query: any, i: number) => (
                <div
                  key={i}
                  className="bg-surface border border-line rounded-xl p-5 space-y-3 hover:border-line2 transition shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-ink2 border-b border-line pb-2.5">
                    <div>Executions: <strong className="text-ink">{query.execution_count}</strong></div>
                    <div>Avg Elapsed: <strong className="text-dangertext">{query.avg_elapsed_time_ms}ms</strong></div>
                    <div>Avg CPU Worker: <strong className="text-warn">{query.avg_worker_time_ms}ms</strong></div>
                    <div>Avg Logical Reads: <strong className="text-accenttext">{query.avg_logical_reads}</strong></div>
                  </div>

                  <div className="bg-surface2 border border-line rounded-lg p-3 font-mono text-xs text-ink overflow-x-auto">
                    <code>{query.sql_text}</code>
                  </div>

                  <div className="bg-dangerweak border border-danger rounded-lg p-3 text-xs text-dangertext flex items-start space-x-2.5">
                    <Sparkles className="w-4 h-4 text-dangertext shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold">Diagnostic Insight: </span>
                      <span>
                        {query.rationale ||
                          `Query generates high logical I/O reads (${query.total_logical_reads} total). Consider adding an index covering join and filter predicates to reduce table scans.`}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
