'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { api } from '../../lib/api';
import { useTheme } from '../../lib/theme-context';
import ResultsGrid from '../../components/ResultsGrid';
import {
  Play,
  Sparkles,
  ShieldCheck,
  Bookmark,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Clock,
  Database
} from 'lucide-react';

// Dynamic import for Monaco Editor to avoid SSR window issues
const Editor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

export default function ConsolePage() {
  const { theme } = useTheme();
  const [sql, setSql] = useState<string>(
    `-- SQLPilot Read-Only Console (MS SQL Server 2022)
SELECT TOP 10 
    c.customer_id, 
    c.first_name + ' ' + c.last_name AS customer_name,
    c.email,
    COUNT(o.order_id) AS total_orders,
    ISNULL(SUM(o.total_amount), 0) AS total_spent
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
GROUP BY c.customer_id, c.first_name, c.last_name, c.email
ORDER BY total_spent DESC;`
  );

  const [nlPrompt, setNlPrompt] = useState('');
  const [askingLlm, setAskingLlm] = useState(false);
  const [llmExplanation, setLlmExplanation] = useState<string | null>(null);

  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const [savingSnippet, setSavingSnippet] = useState(false);
  const [snippetTitle, setSnippetTitle] = useState('');
  const [snippetSavedAlert, setSnippetSavedAlert] = useState(false);

  const getActiveConnId = () => {
    return localStorage.getItem('sqlpilot_active_conn')
      ? parseInt(localStorage.getItem('sqlpilot_active_conn')!, 10)
      : 1;
  };

  const handleRunQuery = async () => {
    setError(null);
    setRunning(true);
    try {
      const connId = getActiveConnId();
      const res = await api.query.run(connId, sql);
      setResults(res);
    } catch (err: any) {
      setError(err.message || 'Execution failed');
      setResults(null);
    } finally {
      setRunning(false);
    }
  };

  const handleAskLlm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nlPrompt.trim()) return;

    setAskingLlm(true);
    setError(null);
    setLlmExplanation(null);

    try {
      const connId = getActiveConnId();
      const res = await api.query.ask(connId, nlPrompt);

      if (!res.is_valid) {
        setError(res.error || 'Generated query was blocked by read-only validator');
        return;
      }

      setSql(res.sql);
      setLlmExplanation(res.explanation);
    } catch (err: any) {
      setError(err.message || 'Failed to generate query');
    } finally {
      setAskingLlm(false);
    }
  };

  const handleSaveSnippet = async () => {
    if (!snippetTitle.trim()) {
      alert('Please enter a snippet title');
      return;
    }

    try {
      const connId = getActiveConnId();
      await api.snippets.save({
        connection_id: connId,
        title: snippetTitle,
        sql_text: sql,
        notes: llmExplanation || 'Saved from console'
      });
      setSnippetSavedAlert(true);
      setSavingSnippet(false);
      setSnippetTitle('');
      setTimeout(() => setSnippetSavedAlert(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to save snippet');
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Banner: Read-Only Guardrail Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface border border-line p-3.5 rounded-xl shadow-sm">
        <div className="flex items-center space-x-2.5 text-xs">
          <div className="p-1.5 rounded-lg bg-okweak text-ok border border-okline">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <span className="text-ink2">
            <strong className="text-ink">Read-Only Guardrail Active:</strong> Mutating statements (INSERT, UPDATE, DELETE, DROP, ALTER, TRUNCATE, EXEC, SELECT INTO) are strictly blocked.
          </span>
        </div>

        <div className="text-[11px] text-ink3 flex items-center space-x-2 shrink-0">
          <Clock className="w-3.5 h-3.5 text-ink3" />
          <span>Timeout: 15s | Cap: 500 rows</span>
        </div>
      </div>

      {/* NL Copilot Query Generator */}
      <div className="bg-surface border border-line rounded-xl p-4 space-y-3 shadow-sm">
        <form onSubmit={handleAskLlm} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Sparkles className="w-4 h-4 text-accenttext absolute left-3 top-2.5" />
            <input
              type="text"
              value={nlPrompt}
              onChange={e => setNlPrompt(e.target.value)}
              placeholder="Ask SQLPilot in English (e.g. 'Show active products with price above $100 and low stock')"
              className="w-full bg-surface2 border border-line2 rounded-lg pl-9 pr-4 py-2 text-xs text-ink placeholder-ink3 focus:outline-none focus:border-accent transition"
            />
          </div>

          <button
            type="submit"
            disabled={askingLlm || !nlPrompt.trim()}
            className="px-4 py-2 bg-accent hover:opacity-90 disabled:opacity-50 text-white rounded-lg text-xs font-semibold flex items-center justify-center space-x-1.5 transition shadow-sm shrink-0"
          >
            {askingLlm ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Grounding on Schema...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Generate T-SQL</span>
              </>
            )}
          </button>
        </form>

        {/* LLM Explanation Card */}
        {llmExplanation && (
          <div className="bg-accentweak border border-line rounded-lg p-3 text-xs text-accenttext flex items-start space-x-2.5 animate-in fade-in duration-150">
            <CheckCircle2 className="w-4 h-4 text-accenttext shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">AI Explanation: </span>
              <span>{llmExplanation}</span>
            </div>
          </div>
        )}
      </div>

      {/* Monaco Editor Container */}
      <div className="bg-surface border border-line rounded-xl overflow-hidden shadow-sm">
        <div className="px-4 py-2.5 bg-surface2 border-b border-line flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2 text-ink2">
            <Database className="w-3.5 h-3.5 text-accenttext" />
            <span className="font-semibold text-ink">T-SQL Query Console</span>
            <span className="text-line2">|</span>
            <span className="text-[11px] text-ink3">Press Ctrl+Enter to execute</span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setSavingSnippet(true)}
              className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-surface hover:bg-surface2 text-ink border border-line2 text-xs font-medium transition"
              title="Save as snippet"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Save Snippet</span>
            </button>

            <button
              onClick={handleRunQuery}
              disabled={running}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-accent hover:opacity-90 disabled:opacity-50 text-white font-semibold rounded-lg text-xs transition shadow-sm"
            >
              {running ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Validating & Running...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Run Query</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Editor */}
        <div className="h-56">
          <Editor
            height="100%"
            defaultLanguage="sql"
            theme={theme === 'dark' ? 'vs-dark' : 'light'}
            value={sql}
            onChange={(val) => setSql(val || '')}
            options={{
              minimap: { enabled: false },
              fontSize: 13,
              scrollBeyondLastLine: false,
              wordWrap: 'on',
              lineNumbersMinChars: 3
            }}
          />
        </div>
      </div>

      {/* Snippet Saved Notification */}
      {snippetSavedAlert && (
        <div className="p-3 bg-okweak border border-okline text-ok text-xs rounded-xl flex items-center space-x-2 animate-in fade-in duration-150">
          <CheckCircle2 className="w-4 h-4 text-ok" />
          <span>Snippet saved successfully! Accessible in History & Snippets.</span>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div className="p-3.5 bg-dangerweak border border-danger text-dangertext text-xs rounded-xl flex items-start space-x-2.5 animate-in fade-in duration-150">
          <AlertCircle className="w-4 h-4 text-dangertext shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Execution / Validation Error:</span>
            <p className="mt-0.5 font-mono">{error}</p>
          </div>
        </div>
      )}

      {/* Results Grid */}
      {results && (
        <ResultsGrid
          columns={results.columns || []}
          rows={results.rows || []}
          rowCount={results.row_count || 0}
          durationMs={results.duration_ms || 0}
          truncated={results.truncated || false}
        />
      )}

      {/* Save Snippet Modal */}
      {savingSnippet && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-surface border border-line rounded-xl max-w-md w-full p-5 space-y-4 shadow-2xl">
            <h2 className="text-base font-bold text-ink flex items-center space-x-2">
              <Bookmark className="w-4 h-4 text-accenttext" />
              <span>Save Query Snippet</span>
            </h2>
            <div>
              <label className="block text-xs font-medium text-ink2 mb-1">Snippet Title</label>
              <input
                type="text"
                value={snippetTitle}
                onChange={e => setSnippetTitle(e.target.value)}
                placeholder="e.g. Top Customers Spend Summary"
                className="w-full bg-surface2 border border-line2 rounded-lg px-3 py-2 text-xs text-ink placeholder-ink3 focus:outline-none focus:border-accent"
              />
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setSavingSnippet(false)}
                className="px-3 py-1.5 rounded-lg bg-surface hover:bg-surface2 border border-line2 text-ink2 hover:text-ink text-xs font-medium transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveSnippet}
                className="px-4 py-1.5 rounded-lg bg-accent hover:opacity-90 text-white text-xs font-semibold transition shadow-sm"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
