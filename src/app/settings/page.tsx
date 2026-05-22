"use client";

import { Sidebar } from "@/components/Sidebar";
import { useAppTheme } from "@/components/ThemeProvider";
import { Moon, Sun } from "lucide-react";

export default function SettingsPage() {
  const { theme, setTheme } = useAppTheme();

  return (
    <div className="dashboard-grid">
      <Sidebar />
      <main style={{ padding: '2rem', height: '100vh', overflowY: 'auto' }}>
        <header style={{ marginBottom: '2rem' }}>
          <h1>System Settings</h1>
          <p className="text-muted">Manage your dashboard preferences and localization.</p>
        </header>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '800px' }}>
          
          {/* Theme Settings */}
          <section className="glass-card animate-fade-in delay-100">
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Sun size={20} /> Appearance
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>Theme Mode</h3>
                <p className="text-muted" style={{ fontSize: '0.875rem' }}>Switch between dark and light aesthetics.</p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', background: 'var(--card-bg)', padding: '0.25rem', borderRadius: '0.5rem', border: '1px solid var(--border)' }}>
                <button 
                  onClick={() => setTheme('light')}
                  style={{ 
                    padding: '0.5rem 1rem', 
                    borderRadius: '0.25rem', 
                    border: 'none', 
                    background: theme === 'light' ? 'var(--primary)' : 'transparent',
                    color: theme === 'light' ? 'white' : 'var(--muted)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <Sun size={16} /> Light
                </button>
                <button 
                  onClick={() => setTheme('dark')}
                  style={{ 
                    padding: '0.5rem 1rem', 
                    borderRadius: '0.25rem', 
                    border: 'none', 
                    background: theme === 'dark' ? 'var(--primary)' : 'transparent',
                    color: theme === 'dark' ? 'white' : 'var(--muted)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <Moon size={16} /> Dark
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
