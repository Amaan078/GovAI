"use client";

import { useEffect, useState, useRef } from "react";
import { Citizen } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { Users, UserPlus, Search, X, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

export default function CitizensPage() {
  const [citizens, setCitizens] = useState<Citizen[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  // Form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    fetch("/api/citizens")
      .then((res) => res.json())
      .then((data) => {
        setCitizens(data);
        setLoading(false);
      });
  }, []);

  const handleAddCitizen = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const res = await fetch("/api/citizens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, location }),
      });
      
      if (res.ok) {
        const newCitizen = await res.json();
        setCitizens([newCitizen, ...citizens]);
        setShowModal(false);
        // Reset form
        setName("");
        setEmail("");
        setPhone("");
        setLocation("");
      } else {
        alert("Failed to add citizen.");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n');
      const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
      
      const newCitizens = [];
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const values = line.split(',');
        const citizen: any = {};
        headers.forEach((header, index) => {
          if (values[index]) {
            citizen[header] = values[index].trim();
          }
        });
        newCitizens.push(citizen);
      }

      try {
        const res = await fetch("/api/citizens/bulk", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newCitizens),
        });
        
        if (res.ok) {
          const result = await res.json();
          alert(result.message);
          // Refresh list
          fetch("/api/citizens")
            .then((res) => res.json())
            .then((data) => setCitizens(data));
        } else {
          alert("Failed to upload CSV.");
        }
      } catch (err) {
        console.error(err);
        alert("An error occurred during upload.");
      } finally {
        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  const filteredCitizens = citizens.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.email.toLowerCase().includes(searchQuery.toLowerCase())
  ).sort((a, b) => {
    if (a.status === 'Active' && b.status !== 'Active') return -1;
    if (a.status !== 'Active' && b.status === 'Active') return 1;
    return 0;
  });

  const activeCount = citizens.filter(c => c.status === 'Active').length;

  const locationCounts: Record<string, number> = {};
  citizens.forEach(c => {
    locationCounts[c.location] = (locationCounts[c.location] || 0) + 1;
  });
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f43f5e', '#84cc16'];
  const locationData = Object.entries(locationCounts).map(([name, value], index) => ({
    name,
    value,
    color: COLORS[index % COLORS.length]
  }));

  if (loading) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading Citizens...</div>;
  }

  return (
    <div className="dashboard-grid">
      <Sidebar />

      <main style={{ padding: '2rem', height: '100vh', overflowY: 'auto', position: 'relative' }}>
        <header className="flex justify-between items-center" style={{ marginBottom: '2rem' }}>
          <div>
            <h1>Citizens Directory</h1>
            <p className="text-muted">Manage registered citizens and their details.</p>
          </div>
          <div className="flex gap-4">
            <input 
              type="file" 
              accept=".csv" 
              style={{ display: 'none' }} 
              ref={fileInputRef}
              onChange={handleFileUpload}
            />
            <button 
              className="btn" 
              style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'white' }} 
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
            >
              <Upload size={18} /> {isUploading ? "Uploading..." : "Upload CSV"}
            </button>
            <button 
              className="btn btn-primary flex items-center gap-2" 
              onClick={() => setShowModal(true)}
            >
              <UserPlus size={18} /> Add Citizen
            </button>
          </div>
        </header>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
          <div className="glass-card animate-fade-in delay-100" style={{ borderLeft: '4px solid var(--primary)' }}>
            <h3 className="text-muted" style={{ fontSize: '0.875rem', textTransform: 'uppercase' }}>Total Citizens</h3>
            <p style={{ fontSize: '2.5rem', fontWeight: 700 }}>{citizens.length}</p>
          </div>
          <div className="glass-card animate-fade-in delay-200" style={{ borderLeft: '4px solid var(--low)' }}>
            <h3 className="text-muted" style={{ fontSize: '0.875rem', textTransform: 'uppercase' }}>Active Citizens</h3>
            <p style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--low)' }}>{activeCount}</p>
          </div>
        </div>

        {/* Location Distribution */}
        <div className="glass-card animate-fade-in delay-300" style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Area Distribution</h2>
          <div style={{ height: '300px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={locationData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {locationData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '8px', color: 'white' }} />
                <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '12px', color: 'var(--muted)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Directory List */}
        <div className="glass-card animate-fade-in delay-300">
          <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Users size={20} /> Directory
            </h2>
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
              <input 
                type="text" 
                placeholder="Search citizens..." 
                className="input"
                style={{ paddingLeft: '2.5rem', width: '250px' }}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--muted)' }}>
                  <th style={{ padding: '1rem', fontWeight: 500 }}>Name</th>
                  <th style={{ padding: '1rem', fontWeight: 500 }}>Email</th>
                  <th style={{ padding: '1rem', fontWeight: 500 }}>Location</th>
                  <th style={{ padding: '1rem', fontWeight: 500 }}>Status</th>
                  <th style={{ padding: '1rem', fontWeight: 500 }}>Registered</th>
                </tr>
              </thead>
              <tbody>
                {filteredCitizens.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: 'var(--muted)' }}>
                      No citizens found.
                    </td>
                  </tr>
                ) : (
                  filteredCitizens.map(citizen => (
                    <tr 
                      key={citizen.id} 
                      style={{ borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: 'background 0.2s' }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      onClick={() => router.push(`/citizens/${citizen.id}`)}
                    >
                      <td style={{ padding: '1rem', fontWeight: 500 }}>{citizen.name}</td>
                      <td style={{ padding: '1rem', color: 'var(--muted)' }}>{citizen.email}</td>
                      <td style={{ padding: '1rem', color: 'var(--muted)' }}>{citizen.location}</td>
                      <td style={{ padding: '1rem' }}>
                        <span className={`badge badge-${citizen.status === 'Active' ? 'low' : 'muted'}`}>
                          {citizen.status}
                        </span>
                      </td>
                      <td style={{ padding: '1rem', color: 'var(--muted)' }}>
                        {new Date(citizen.registeredAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add Citizen Modal */}
        {showModal && (
          <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0, 0, 0, 0.7)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50
          }}>
            <div className="glass-card animate-fade-in" style={{ width: '100%', maxWidth: '500px', position: 'relative' }}>
              <button 
                style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}
                onClick={() => setShowModal(false)}
              >
                <X size={24} />
              </button>
              
              <h2 style={{ marginBottom: '1.5rem' }}>Add New Citizen</h2>
              
              <form onSubmit={handleAddCitizen}>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label>Full Name</label>
                  <input type="text" className="input" required value={name} onChange={e => setName(e.target.value)} />
                </div>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label>Email Address</label>
                  <input type="email" className="input" required value={email} onChange={e => setEmail(e.target.value)} />
                </div>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label>Phone Number</label>
                  <input type="tel" className="input" value={phone} onChange={e => setPhone(e.target.value)} />
                </div>
                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                  <label>Location / Address</label>
                  <input type="text" className="input" value={location} onChange={e => setLocation(e.target.value)} />
                </div>
                
                <div className="flex justify-end gap-4">
                  <button type="button" className="btn" style={{ background: 'transparent', border: '1px solid var(--border)' }} onClick={() => setShowModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                    {isSubmitting ? "Adding..." : "Add Citizen"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
