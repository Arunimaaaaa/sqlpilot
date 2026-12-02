'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../lib/auth-context';
import { useTheme } from '../lib/theme-context';
import { api } from '../lib/api';
import {
  Database,
  Network,
  Terminal,
  Activity,
  History,
  ShieldCheck,
  Server,
  LogOut,
  Sun,
  Moon
} from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [connections, setConnections] = useState<any[]>([]);
  const [selectedConnId, setSelectedConnId] = useState<number>(1);

  useEffect(() => {
    async function loadConns() {
      try {
        const list = await api.connections.list();
        setConnections(list);
        if (list.length > 0) {
          const saved = localStorage.getItem('sqlpilot_active_conn');
          if (saved) {
            setSelectedConnId(parseInt(saved, 10));
          } else {
            setSelectedConnId(list[0].id);
            localStorage.setItem('sqlpilot_active_conn', list[0].id.toString());
          }
        }
      } catch (e) {
        console.warn('Failed to load connections in navbar', e);
      }
    }
    loadConns();
  }, [pathname]);

  const handleSelectConn = (id: number) => {
    setSelectedConnId(id);
    localStorage.setItem('sqlpilot_active_conn', id.toString());
    window.dispatchEvent(new Event('sqlpilot_connection_changed'));
  };

  const navLinks = [
    { href: '/connections', label: 'Connections', icon: Server },
    { href: '/schema', label: 'Schema ERD', icon: Network },
    { href: '/console', label: 'Query & Copilot', icon: Terminal },
    { href: '/performance', label: 'Performance (DMV)', icon: Activity },
    { href: '/history', label: 'History & Snippets', icon: History }
  ];

  return (
    <header className="bg-surface border-b border-line text-ink sticky top-0 z-50 transition-colors">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center space-x-6">
          <Link href="/" className="flex items-center space-x-2.5 font-bold text-xl tracking-tight text-ink hover:opacity-90 transition">
            <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center shadow-sm">
              <Database className="w-5 h-5 text-white" />
            </div>
            <span>SQLPilot</span>
          </Link>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center space-x-1">
            {navLinks.map(link => {
              const Icon = link.icon;
              const isActive = pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-accentweak text-accenttext'
                      : 'text-ink2 hover:text-ink hover:bg-surface2'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right side: Active DB selector, Read-Only Badge, Theme Toggle, Auth */}
        <div className="flex items-center space-x-3">
          {/* Active Connection Selector */}
          <div className="hidden sm:flex items-center space-x-2 bg-surface2 border border-line px-2.5 py-1.5 rounded-lg text-xs">
            <Server className="w-3.5 h-3.5 text-ink3" />
            <select
              value={selectedConnId}
              onChange={e => handleSelectConn(parseInt(e.target.value, 10))}
              aria-label="Active database connection"
              className="bg-transparent text-ink outline-none cursor-pointer pr-1"
            >
              {connections.length > 0 ? (
                connections.map(c => (
                  <option key={c.id} value={c.id} className="bg-surface text-ink">
                    {c.name} ({c.database_name})
                  </option>
                ))
              ) : (
                <option value={1} className="bg-surface text-ink">
                  AdventureStore (Docker)
                </option>
              )}
            </select>
          </div>

          {/* Read-Only Enforced Badge */}
          <div className="flex items-center space-x-1.5 bg-okweak border border-okline text-ok px-2.5 py-1 rounded-full text-xs font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Read-Only Guardrail</span>
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
            title={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
            className="w-[34px] h-[34px] flex items-center justify-center rounded-lg border border-line bg-surface text-ink2 hover:bg-surface2 hover:text-ink transition"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          {/* User info */}
          {user && (
            <div className="flex items-center space-x-3 text-xs text-ink2 pl-3 border-l border-line">
              <span className="hidden lg:inline">{user.email}</span>
              <button
                onClick={logout}
                title="Sign out"
                className="p-1.5 text-ink2 hover:text-ink hover:bg-surface2 transition rounded-lg"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
