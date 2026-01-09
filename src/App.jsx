import { useState, useEffect } from "react";
import { supabase } from "./supabaseClient";
import "./App.css";

// Realistic Mock Data (Presentational Only)
const MOCK_COMPANIES = [
  { id: 1, name: "RoseTech Solutions", industry: "SaaS", status: "Active Hiring", location: "Remote" },
  { id: 2, name: "Petal AI", industry: "Artificial Intelligence", status: "Dream Company", location: "San Francisco" },
  { id: 3, name: "Bloom Ventures", industry: "Venture Capital", status: "Networking", location: "New York" },
  { id: 4, name: "PinkPixel Studios", industry: "Design Agency", status: "Applied", location: "London" },
];

const MOCK_NOTES = [
  { id: 1, title: "Interview Prep: RoseTech", content: "Focus on React performance, hooks, and clean code principles. Mention current tracker project." },
  { id: 2, title: "Networking Tip", content: "Reach out to the lead designer at Petal AI on LinkedIn. Ask about their component library." },
  { id: 3, title: "Portfolio Update", content: "Add the new Job Tracker project to the front page. Highlight the pink SaaS theme." },
];

const MOCK_SCHEDULE = [
  { id: 1, date: "Jan 12", event: "RoseTech 1st Round", time: "10:30 AM", type: "Technical" },
  { id: 2, date: "Jan 15", event: "Petal AI Coffee Chat", time: "2:00 PM", type: "Networking" },
  { id: 3, date: "Jan 18", event: "Bloom Ventures Panel", time: "11:00 AM", type: "Behavioral" },
];

const MOCK_PIPELINE = [
  { stage: "Applied", count: 24, description: "Initial applications sent out" },
  { stage: "First Interview", count: 8, description: "Recruiter and technical screens" },
  { stage: "Final Round", count: 3, description: "On-site or panel interviews" },
  { stage: "Offers", count: 1, description: "Successful placements" },
];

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
                {MOCK_COMPANIES.map((co) => (
                  <div key={co.id} className="stat-card" style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "2.5rem", marginBottom: "12px" }}>🏢</div>
                    <h3 style={{ margin: "0 0 4px 0", fontSize: "1.1rem" }}>{co.name}</h3>
                    <div style={{ color: "var(--text-light)", fontSize: "0.8rem", marginBottom: "16px" }}>{co.industry} • {co.location}</div>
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
                {MOCK_PIPELINE.map((s, idx) => (
                  <div key={idx} style={{ marginBottom: "20px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontWeight: "600" }}>
                      <span>{s.stage}</span>
                      <span style={{ color: "var(--primary)" }}>{s.count} candidates</span>
                    </div>
                    <p style={{ fontSize: "0.8rem", color: "var(--text-light)", margin: "0 0 8px 0" }}>{s.description}</p>
                    <div style={{ width: "100%", height: "12px", background: "#f3f4f6", borderRadius: "6px", overflow: "hidden" }}>
                      <div style={{ width: `${(s.count / 24) * 100}%`, height: "100%", background: "var(--primary)" }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activePage === "notes" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
              {MOCK_NOTES.map((note) => (
                <div key={note.id} className="card">
                  <h3 className="card-title" style={{ marginBottom: "16px", color: "var(--primary)" }}>{note.title}</h3>
                  <p style={{ color: "var(--text-light)", fontSize: "0.9rem", lineHeight: "1.6" }}>{note.content}</p>
                </div>
              ))}
            </div>
          )}

          {activePage === "calendar" && (
            <div>
              <div className="card-header">
                <h2>Upcoming Schedule</h2>
                <div style={{ fontWeight: "700", color: "var(--primary)" }}>January 2026</div>
              </div>
              <div className="stats-grid">
                {MOCK_SCHEDULE.map((ev) => (
                  <div key={ev.id} className="card" style={{ padding: "20px", marginBottom: 0, textAlign: "center", borderTop: "4px solid var(--primary)" }}>
                    <div style={{ fontWeight: "800", color: "var(--primary)", fontSize: "1.1rem" }}>{ev.date}</div>
                    <div style={{ fontWeight: "700", margin: "8px 0" }}>{ev.event}</div>
                    <div style={{ color: "var(--text-light)", fontSize: "0.85rem" }}>{ev.company} • {ev.time}</div>
                    <div style={{ marginTop: "8px" }}><span className="badge badge-applied">{ev.type}</span></div>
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
                  <h4 style={{ color: "var(--primary)", marginBottom: "12px" }}>Career Summary</h4>
                  <p style={{ fontSize: "0.9rem", lineHeight: "1.6", color: "var(--text-light)" }}>
                    Highly motivated student with a passion for designing beautiful, user-centric interfaces. 
                    Expertise in React, CSS architecture, and SaaS product design. 
                    Currently tracking {applications.length} opportunities with a goal to secure a summer internship.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activePage === "settings" && (
            <div style={{ maxWidth: "600px" }}>
              <h2>Platform Settings</h2>
              <div className="card">
                <div style={{ opacity: 0.6 }}>
                  <div style={{ marginBottom: "24px" }}>
                    <label className="form-label">Email Notifications</label>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <div style={{ width: "40px", height: "20px", background: "var(--primary)", borderRadius: "10px" }}></div>
                      <span style={{ fontSize: "0.9rem" }}>Daily digest enabled</span>
                    </div>
                  </div>
                  <div style={{ marginBottom: "24px" }}>
                    <label className="form-label">Theme Preference</label>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <span style={{ fontSize: "0.9rem" }}>Pink SaaS (Default)</span>
                    </div>
                  </div>
                </div>
                <div style={{ background: "var(--primary-light)", padding: "16px", borderRadius: "12px", border: "1px dashed var(--primary)" }}>
                  <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--primary)", fontWeight: "600", textAlign: "center" }}>
                    These preferences are hardcoded for this demo version.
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
