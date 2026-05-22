"use client";

import { useEffect, useState } from "react";
import { Application } from "@/types";
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  LineChart, Line, CartesianGrid, PieChart, Pie, Legend
} from "recharts";
import { 
  AlertTriangle, CheckCircle, Clock, ShieldAlert 
} from "lucide-react";
import { Sidebar } from "@/components/Sidebar";
import { X, Download } from "lucide-react";

export default function Dashboard() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Review Modal State
  const [reviewingApp, setReviewingApp] = useState<Application | null>(null);
  const [notes, setNotes] = useState("");
  const [newPriority, setNewPriority] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  
  // Filter State
  const [filterPriority, setFilterPriority] = useState<string>("All");

  const fetchApplications = () => {
    fetch("/api/applications")
      .then((res) => res.json())
      .then((data) => {
        setApplications(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchApplications();
      
    // Poll for new data every 5 seconds for a "live" feel
    const interval = setInterval(() => {
      fetchApplications();
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);

  const handleUpdateApp = async (status: string) => {
    if (!reviewingApp) return;
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/applications/${reviewingApp.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, adminNotes: notes, priority: newPriority }),
      });
      if (res.ok) {
        fetchApplications();
        setReviewingApp(null);
      } else {
        alert("Failed to update application.");
      }
    } catch (err) {
      console.error(err);
      alert("Error updating application.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDownloadCSV = () => {
    const resolved = applications.filter(a => a.status === 'Resolved');
    if (resolved.length === 0) {
      alert("No resolved cases to download.");
      return;
    }
    
    // Create CSV content
    const headers = ["ID", "Name", "Department", "Priority", "Summary", "Description", "Date Logged"]; 
    const csvRows = [headers.join(',')];
    
    resolved.forEach(app => {
      // Escape commas and quotes
      const escapeStr = (str: string) => `"${(str || '').replace(/"/g, '""')}"`;
      const row = [
        app.id,
        escapeStr(app.name),
        escapeStr(app.department),
        app.priority,
        escapeStr(app.summary),
        escapeStr(app.description),
        new Date(app.createdAt).toLocaleDateString()
      ];
      csvRows.push(row.join(','));
    });
    
    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'resolved_cases.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading AI Dashboard...</div>;
  }

  // Only show non-resolved cases in the active dashboard
  const activeApplications = applications.filter(a => 
    a.status !== 'Resolved' &&
    (filterPriority === 'All' || a.priority === filterPriority)
  );

  // Analytics Math
  const criticalCount = activeApplications.filter(a => a.priority === 'Critical').length;
  const highCount = activeApplications.filter(a => a.priority === 'High').length;
  const mediumCount = activeApplications.filter(a => a.priority === 'Medium').length;
  const lowCount = activeApplications.filter(a => a.priority === 'Low').length;

  const chartData = [
    { name: 'Critical', value: criticalCount, color: '#ef4444' },
    { name: 'High', value: highCount, color: '#f97316' },
    { name: 'Medium', value: mediumCount, color: '#eab308' },
    { name: 'Low', value: lowCount, color: '#10b981' },
  ];

  const deptCounts: Record<string, number> = {};
  activeApplications.forEach(app => {
    deptCounts[app.department] = (deptCounts[app.department] || 0) + 1;
  });
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
  const departmentData = Object.entries(deptCounts).map(([name, value], index) => ({
    name,
    value,
    color: COLORS[index % COLORS.length]
  }));

  const performanceData = [
    { time: '08:00', accuracy: 92, speed: 1.1, perplexity: 15.2 },
    { time: '10:00', accuracy: 94, speed: 1.2, perplexity: 14.5 },
    { time: '12:00', accuracy: 91, speed: 1.4, perplexity: 16.1 },
    { time: '14:00', accuracy: 95, speed: 1.0, perplexity: 13.8 },
    { time: '16:00', accuracy: 96, speed: 0.9, perplexity: 12.5 },
    { time: '18:00', accuracy: 98, speed: 1.1, perplexity: 11.2 },
  ];

  // Helper for priority badges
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
      {/* Sidebar Layout */}
      <Sidebar />

      {/* Main Content */}
      <main style={{ padding: '2rem', height: '100vh', overflowY: 'auto' }}>
        <header className="flex justify-between items-center" style={{ marginBottom: '2rem' }}>
          <div>
            <h1>Overview Dashboard</h1>
            <p className="text-muted">Live AI priority tracking across all departments.</p>
          </div>
          <div className="flex gap-4 items-center">
             <button 
               className="btn" 
               style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'white' }}
               onClick={handleDownloadCSV}
             >
               <Download size={16} /> Download Resolved
             </button>
             <div className="glass-card" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
               <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--low)', boxShadow: '0 0 10px var(--low)' }}></div>
               <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>AI Engine Active</span>
             </div>
          </div>
        </header>

        {/* Top Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          <div className="glass-card animate-fade-in delay-100" style={{ borderLeft: '4px solid var(--primary)' }}>
            <h3 className="text-muted" style={{ fontSize: '0.875rem', textTransform: 'uppercase' }}>Active Applications</h3>
            <p style={{ fontSize: '2.5rem', fontWeight: 700 }}>{activeApplications.length}</p>
          </div>
          <div className="glass-card animate-fade-in delay-200" style={{ borderLeft: '4px solid var(--critical)' }}>
            <h3 className="text-muted" style={{ fontSize: '0.875rem', textTransform: 'uppercase' }}>Critical Urgency</h3>
            <p style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--critical)' }}>{criticalCount}</p>
          </div>
          <div className="glass-card animate-fade-in delay-300" style={{ borderLeft: '4px solid var(--high)' }}>
            <h3 className="text-muted" style={{ fontSize: '0.875rem', textTransform: 'uppercase' }}>High Priority</h3>
            <p style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--high)' }}>{highCount}</p>
          </div>
          <div className="glass-card animate-fade-in delay-400" style={{ borderLeft: '4px solid #8b5cf6' }}>
            <h3 className="text-muted" style={{ fontSize: '0.875rem', textTransform: 'uppercase' }}>AI Processing Time</h3>
            <p style={{ fontSize: '2.5rem', fontWeight: 700, color: '#8b5cf6' }}>1.2s</p>
          </div>
        </div>

        {/* Charts Section */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
          
          {/* Chart Section */}
          <div className="glass-card animate-fade-in">
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Priority Distribution</h2>
            <div style={{ height: '300px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" stroke="var(--muted)" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '8px', color: 'white' }} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Model Performance Chart */}
          <div className="glass-card animate-fade-in delay-100">
            <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.25rem' }}>AI Model Evaluation</h2>
              <div className="flex gap-2">
                <div className="badge badge-low">94.8% Acc</div>
                <div className="badge" style={{ background: '#ec4899', color: 'white', border: 'none' }}>13.8 PPL</div>
              </div>
            </div>
            <div style={{ height: '300px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                  <XAxis dataKey="time" stroke="var(--muted)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis yAxisId="left" stroke="var(--muted)" fontSize={12} tickLine={false} axisLine={false} domain={[80, 100]} />
                  <YAxis yAxisId="right" orientation="right" stroke="var(--muted)" fontSize={12} tickLine={false} axisLine={false} domain={[0, 30]} />
                  <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '8px', color: 'white' }} />
                  <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '12px', color: 'var(--muted)' }} />
                  <Line yAxisId="left" name="Accuracy (%)" type="monotone" dataKey="accuracy" stroke="#8b5cf6" strokeWidth={3} dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
                  <Line yAxisId="right" name="Perplexity (PPL)" type="monotone" dataKey="perplexity" stroke="#ec4899" strokeWidth={3} dot={{ fill: '#ec4899', strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Department Distribution Chart */}
          <div className="glass-card animate-fade-in delay-200">
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Department Distribution</h2>
            <div style={{ height: '300px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={departmentData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {departmentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '8px', color: 'white' }} />
                  <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '12px', color: 'var(--muted)' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

        {/* AI Priority Queue Wrapper */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>

          {/* AI Priority Queue */}
          <div className="glass-card animate-fade-in delay-200" style={{ display: 'flex', flexDirection: 'column', height: '600px' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.25rem' }}>AI Priority Action Queue</h2>
              <select 
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'white', padding: '0.25rem 0.75rem', borderRadius: '0.25rem', cursor: 'pointer', outline: 'none' }}
              >
                <option value="All">All Priorities</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', overflowY: 'auto', flex: 1, paddingRight: '0.5rem' }}>
              {activeApplications.length === 0 ? (
                <p className="text-muted text-center" style={{ padding: '2rem 0' }}>No active applications.</p>
              ) : (
                // Sort applications by priority (Critical first)
                [...activeApplications].sort((a, b) => {
                  const p = { 'Critical': 4, 'High': 3, 'Medium': 2, 'Low': 1, 'Pending': 0 };
                  return p[b.priority] - p[a.priority];
                }).map(app => (
                  <div key={app.id} style={{ 
                    background: 'rgba(15, 23, 42, 0.4)', 
                    border: '1px solid var(--border)', 
                    borderRadius: '0.75rem', 
                    padding: '1rem',
                    borderLeft: `4px solid ${app.priority === 'Critical' ? 'var(--critical)' : app.priority === 'High' ? 'var(--high)' : app.priority === 'Medium' ? 'var(--medium)' : 'var(--low)'}`
                  }}>
                    <div className="flex justify-between items-center" style={{ marginBottom: '0.5rem' }}>
                      {getPriorityBadge(app.priority)}
                      <span className="text-muted" style={{ fontSize: '0.75rem' }}>{new Date(app.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </div>
                    <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>{app.summary}</h3>
                    <div className="flex justify-between items-center" style={{ marginTop: '0.75rem' }}>
                      <span style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>Dep: {app.department}</span>
                      <div className="flex gap-2 items-center">
                        <span className="badge badge-muted" style={{ fontSize: '0.7rem' }}>{app.status}</span>
                        <button 
                          style={{ background: 'var(--primary)', color: 'white', border: 'none', padding: '0.25rem 0.75rem', borderRadius: '0.25rem', fontSize: '0.75rem', cursor: 'pointer' }}
                          onClick={() => {
                            setReviewingApp(app);
                            setNotes(app.adminNotes || "");
                            setNewPriority(app.priority);
                          }}
                        >
                          Review
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          
        </div>

        {/* Review Modal */}
        {reviewingApp && (
          <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0, 0, 0, 0.7)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50
          }}>
            <div className="glass-card animate-fade-in" style={{ width: '100%', maxWidth: '600px', position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}>
              <button 
                style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}
                onClick={() => setReviewingApp(null)}
              >
                <X size={24} />
              </button>
              
              <div className="flex items-center gap-3" style={{ marginBottom: '1.5rem' }}>
                {getPriorityBadge(reviewingApp.priority)}
                <span className="badge badge-muted">{reviewingApp.status}</span>
              </div>
              
              <h2 style={{ marginBottom: '0.5rem' }}>{reviewingApp.summary}</h2>
              <p className="text-muted" style={{ marginBottom: '1.5rem', fontSize: '0.875rem' }}>
                Submitted by {reviewingApp.name} on {new Date(reviewingApp.createdAt).toLocaleString()}
              </p>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
                <div><strong className="text-muted">Email:</strong> {reviewingApp.email || 'N/A'}</div>
                <div><strong className="text-muted">Phone:</strong> {reviewingApp.phone || 'N/A'}</div>
                <div><strong className="text-muted">Location:</strong> {reviewingApp.location || 'N/A'}</div>
                {reviewingApp.documentUrl && (
                  <div style={{ gridColumn: 'span 2', marginTop: '0.5rem' }}>
                    <a href={reviewingApp.documentUrl} target="_blank" rel="noreferrer" className="btn" style={{ background: 'var(--primary)', color: 'white', padding: '0.5rem 1rem', display: 'inline-flex', fontSize: '0.875rem' }}>
                      <Download size={14} style={{ marginRight: '0.5rem' }} /> Download Attached Document
                    </a>
                  </div>
                )}
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Override Priority</label>
                  <select 
                    value={newPriority} 
                    onChange={(e) => setNewPriority(e.target.value)}
                    className="input"
                    style={{ padding: '0.5rem' }}
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>
              
              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '0.875rem', color: 'var(--muted)', marginBottom: '0.5rem' }}>Full Description</h3>
                <p>{reviewingApp.description}</p>
              </div>
              
              <div className="form-group" style={{ marginBottom: '2rem' }}>
                <label>Admin Notes</label>
                <textarea 
                  className="textarea" 
                  placeholder="Add internal notes about this case..." 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  style={{ minHeight: '100px' }}
                />
              </div>
              
              <div className="flex justify-between items-center" style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>Actions:</span>
                <div className="flex gap-3">
                  <button 
                    className="btn" 
                    style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--foreground)' }}
                    onClick={() => handleUpdateApp(reviewingApp.status)}
                    disabled={isUpdating}
                  >
                    Save Changes
                  </button>
                  {reviewingApp.status === 'Open' && (
                    <button 
                      className="btn" 
                      style={{ background: 'var(--medium)', color: 'black' }}
                      onClick={() => handleUpdateApp('In Progress')}
                      disabled={isUpdating}
                    >
                      Mark In Progress
                    </button>
                  )}
                  {reviewingApp.status !== 'Resolved' && (
                    <button 
                      className="btn btn-primary flex items-center gap-2" 
                      style={{ background: 'var(--low)' }}
                      onClick={() => handleUpdateApp('Resolved')}
                      disabled={isUpdating}
                    >
                      <CheckCircle size={16} /> Resolve Case
                    </button>
                  )}
                  {reviewingApp.status === 'Resolved' && (
                    <button 
                      className="btn" 
                      style={{ background: 'var(--card-bg)', border: '1px solid var(--border)' }}
                      onClick={() => handleUpdateApp('In Progress')}
                      disabled={isUpdating}
                    >
                      Re-open Case
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
