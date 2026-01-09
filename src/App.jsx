import { useState, useEffect } from "react";
import { supabase } from "./supabaseClient";
import "./App.css";

function App() {
  const [user, setUser] = useState(null);
  const [activePage, setActivePage] = useState("dashboard");
  const [position, setPosition] = useState("");
  const [status, setStatus] = useState("Applied");
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchApplications(session.user.id);
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchApplications(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchApplications = async (userId) => {
    const { data } = await supabase
      .from("applications")
      .select("*")
      .eq("user_id", userId);
    setApplications(data || []);
  };

  const addApplication = async () => {
    if (!position) return alert("Position required");

    await supabase.from("applications").insert([
      {
        position,
        status,
        user_id: user.id,
      },
    ]);

    setPosition("");
    fetchApplications(user.id);
    setActivePage("applications");
  };

  const deleteApplication = async (id) => {
    await supabase.from("applications").delete().eq("id", id);
    fetchApplications(user.id);
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", backgroundColor: "var(--bg)" }}>
        <div style={{ color: "var(--primary)", fontWeight: "800", fontSize: "1.25rem", letterSpacing: "-0.025em" }}>
          LOADING TRACKIT...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", backgroundColor: "var(--bg)" }}>
        <div className="card" style={{ width: "100%", maxWidth: "420px", textAlign: "center", padding: "48px" }}>
          <div style={{ fontSize: "4rem", marginBottom: "24px" }}>🌸</div>
          <h2 style={{ marginBottom: "12px" }}>Welcome to TrackIt</h2>
          <p style={{ color: "var(--text-light)", marginBottom: "32px", fontSize: "1.125rem" }}>
            The most elegant way to track your career journey.
          </p>
          <button className="btn btn-primary" style={{ width: "100%", padding: "14px" }} onClick={() => window.location.reload()}>
            Sign In to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: "dashboard", label: "Overview", icon: "✨" },
    { id: "applications", label: "My Applications", icon: "📋" },
    { id: "add", label: "New Opportunity", icon: "💖" },
    { id: "detail", label: "Application Details", icon: "🌸" },
    { id: "companies", label: "Target Companies", icon: "🏢" },
    { id: "status", label: "Pipeline Status", icon: "📊" },
    { id: "notes", label: "Interview Notes", icon: "📝" },
    { id: "calendar", label: "Schedule", icon: "📅" },
    { id: "profile", label: "My Profile", icon: "👤" },
    { id: "settings", label: "Preferences", icon: "⚙️" },
  ];

  const getStatusBadgeClass = (status) => {
    switch (status.toLowerCase()) {
      case "applied": return "badge-applied";
      case "interview": return "badge-interview";
      case "accepted": return "badge-accepted";
      case "rejected": return "badge-rejected";
      default: return "";
    }
  };

  return (
    <div className="app-layout">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="avatar" style={{ background: "white", color: "var(--primary)" }}>🌸</div>
          <span>TrackIt</span>
        </div>
        
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activePage === item.id ? "active" : ""}`}
              onClick={() => setActivePage(item.id)}
            >
              <span style={{ fontSize: "1.1rem" }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="nav-item" onClick={logout} style={{ color: "#f9a8d4" }}>
            <span style={{ opacity: 0.8 }}>🚪</span> Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">
        <header className="header">
          <div className="user-profile">
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: "0.875rem", fontWeight: "700", color: "#1f2937" }}>
                {user.email.split("@")[0].charAt(0).toUpperCase() + user.email.split("@")[0].slice(1)}
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--primary)", fontWeight: "600" }}>Premium Candidate</div>
            </div>
            <div className="avatar">{user.email[0].toUpperCase()}</div>
          </div>
        </header>

        <div className="content-area">
          {activePage === "dashboard" && (
            <div>
              <div className="card-header">
                <div>
                  <h2 style={{ marginBottom: "4px" }}>Daily Overview</h2>
                  <p style={{ color: "var(--text-light)", margin: 0 }}>You're making amazing progress this week!</p>
                </div>
              </div>
              
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-label">Total Applied</div>
                  <div className="stat-value">{applications.length}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Interviews Set</div>
                  <div className="stat-value">{applications.filter(a => a.status === "Interview").length}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Dream Offers</div>
                  <div className="stat-value">{applications.filter(a => a.status === "Accepted").length}</div>
                </div>
              </div>

              <div className="card" style={{ background: "linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%)", border: "none" }}>
                <h3 className="card-title" style={{ color: "#9d174d", marginBottom: "12px" }}>Pro Tip of the Day ✨</h3>
                <p style={{ color: "#be185d", margin: 0, fontWeight: "500", lineHeight: "1.6" }}>
                  Following up within 24 hours of an interview increases your chances of success by 30%. 
                  Don't forget to send those thank-you notes!
                </p>
              </div>
            </div>
          )}

          {activePage === "applications" && (
            <div>
              <div className="card-header">
                <h2>Active Pipeline</h2>
                <button className="btn btn-primary" onClick={() => setActivePage("add")}>+ Add New Role</button>
              </div>
              <div className="card" style={{ padding: 0, overflow: "hidden" }}>
                <div className="table-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Role & Company</th>
                        <th>Current Status</th>
                        <th style={{ textAlign: "right" }}>Manage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {applications.length === 0 && (
                        <tr>
                          <td colSpan="3" style={{ textAlign: "center", padding: "60px" }}>
                            <div style={{ fontSize: "2.5rem", marginBottom: "16px" }}>📝</div>
                            <div style={{ color: "var(--text-light)", fontWeight: "600" }}>Your pipeline is currently empty.</div>
                            <button className="btn btn-primary" style={{ marginTop: "16px" }} onClick={() => setActivePage("add")}>Start Your Journey</button>
                          </td>
                        </tr>
                      )}
                      {applications.map((app) => (
                        <tr key={app.id}>
                          <td>
                            <div style={{ fontWeight: "700", color: "#111827" }}>{app.position}</div>
                            <div style={{ fontSize: "0.8rem", color: "var(--text-light)" }}>Tech Industry • Full-time</div>
                          </td>
                          <td>
                            <span className={`badge ${getStatusBadgeClass(app.status)}`}>
                              {app.status}
                            </span>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <button className="btn btn-outline-danger" onClick={() => deleteApplication(app.id)}>
                              Archive
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activePage === "add" && (
            <div style={{ maxWidth: "540px", margin: "0 auto" }}>
              <div style={{ textAlign: "center", marginBottom: "32px" }}>
                <h2 style={{ marginBottom: "8px" }}>Track New Opportunity</h2>
                <p style={{ color: "var(--text-light)" }}>Add the details of your next big career move.</p>
              </div>
              <div className="card">
                <div style={{ marginBottom: "24px" }}>
                  <label className="form-label">Position & Company Name</label>
                  <input
                    className="input"
                    placeholder="e.g. Product Designer at RoseTech"
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                  />
                </div>
                <div style={{ marginBottom: "32px" }}>
                  <label className="form-label">Current Stage</label>
                  <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option>Applied</option>
                    <option>Interview</option>
                    <option>Accepted</option>
                    <option>Rejected</option>
                  </select>
                </div>
                <button className="btn btn-primary" style={{ width: "100%", padding: "14px" }} onClick={addApplication}>
                  Confirm & Save Role
                </button>
              </div>
            </div>
          )}

          {/* Realistic Demo Content for Placeholder Screens */}
          {activePage === "detail" && (
            <div style={{ maxWidth: "800px" }}>
              <div className="card-header">
                <h2>Application Deep-Dive</h2>
                <span className="badge badge-interview">In Progress</span>
              </div>
              <div className="card">
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "32px" }}>
                  <div>
                    <h4 style={{ margin: "0 0 12px 0", color: "var(--primary)" }}>Role Overview</h4>
                    <p style={{ margin: "0 0 8px 0", fontWeight: "700" }}>Senior UX Engineer</p>
                    <p style={{ margin: 0, color: "var(--text-light)", fontSize: "0.9rem" }}>PinkPixel Studios • San Francisco, CA (Remote)</p>
                    <p style={{ marginTop: "16px", fontSize: "0.875rem", lineHeight: "1.6" }}>
                      Leading the design system initiative for the next generation of creative tools. 
                      Focusing on React-based component libraries and accessibility.
                    </p>
                  </div>
                  <div style={{ padding: "20px", background: "var(--primary-light)", borderRadius: "12px" }}>
                    <h4 style={{ margin: "0 0 12px 0", color: "var(--primary)" }}>Salary & Benefits</h4>
                    <div style={{ fontSize: "1.25rem", fontWeight: "800", marginBottom: "8px" }}>$145k - $170k</div>
                    <ul style={{ margin: 0, padding: "0 0 0 20px", fontSize: "0.8rem", color: "var(--text-light)" }}>
                      <li>Full health/dental coverage</li>
                      <li>Unlimited PTO policy</li>
                      <li>$5k annual learning budget</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activePage === "companies" && (
            <div>
              <h2>Dream Company Watchlist</h2>
              <div className="stats-grid">
                {[
                  { name: "RoseGold Tech", industry: "FinTech", status: "Hiring", icon: "✨" },
                  { name: "Bloom AI", industry: "Artificial Intelligence", status: "Watching", icon: "🌸" },
                  { name: "Petal Soft", industry: "Cloud Computing", status: "Applied", icon: "💎" },
                ].map((co, idx) => (
                  <div key={idx} className="stat-card" style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "2.5rem", marginBottom: "12px" }}>{co.icon}</div>
                    <h3 style={{ margin: "0 0 4px 0", fontSize: "1.1rem" }}>{co.name}</h3>
                    <div style={{ color: "var(--text-light)", fontSize: "0.8rem", marginBottom: "16px" }}>{co.industry}</div>
                    <span className={`badge ${co.status === "Applied" ? "badge-accepted" : "badge-applied"}`}>{co.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activePage === "status" && (
            <div style={{ maxWidth: "700px" }}>
              <h2>Your Career Pipeline</h2>
              <div className="card">
                {[
                  { stage: "Initial Outreach", count: 42, color: "#f9a8d4" },
                  { stage: "Recruiter Screen", count: 12, color: "#f472b6" },
                  { stage: "Technical Interview", count: 5, color: "#db2777" },
                  { stage: "Final Round", count: 2, color: "#9d174d" },
                  { stage: "Offer Extended", count: 1, color: "#831843" },
                ].map((s, idx) => (
                  <div key={idx} style={{ marginBottom: "20px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontWeight: "600" }}>
                      <span>{s.stage}</span>
                      <span>{s.count} candidates</span>
                    </div>
                    <div style={{ width: "100%", height: "12px", background: "#f3f4f6", borderRadius: "6px", overflow: "hidden" }}>
                      <div style={{ width: `${(s.count / 42) * 100}%`, height: "100%", background: s.color }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activePage === "notes" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
              <div className="card">
                <h3 className="card-title" style={{ marginBottom: "16px" }}>Interview Prep: Bloom AI</h3>
                <ul style={{ padding: "0 0 0 20px", color: "var(--text-light)", fontSize: "0.9rem", lineHeight: "1.8" }}>
                  <li>Mention my experience with React 18 Concurrent mode</li>
                  <li>Prepare the "Star" response for the conflict resolution question</li>
                  <li>Ask about their long-term vision for Generative UI</li>
                  <li>Verify if the role is hybrid or 100% remote</li>
                </ul>
              </div>
              <div className="card">
                <h3 className="card-title" style={{ marginBottom: "16px" }}>Post-Interview Reflection</h3>
                <p style={{ color: "var(--text-light)", fontSize: "0.9rem", fontStyle: "italic", lineHeight: "1.6" }}>
                  "The technical round at RoseGold was tougher than expected. I need to brush up on my system design 
                  patterns, specifically around real-time data streaming and WebSockets. The team seemed great though!"
                </p>
              </div>
            </div>
          )}

          {activePage === "calendar" && (
            <div>
              <div className="card-header">
                <h2>Upcoming Schedule</h2>
                <div style={{ fontWeight: "700", color: "var(--primary)" }}>January 2026</div>
              </div>
              <div className="stats-grid">
                {[
                  { date: "JAN 12", event: "Technical Screen", company: "Bloom AI", time: "10:30 AM" },
                  { date: "JAN 15", event: "Coffee Chat", company: "Petal Soft", time: "2:00 PM" },
                  { date: "JAN 21", event: "Final Panel", company: "RoseGold", time: "1:00 PM" },
                ].map((ev, idx) => (
                  <div key={idx} className="card" style={{ padding: "20px", marginBottom: 0, textAlign: "center", borderTop: "4px solid var(--primary)" }}>
                    <div style={{ fontWeight: "800", color: "var(--primary)", fontSize: "1.1rem" }}>{ev.date}</div>
                    <div style={{ fontWeight: "700", margin: "8px 0" }}>{ev.event}</div>
                    <div style={{ color: "var(--text-light)", fontSize: "0.85rem" }}>{ev.company} • {ev.time}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activePage === "profile" && (
            <div style={{ maxWidth: "600px" }}>
              <h2>Professional Profile</h2>
              <div className="card" style={{ textAlign: "center" }}>
                <div className="avatar" style={{ width: "80px", height: "80px", margin: "0 auto 20px", fontSize: "2rem" }}>
                  {user.email[0].toUpperCase()}
                </div>
                <h3 style={{ margin: "0 0 8px 0" }}>{user.email.split("@")[0].charAt(0).toUpperCase() + user.email.split("@")[0].slice(1)}</h3>
                <p style={{ color: "var(--text-light)", margin: "0 0 24px 0" }}>Aspiring UI/UX Engineer | React Enthusiast</p>
                
                <div style={{ textAlign: "left", borderTop: "1px solid var(--border)", paddingTop: "24px" }}>
                  <h4 style={{ color: "var(--primary)", marginBottom: "12px" }}>Career Goals</h4>
                  <p style={{ fontSize: "0.9rem", lineHeight: "1.6", color: "var(--text-light)" }}>
                    I am focused on building beautiful, accessible user interfaces that make a difference. 
                    Currently seeking an internship or junior role where I can contribute to a design-driven tech team.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activePage === "settings" && (
            <div style={{ maxWidth: "600px" }}>
              <h2>Platform Settings</h2>
              <div className="card">
                <div style={{ opacity: 0.6, pointerEvents: "none" }}>
                  <div style={{ marginBottom: "24px" }}>
                    <label className="form-label">Email Notifications</label>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <div style={{ width: "40px", height: "20px", background: "var(--primary)", borderRadius: "10px" }}></div>
                      <span style={{ fontSize: "0.9rem" }}>Daily summary enabled</span>
                    </div>
                  </div>
                  <div style={{ marginBottom: "24px" }}>
                    <label className="form-label">Privacy Mode</label>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <div style={{ width: "40px", height: "20px", background: "#d1d5db", borderRadius: "10px" }}></div>
                      <span style={{ fontSize: "0.9rem" }}>Profile visibility: Private</span>
                    </div>
                  </div>
                </div>
                <div style={{ background: "var(--primary-light)", padding: "16px", borderRadius: "12px", border: "1px dashed var(--primary)" }}>
                  <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--primary)", fontWeight: "600", textAlign: "center" }}>
                    Settings are currently read-only in this demo environment.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
