'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '../lib/api';
import {
  Network,
  Terminal,
  Activity,
  ShieldCheck,
  Server,
  Lock,
  ArrowRight,
  Cpu,
  Sparkles
} from 'lucide-react';

export default function DashboardPage() {
  const [connections, setConnections] = useState<any[]>([]);
  const [schema, setSchema] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const conns = await api.connections.list();
        setConnections(conns);

        const activeConnId = localStorage.getItem('sqlpilot_active_conn')
          ? parseInt(localStorage.getItem('sqlpilot_active_conn')!, 10)
          : conns[0]?.id || 1;

        const s = await api.introspection.introspect(activeConnId);
        setSchema(s);
      } catch (err) {
        console.warn('Dashboard loadData warning:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const tableCount = schema?.tables?.length || 6;

  return (
    <div className="space-y-8 py-4">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-xl bg-surface border border-line p-8 shadow-sm">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-accentweak border border-line text-accenttext text-xs font-semibold tracking-wide uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Database Copilot for MS SQL Server</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">
            Explore schemas, ask in plain English, run safe read-only queries.
          </h1>

          <p className="text-ink2 text-base leading-relaxed">
            SQLPilot connects directly to Microsoft SQL Server 2022 containers and live instances. Introspect foreign-key ERDs, translate natural language questions into validated read-only T-SQL, and diagnose missing indexes from dynamic management views (DMVs).
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href="/schema"
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-lg bg-accent hover:opacity-90 text-white font-semibold text-sm transition shadow-sm"
            >
              <Network className="w-4 h-4" />
              <span>Explore Schema ERD</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/console"
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-lg bg-surface hover:bg-surface2 border border-line2 text-ink font-medium text-sm transition"
            >
              <Terminal className="w-4 h-4" />
              <span>Open Query Console</span>
            </Link>
          </div>
        </div>

        {/* Subtle Accent Tint */}
        <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-accentweak opacity-60 blur-3xl pointer-events-none" />
      </div>

      {/* Safety & Guardrails Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-surface border border-line hover:border-line2 hover:-translate-y-0.5 transition rounded-xl p-5 shadow-sm flex items-start space-x-3.5">
          <div className="p-2.5 rounded-lg bg-okweak text-ok border border-okline mt-0.5">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ink">Strict Read-Only Enforcement</h2>
            <p className="text-xs text-ink2 mt-1.5 leading-relaxed">
              Two-layer protection: connected DB user has only <code className="bg-surface2 px-1 py-0.5 rounded text-ink font-mono">db_datareader</code>, and an app-side AST validator rejects mutations (INSERT, UPDATE, DELETE, DROP, ALTER, TRUNCATE, EXEC, SELECT INTO).
            </p>
          </div>
        </div>

        <div className="bg-surface border border-line hover:border-line2 hover:-translate-y-0.5 transition rounded-xl p-5 shadow-sm flex items-start space-x-3.5">
          <div className="p-2.5 rounded-lg bg-accentweak text-accenttext border border-line mt-0.5">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ink">Encrypted Secret References</h2>
            <p className="text-xs text-ink2 mt-1.5 leading-relaxed">
              Connection credentials are saved directly to AWS Secrets Manager (or local encrypted vault). Plaintext passwords are never stored in the database.
            </p>
          </div>
        </div>

        <div className="bg-surface border border-line hover:border-line2 hover:-translate-y-0.5 transition rounded-xl p-5 shadow-sm flex items-start space-x-3.5">
          <div className="p-2.5 rounded-lg bg-surface2 text-ink2 border border-line mt-0.5">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ink">Metadata-Only AI Grounding</h2>
            <p className="text-xs text-ink2 mt-1.5 leading-relaxed">
              Table structures, column data types, and primary/foreign keys are provided to the LLM. <strong className="text-ink font-semibold">Result rows and table data are never exposed in prompts.</strong>
            </p>
          </div>
        </div>
      </div>

      {/* Feature Tiles */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <Link
          href="/schema"
          className="group block p-5 rounded-xl bg-surface border border-line hover:border-line2 hover:-translate-y-0.5 transition relative overflow-hidden shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-2.5 rounded-lg bg-accentweak text-accenttext group-hover:scale-105 transition">
              <Network className="w-6 h-6" />
            </div>
            <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-surface2 text-ink2 border border-line">
              {loading ? '…' : `${tableCount} Tables`}
            </span>
          </div>
          <h2 className="text-base font-semibold text-ink group-hover:text-accenttext transition">
            Interactive ER Diagram
          </h2>
          <p className="text-xs text-ink2 mt-1.5 leading-relaxed">
            Visual table nodes with columns, datatypes, PKs, and reactive foreign key relationship edges via React Flow.
          </p>
          <div className="mt-4 flex items-center text-xs font-semibold text-accenttext space-x-1">
            <span>View diagram</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
          </div>
        </Link>

        <Link
          href="/console"
          className="group block p-5 rounded-xl bg-surface border border-line hover:border-line2 hover:-translate-y-0.5 transition relative overflow-hidden shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-2.5 rounded-lg bg-accentweak text-accenttext group-hover:scale-105 transition">
              <Terminal className="w-6 h-6" />
            </div>
            <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-surface2 text-ink2 border border-line">
              Monaco + NL
            </span>
          </div>
          <h2 className="text-base font-semibold text-ink group-hover:text-accenttext transition">
            NL→SQL & Console
          </h2>
          <p className="text-xs text-ink2 mt-1.5 leading-relaxed">
            Monaco editor with read-only execution, timeout enforcement, row caps, and plain-English natural language query generator.
          </p>
          <div className="mt-4 flex items-center text-xs font-semibold text-accenttext space-x-1">
            <span>Query data</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
          </div>
        </Link>

        <Link
          href="/performance"
          className="group block p-5 rounded-xl bg-surface border border-line hover:border-line2 hover:-translate-y-0.5 transition relative overflow-hidden shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-2.5 rounded-lg bg-okweak text-ok border border-okline group-hover:scale-105 transition">
              <Activity className="w-6 h-6" />
            </div>
            <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-surface2 text-ink2 border border-line">
              DMV Analyzer
            </span>
          </div>
          <h2 className="text-base font-semibold text-ink group-hover:text-accenttext transition">
            Performance Diagnostics
          </h2>
          <p className="text-xs text-ink2 mt-1.5 leading-relaxed">
            Extract missing indexes and slow query statistics from SQL Server DMVs with automated AI rationales.
          </p>
          <div className="mt-4 flex items-center text-xs font-semibold text-accenttext space-x-1">
            <span>Analyze engine</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
          </div>
        </Link>

        <Link
          href="/connections"
          className="group block p-5 rounded-xl bg-surface border border-line hover:border-line2 hover:-translate-y-0.5 transition relative overflow-hidden shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-2.5 rounded-lg bg-accentweak text-accenttext group-hover:scale-105 transition">
              <Server className="w-6 h-6" />
            </div>
            <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-surface2 text-ink2 border border-line">
              {loading ? '…' : `${connections.length || 1} Connected`}
            </span>
          </div>
          <h2 className="text-base font-semibold text-ink group-hover:text-accenttext transition">
            Connection Manager
          </h2>
          <p className="text-xs text-ink2 mt-1.5 leading-relaxed">
            Configure SQL Server 2022 containers, remote RDS instances, read-only logins, and Secrets Manager integration.
          </p>
          <div className="mt-4 flex items-center text-xs font-semibold text-accenttext space-x-1">
            <span>Manage logins</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
          </div>
        </Link>
      </div>
    </div>
  );
}
