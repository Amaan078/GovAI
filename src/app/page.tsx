"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      formData.append("phone", phone);
      formData.append("location", location);
      formData.append("description", description);
      if (file) {
        formData.append("document", file);
      }

      const res = await fetch("/api/applications", {
        method: "POST",
        body: formData,
      });
      
      if (res.ok) {
        setSuccess(true);
        setName("");
        setEmail("");
        setPhone("");
        setLocation("");
        setDescription("");
        setFile(null);
      } else {
        alert("Failed to submit application.");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      
      <div className="glass-card animate-fade-in" style={{ maxWidth: '600px', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: 'var(--foreground)' }}>Gov AI Portal</h1>
          <p className="text-muted">Submit your application or grievance here. Our AI system will prioritize it automatically.</p>
        </div>

        {success ? (
          <div style={{ textAlign: 'center', padding: '2rem 0' }} className="animate-fade-in">
            <div style={{ width: '64px', height: '64px', background: 'var(--low)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', color: 'white', fontSize: '2rem' }}>
              ✓
            </div>
            <h2>Application Submitted!</h2>
            <p className="text-muted" style={{ marginTop: '0.5rem', marginBottom: '2rem' }}>Your application has been analyzed by AI and prioritized correctly.</p>
            <div className="flex gap-4 justify-center">
              <button className="btn btn-primary" onClick={() => setSuccess(false)}>Submit Another</button>
              <button className="btn" style={{ background: 'var(--card-border)' }} onClick={() => router.push('/dashboard')}>View Admin Dashboard</button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group delay-100 animate-fade-in">
              <label htmlFor="name">Full Name</label>
              <input 
                id="name"
                type="text" 
                className="input" 
                placeholder="John Doe" 
                required 
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
              <div className="form-group delay-100 animate-fade-in">
                <label htmlFor="email">Email Address</label>
                <input 
                  id="email"
                  type="email" 
                  className="input" 
                  placeholder="john@example.com" 
                  required 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group delay-100 animate-fade-in">
                <label htmlFor="phone">Phone Number</label>
                <input 
                  id="phone"
                  type="tel" 
                  className="input" 
                  placeholder="+91 98765 43210" 
                  required 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="form-group delay-100 animate-fade-in">
                <label htmlFor="location">Location / Address</label>
                <input 
                  id="location"
                  type="text" 
                  className="input" 
                  placeholder="City, District, or PIN" 
                  required 
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>
            
            <div className="form-group delay-200 animate-fade-in">
              <label htmlFor="description">Issue Description</label>
              <textarea 
                id="description"
                className="textarea" 
                placeholder="Please describe your application or grievance in detail..." 
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="form-group delay-200 animate-fade-in">
              <label htmlFor="document">Supporting Document (Optional)</label>
              <input 
                id="document"
                type="file" 
                className="input" 
                accept="image/*,.pdf,.doc,.docx"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setFile(e.target.files[0]);
                  }
                }}
                style={{ padding: '0.5rem' }}
              />
            </div>
            
            <div className="delay-300 animate-fade-in" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
              <a href="/dashboard" style={{ fontSize: '0.875rem', color: 'var(--primary)' }}>Go to Admin Dashboard &rarr;</a>
              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isSubmitting ? "Processing with AI..." : "Submit Application"}
              </button>
            </div>
          </form>
        )}
      </div>

    </main>
  );
}
