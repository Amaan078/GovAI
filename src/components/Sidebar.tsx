"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldAlert, LayoutDashboard, Users, Settings } from "lucide-react";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <div>
        <h2 style={{ fontSize: '1.5rem', color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldAlert color="var(--primary)" /> GovAI
        </h2>
        <p className="text-muted" style={{ fontSize: '0.875rem' }}>Command Center</p>
      </div>
      
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '2rem' }}>
        <Link 
          href="/dashboard" 
          className={`flex items-center gap-4 ${pathname === '/dashboard' ? '' : 'text-muted'}`} 
          style={{ 
            padding: '0.75rem', 
            background: pathname === '/dashboard' ? 'var(--primary)' : 'transparent', 
            color: pathname === '/dashboard' ? 'white' : 'var(--muted)', 
            borderRadius: '0.5rem', 
            fontWeight: 500 
          }}
        >
          <LayoutDashboard size={20} /> Dashboard
        </Link>
        <Link 
          href="/citizens" 
          className={`flex items-center gap-4 ${pathname.startsWith('/citizens') ? '' : 'text-muted'}`} 
          style={{ 
            padding: '0.75rem', 
            background: pathname.startsWith('/citizens') ? 'var(--primary)' : 'transparent', 
            color: pathname.startsWith('/citizens') ? 'white' : 'var(--muted)', 
            borderRadius: '0.5rem', 
            fontWeight: 500 
          }}
        >
          <Users size={20} /> Citizens
        </Link>
        <Link 
          href="/settings" 
          className={`flex items-center gap-4 ${pathname.startsWith('/settings') ? '' : 'text-muted'}`} 
          style={{ 
            padding: '0.75rem', 
            background: pathname.startsWith('/settings') ? 'var(--primary)' : 'transparent', 
            color: pathname.startsWith('/settings') ? 'white' : 'var(--muted)', 
            borderRadius: '0.5rem', 
            fontWeight: 500 
          }}
        >
          <Settings size={20} /> Settings
        </Link>
      </nav>
      
      <div style={{ marginTop: 'auto' }}>
        <Link href="/" className="btn btn-primary" style={{ width: '100%', fontSize: '0.875rem', textAlign: 'center', display: 'block' }}>
          + New Application
        </Link>
      </div>
    </aside>
  );
}
