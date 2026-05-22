"use client";

import { useEffect, useState } from "react";
import { Citizen, Application } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { ArrowLeft, User, Mail, Phone, MapPin, Calendar, ShieldAlert, Clock, CheckCircle, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { use } from "react";
import { useRouter } from "next/navigation";

export default function CitizenDetail({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [citizen, setCitizen] = useState<Citizen | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch citizen details
    fetch(`/api/citizens/${resolvedParams.id}`)
      .then((res) => {
        if (!res.ok) throw new Error('Citizen not found');
        return res.json();
      })
      .then((data) => {
        setCitizen(data);
        
        // Fetch all applications and filter by citizen name for mock relation
        return fetch("/api/applications").then(res => res.json()).then(apps => {
          const userApps = apps.filter((a: Application) => a.name.toLowerCase() === data.name.toLowerCase());
          setApplications(userApps);
          setLoading(false);
        });
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [resolvedParams.id]);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this citizen? This action cannot be undone.")) return;
    
    try {
      const res = await fetch(`/api/citizens/${resolvedParams.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        router.push("/citizens");
      } else {
        alert("Failed to delete citizen.");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting citizen.");
    }
  };

  if (loading) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading Profile...</div>;
  }

  if (!citizen) {
    return (
      <div className="dashboard-grid">
        <Sidebar />
        <main style={{ padding: '2rem', height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <h2>Citizen Not Found</h2>
          <Link href="/citizens" className="btn btn-primary" style={{ marginTop: '1rem' }}>Return to Directory</Link>
        </main>
      </div>
    );
  }

  // Priority badge helper
  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'Critical': return <span className="badge badge-critical"><ShieldAlert size={12} style={{marginRight: '4px'}}/> CRITICAL (2 hr)</span>;
      case 'High': return <span className="badge badge-high"><AlertTriangle size={12} style={{marginRight: '4px'}}/> HIGH (24 hr)</span>;
      case 'Medium': return <span className="badge badge-medium"><Clock size={12} style={{marginRight: '4px'}}/> MEDIUM (48 hr)</span>;
      case 'Low': return <span className="badge badge-low"><CheckCircle size={12} style={{marginRight: '4px'}}/> LOW (1 week)</span>;
      default: return <span className="badge">UNKNOWN</span>;
    }
  };

  return (
    <div className="dashboard-grid">
      <Sidebar />

      <main style={{ padding: '2rem', height: '100vh', overflowY: 'auto' }}>
        <header style={{ marginBottom: '2rem' }}>
          <Link href="/citizens" className="text-muted flex items-center gap-2 hover:text-white" style={{ display: 'inline-flex', marginBottom: '1rem', textDecoration: 'none' }}>
            <ArrowLeft size={16} /> Back to Directory
          </Link>
          <div className="flex justify-between items-end">
            <div>
              <h1 className="flex items-center gap-3">
                {citizen.name}
                <span className={`badge badge-${citizen.status === 'Active' ? 'low' : 'muted'}`} style={{ fontSize: '0.75rem', verticalAlign: 'middle' }}>
                  {citizen.status}
                </span>
              </h1>
              <p className="text-muted">Citizen Profile & Application History</p>
            </div>
            <div className="flex gap-2">
              <button className="btn" style={{ background: 'transparent', border: '1px solid var(--border)', color: 'white' }}>
                Edit Profile
              </button>
              <button className="btn" style={{ background: 'var(--critical)', color: 'white', border: 'none' }} onClick={handleDelete}>
                Delete Profile
              </button>
            </div>
          </div>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem' }}>
          
          {/* Profile Card */}
          <div className="glass-card animate-fade-in">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '2rem', textAlign: 'center' }}>
              <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--card-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                <User size={40} color="var(--muted)" />
              </div>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>{citizen.name}</h2>
              <p className="text-muted">Citizen ID: {citizen.id}</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="flex items-center gap-3">
                <div style={{ width: '32px', height: '32px', borderRadius: '0.5rem', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Mail size={16} color="var(--primary)" />
                </div>
                <div>
                  <p className="text-muted" style={{ fontSize: '0.75rem' }}>Email</p>
                  <p>{citizen.email}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div style={{ width: '32px', height: '32px', borderRadius: '0.5rem', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Phone size={16} color="var(--primary)" />
                </div>
                <div>
                  <p className="text-muted" style={{ fontSize: '0.75rem' }}>Phone</p>
                  <p>{citizen.phone || 'N/A'}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div style={{ width: '32px', height: '32px', borderRadius: '0.5rem', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <MapPin size={16} color="var(--primary)" />
                </div>
                <div>
                  <p className="text-muted" style={{ fontSize: '0.75rem' }}>Location</p>
                  <p>{citizen.location || 'N/A'}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div style={{ width: '32px', height: '32px', borderRadius: '0.5rem', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Calendar size={16} color="var(--primary)" />
                </div>
                <div>
                  <p className="text-muted" style={{ fontSize: '0.75rem' }}>Registered</p>
                  <p>{new Date(citizen.registeredAt).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Application History */}
          <div className="glass-card animate-fade-in delay-100" style={{ display: 'flex', flexDirection: 'column' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Application History</h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1 }}>
              {applications.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--muted)', background: 'rgba(0,0,0,0.2)', borderRadius: '0.5rem' }}>
                  <p>No applications found for this citizen.</p>
                </div>
              ) : (
                applications.map(app => (
                  <div key={app.id} style={{ 
                    background: 'rgba(15, 23, 42, 0.4)', 
                    border: '1px solid var(--border)', 
                    borderRadius: '0.75rem', 
                    padding: '1rem',
                    borderLeft: `4px solid ${app.priority === 'Critical' ? 'var(--critical)' : app.priority === 'High' ? 'var(--high)' : app.priority === 'Medium' ? 'var(--medium)' : 'var(--low)'}`
                  }}>
                    <div className="flex justify-between items-center" style={{ marginBottom: '0.5rem' }}>
                      {getPriorityBadge(app.priority)}
                      <span className="text-muted" style={{ fontSize: '0.75rem' }}>{new Date(app.createdAt).toLocaleDateString()} at {new Date(app.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </div>
                    <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>{app.summary}</h3>
                    <p className="text-muted" style={{ fontSize: '0.875rem', marginBottom: '0.75rem' }}>{app.description}</p>
                    <div className="flex justify-between items-center" style={{ marginTop: '0.75rem', borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
                      <span style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>Department: <strong style={{color: 'white'}}>{app.department}</strong></span>
                      <span className="badge badge-muted">{app.status}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          
        </div>
      </main>
    </div>
  );
}
