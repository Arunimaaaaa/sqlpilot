'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../../lib/api';
import {
  Server,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Key,
  Network,
  RefreshCw,
  Lock
} from 'lucide-react';

export default function ConnectionsPage() {
  const router = useRouter();
  const [connections, setConnections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [form, setForm] = useState({
    name: 'Docker SQL Server 2022',
    server_host: 'localhost',
    port: 1433,
    database_name: 'AdventureStore',
    login_username: 'sqlpilot_readonly',
    password: 'ReadOnlyPass2026!',
    is_read_only: true
  });

  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; latencyMs?: number; error?: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadConnections = async () => {
    try {
      setLoading(true);
      const data = await api.connections.list();
      setConnections(data);
    } catch (err: any) {
      console.warn('Failed to load connections:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConnections();
  }, []);

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await api.connections.test(form);
      setTestResult(res);
    } catch (err: any) {
      setTestResult({ success: false, error: err.message });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      const newConn = await api.connections.create(form);
      localStorage.setItem('sqlpilot_active_conn', newConn.id.toString());
      setIsModalOpen(false);
      await loadConnections();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save connection');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to remove this connection? Its secret reference will also be wiped.')) return;
    try {
      await api.connections.delete(id);
      await loadConnections();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleSelect = (id: number) => {
    localStorage.setItem('sqlpilot_active_conn', id.toString());
    window.dispatchEvent(new Event('sqlpilot_connection_changed'));
    router.push('/schema');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-line pb-5">
        <div>
          <h1 className="text-2xl font-bold text-ink tracking-tight flex items-center space-x-2.5">
            <Server className="w-6 h-6 text-accenttext" />
            <span>Database Connections</span>
          </h1>
          <p className="text-sm text-ink2 mt-1">
            Connect Microsoft SQL Server instances. Credentials are encrypted and stored via AWS Secrets Manager.
          </p>
        </div>

        <button
          onClick={() => {
            setTestResult(null);
            setErrorMsg(null);
            setIsModalOpen(true);
          }}
          className="inline-flex items-center space-x-2 px-4 py-2 bg-accent hover:opacity-90 text-white rounded-lg text-sm font-semibold transition shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>New Connection</span>
        </button>
      </div>

      {/* Connections Grid */}
      {loading ? (
        <div className="flex items-center justify-center p-12 text-ink2 space-x-2">
          <RefreshCw className="w-5 h-5 animate-spin text-accenttext" />
          <span>Loading database connections...</span>
        </div>
      ) : connections.length === 0 ? (
        <div className="text-center py-16 px-4 border border-dashed border-line2 rounded-xl bg-surface shadow-sm">
          <Server className="w-12 h-12 text-ink3 mx-auto mb-3" />
          <h2 className="text-base font-medium text-ink">No database connections configured</h2>
          <p className="text-sm text-ink2 max-w-sm mx-auto mt-1">
            Add a connection to your local SQL Server container (mcr.microsoft.com/mssql/server:2022) or remote RDS database.
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="mt-4 px-4 py-2 bg-accent hover:opacity-90 text-white rounded-lg text-xs font-semibold transition shadow-sm"
          >
            Connect SQL Server
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {connections.map(conn => (
            <div
              key={conn.id}
              className="bg-surface border border-line rounded-xl p-5 hover:border-line2 hover:-translate-y-0.5 transition flex flex-col justify-between space-y-4 shadow-sm"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-8 h-8 rounded-lg bg-accentweak text-accenttext flex items-center justify-center">
                      <Server className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-ink">{conn.name}</h2>
                      <span className="text-xs text-ink2">{conn.database_name}</span>
                    </div>
                  </div>
                  <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-okweak text-ok border border-okline">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Read-Only</span>
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-ink2 bg-surface2 p-3 rounded-lg border border-line font-mono">
                  <div className="flex justify-between">
                    <span className="text-ink3">Host:</span>
                    <span className="text-ink">{conn.server_host}:{conn.port}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink3">Login:</span>
                    <span className="text-ink">{conn.login_username}</span>
                  </div>
                  <div className="flex justify-between items-center pt-1.5 border-t border-line">
                    <span className="text-ink3 flex items-center space-x-1">
                      <Lock className="w-3 h-3 text-accenttext" />
                      <span>Secret:</span>
                    </span>
                    <span className="text-accenttext truncate max-w-[140px]" title={conn.secret_ref}>
                      {conn.secret_ref ? 'Ref Stored ✓' : 'Local'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-line flex items-center justify-between">
                <button
                  onClick={() => handleSelect(conn.id)}
                  className="inline-flex items-center space-x-1.5 text-xs font-semibold text-accenttext hover:opacity-80 transition"
                >
                  <Network className="w-3.5 h-3.5" />
                  <span>Explore Schema</span>
                </button>

                <button
                  onClick={() => handleDelete(conn.id)}
                  className="p-1.5 text-ink3 hover:text-dangertext hover:bg-dangerweak rounded-lg transition"
                  title="Remove connection"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: New Connection */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-surface border border-line rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-lg font-bold text-ink flex items-center space-x-2">
                <Server className="w-5 h-5 text-accenttext" />
                <span>Add SQL Server Connection</span>
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-ink2 hover:text-ink text-sm p-1 rounded hover:bg-surface2 transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-ink2 mb-1">Connection Label</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-surface2 border border-line2 rounded-lg px-3 py-2 text-sm text-ink placeholder-ink3 focus:outline-none focus:border-accent"
                  placeholder="e.g. Production Analytics Read-Only"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-ink2 mb-1">Server Host</label>
                  <input
                    type="text"
                    required
                    value={form.server_host}
                    onChange={e => setForm({ ...form, server_host: e.target.value })}
                    className="w-full bg-surface2 border border-line2 rounded-lg px-3 py-2 text-sm text-ink placeholder-ink3 focus:outline-none focus:border-accent"
                    placeholder="localhost or sqlserver"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink2 mb-1">Port</label>
                  <input
                    type="number"
                    required
                    value={form.port}
                    onChange={e => setForm({ ...form, port: parseInt(e.target.value, 10) || 1433 })}
                    className="w-full bg-surface2 border border-line2 rounded-lg px-3 py-2 text-sm text-ink focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink2 mb-1">Database Name</label>
                <input
                  type="text"
                  required
                  value={form.database_name}
                  onChange={e => setForm({ ...form, database_name: e.target.value })}
                  className="w-full bg-surface2 border border-line2 rounded-lg px-3 py-2 text-sm text-ink placeholder-ink3 focus:outline-none focus:border-accent"
                  placeholder="AdventureStore"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-ink2 mb-1">Login Username</label>
                  <input
                    type="text"
                    required
                    value={form.login_username}
                    onChange={e => setForm({ ...form, login_username: e.target.value })}
                    className="w-full bg-surface2 border border-line2 rounded-lg px-3 py-2 text-sm text-ink placeholder-ink3 focus:outline-none focus:border-accent"
                    placeholder="sqlpilot_readonly"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink2 mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    className="w-full bg-surface2 border border-line2 rounded-lg px-3 py-2 text-sm text-ink placeholder-ink3 focus:outline-none focus:border-accent"
                    placeholder="••••••••••••"
                  />
                </div>
              </div>

              {/* Secrets Note */}
              <div className="bg-accentweak border border-line rounded-lg p-2.5 text-xs text-accenttext flex items-start space-x-2">
                <Lock className="w-4 h-4 text-accenttext mt-0.5 shrink-0" />
                <span>
                  <strong>Zero Plaintext Storage:</strong> Password is saved directly to AWS Secrets Manager (or local encrypted vault). The database only stores an ARN reference.
                </span>
              </div>

              {/* Test Connection Feedback */}
              {testResult && (
                <div
                  className={`p-3 rounded-lg text-xs flex items-center space-x-2 ${
                    testResult.success
                      ? 'bg-okweak border border-okline text-ok'
                      : 'bg-dangerweak border border-danger text-dangertext'
                  }`}
                >
                  {testResult.success ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-ok shrink-0" />
                      <span>Connection verified successfully in {testResult.latencyMs}ms.</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-dangertext shrink-0" />
                      <span>{testResult.error || 'Connection failed'}</span>
                    </>
                  )}
                </div>
              )}

              {errorMsg && (
                <div className="p-3 bg-dangerweak border border-danger text-dangertext text-xs rounded-lg">
                  {errorMsg}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={handleTest}
                  disabled={testing}
                  className="px-3.5 py-2 rounded-lg bg-surface hover:bg-surface2 text-ink border border-line2 text-xs font-medium transition flex items-center space-x-1.5"
                >
                  {testing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Key className="w-3.5 h-3.5" />}
                  <span>{testing ? 'Testing...' : 'Test Connection'}</span>
                </button>

                <div className="flex space-x-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-lg bg-surface hover:bg-surface2 border border-line2 text-ink2 hover:text-ink text-xs font-medium transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 rounded-lg bg-accent hover:opacity-90 text-white text-xs font-semibold transition shadow-sm"
                  >
                    {saving ? 'Saving...' : 'Save Connection'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
