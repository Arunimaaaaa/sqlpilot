import './globals.css';
import '@xyflow/react/dist/style.css';
import { AuthProvider } from '../lib/auth-context';
import { ThemeProvider } from '../lib/theme-context';
import Navbar from '../components/Navbar';

export const metadata = {
  title: 'SQLPilot — Database Copilot for MS SQL Server',
  description: 'Schema Introspection, Read-Only Guardrails, Natural Language to T-SQL, and DMV Performance Analytics'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('sqlpilot_theme')||'light';document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','light');}"
          }}
        />
      </head>
      <body className="min-h-screen bg-app text-ink flex flex-col font-sans selection:bg-accentweak selection:text-accenttext">
        <AuthProvider>
          <ThemeProvider>
            <Navbar />
            <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6">
              {children}
            </main>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
