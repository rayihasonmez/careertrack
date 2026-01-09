import { useState, useEffect } from "react";
import { supabase } from "./supabaseClient";
import "./App.css";

// Realistic Mock Data (Presentational Only)
const MOCK_COMPANIES = [
  { id: 1, name: "RoseTech Solutions", industry: "SaaS", status: "Active Hiring", location: "Remote", match: "98%" },
  { id: 2, name: "Petal AI", industry: "Artificial Intelligence", status: "Dream Company", location: "San Francisco", match: "92%" },
  { id: 3, name: "Bloom Ventures", industry: "Venture Capital", status: "Networking", location: "New York", match: "85%" },
  { id: 4, name: "PinkPixel Studios", industry: "Design Agency", status: "Applied", location: "London", match: "95%" },
];

const MOCK_NOTES = [
  { id: 1, title: "Interview Prep: RoseTech", content: "Focus on React performance, hooks, and clean code principles. Mention current tracker project.", date: "2 hours ago" },
  { id: 2, title: "Networking Tip", content: "Reach out to the lead designer at Petal AI on LinkedIn. Ask about their component library.", date: "Yesterday" },
  { id: 3, title: "Portfolio Update", content: "Add the new Job Tracker project to the front page. Highlight the pink SaaS theme.", date: "3 days ago" },
];

const MOCK_SCHEDULE = [
  { id: 1, date: "Jan 12", event: "RoseTech 1st Round", time: "10:30 AM", type: "Technical", color: "#db2777" },
  { id: 2, date: "Jan 15", event: "Petal AI Coffee Chat", time: "2:00 PM", type: "Networking", color: "#fb923c" },
  { id: 3, date: "Jan 18", event: "Bloom Ventures Panel", time: "11:00 AM", type: "Behavioral", color: "#db2777" },
];

const MOCK_PIPELINE = [
  { stage: "Applied", count: 24, description: "Initial applications sent out", color: "#db2777" },
  { stage: "First Interview", count: 8, description: "Recruiter and technical screens", color: "#f472b6" },
  { stage: "Final Round", count: 3, description: "On-site or panel interviews", color: "#be185d" },
  { stage: "Offers", count: 1, description: "Successful placements", color: "#4c0519" },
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
        <div style={{ color: "var(--primary)", fontWeight: "900", fontSize: "1.5rem", letterSpacing: "-0.05em", animation: "pulse 1.5s infinite" }}>
          TRACKIT
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", backgroundColor: "var(--bg)" }}>
        <div className="card" style={{ width: "100%", maxWidth: "460px", textAlign: "center", padding: "64px", position: "relative" }}>
          <div style={{ fontSize: "5rem", marginBottom: "24px", animation: "bounce 2s infinite" }}>🌸</div>
          <h2 style={{ marginBottom: "16px", fontSize: "2.5rem" }}>TrackIt</h2>
          <p style={{ color: "var(--text-light)", marginBottom: "40px", fontSize: "1.25rem", lineHeight: "1.6" }}>
            The most sophisticated career tracking platform for modern developers.
          </p>
          <button className="btn btn-primary" style={{ width: "100%", padding: "18px", fontSize: "1.1rem" }} onClick={() => window.location.reload()}>
            Access Dashboard
          </button>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: "dashboard", label: "Overview", icon: "✨" },
    { id: "applications", label: "My Applications", icon: "📋" },
    { id: "add", label: "New Entry", icon: "💖" },
    { id: "detail", label: "Role Details", icon: "🔍" },
    { id: "companies", label: "Target List", icon: "🏢" },
    { id: "status", label: "Pipeline", icon: "📊" },
    { id: "notes", label: "Insights", icon: "📝" },
    { id: "calendar", label: "Timeline", icon: "📅" },
    { id: "profile", label: "Identity", icon: "👤" },
    { id: "settings", label: "System", icon: "⚙️" },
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
          <div className="avatar" style={{ background: "white", color: "var(--primary)", fontSize: "1.5rem" }}>🌸</div>
          <span>TrackIt</span>
        </div>
        
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activePage === item.id ? "active" : ""}`}
              onClick={() => setActivePage(item.id)}
            >
              <span style={{ fontSize: "1.25rem" }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="nav-item" onClick={logout} style={{ color: "rgba(255,255,255,0.6)" }}>
            <span style={{ opacity: 0.8 }}>🚪</span> Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">
        <header className="header">
          <div className="user-profile">
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: "1rem", fontWeight: "900", color: "#111827" }}>
                {user.email.split("@")[0].toUpperCase()}
              </div>
              <div style={{ fontSize: "0.8rem", color: "var(--primary)", fontWeight: "800" }}>ELITE TRACKER</div>
            </div>
            <div className="avatar">{user.email[0].toUpperCase()}</div>
          </div>
        </header>

        <div className="content-area">
          {activePage === "dashboard" && (
            <div>
              <div className="card-header">
                <div>
                  <h2 style={{ marginBottom: "8px" }}>Dashboard</h2>
                  <p style={{ color: "var(--text-light)", margin: 0, fontSize: "1.1rem" }}>Excellence is not an act, but a habit. Keep tracking.</p>
                </div>
              </div>
              
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-label">Applications</div>
                  <div className="stat-value">{applications.length}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Interviews</div>
                  <div className="stat-value">{applications.filter(a => a.status === "Interview").length}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Accepted</div>
                  <div className="stat-value">{applications.filter(a => a.status === "Accepted").length}</div>
                </div>
              </div>

              <div className="card" style={{ background: "linear-gradient(135deg, #4c0519 0%, #831843 100%)", border: "none" }}>
                <h3 className="card-title" style={{ color: "white", marginBottom: "16px" }}>The Power of Consistency ✨</h3>
                <p style={{ color: "#f9a8d4", margin: 0, fontWeight: "600", fontSize: "1.1rem", lineHeight: "1.8" }}>
                  "Success is the sum of small efforts, repeated day in and day out." 
                  Your current pipeline of {applications.length} applications puts you in the top 5% of active job seekers.
                </p>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: "32px" }}>
                <div className="card">
                  <h3 className="card-title" style={{ marginBottom: "24px" }}>Activity Progress</h3>
                  <div style={{ display: "flex", gap: "10px", alignItems: "flex-end", height: "150px" }}>
                    {[40, 70, 45, 90, 65, 80, 50].map((h, i) => (
                      <div key={i} style={{ flex: 1, background: "var(--primary-light)", borderRadius: "8px 8px 0 0", height: `${h}%`, position: "relative" }}>
                        <div style={{ position: "absolute", bottom: 0, width: "100%", height: `${h-20}%`, background: "var(--primary)", borderRadius: "8px 8px 0 0", opacity: 0.8 }}></div>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: "12px", color: "var(--text-light)", fontSize: "0.8rem", fontWeight: "700" }}>
                    <span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span>
                  </div>
                </div>
                <div className="card">
                  <h3 className="card-title" style={{ marginBottom: "24px" }}>Quick Notes</h3>
                  {MOCK_NOTES.slice(0, 2).map(note => (
                    <div key={note.id} style={{ marginBottom: "16px", padding: "12px", background: "var(--primary-light)", borderRadius: "12px" }}>
                      <div style={{ fontWeight: "800", color: "var(--primary)", fontSize: "0.9rem" }}>{note.title}</div>
                      <div style={{ fontSize: "0.8rem", color: "var(--text-light)", marginTop: "4px" }}>{note.date}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activePage === "applications" && (
            <div>
              <div className="card-header">
                <h2>Active Pipeline</h2>
                <button className="btn btn-primary" onClick={() => setActivePage("add")}>+ Create New</button>
              </div>
              <div className="card" style={{ padding: 0, overflow: "hidden" }}>
                <div className="table-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Opportunity</th>
                        <th>Current Status</th>
                        <th style={{ textAlign: "right" }}>Management</th>
                      </tr>
                    </thead>
                    <tbody>
                      {applications.length === 0 && (
                        <tr>
                          <td colSpan="3" style={{ textAlign: "center", padding: "80px" }}>
                            <div style={{ fontSize: "4rem", marginBottom: "24px" }}>🚀</div>
                            <div style={{ color: "var(--text-light)", fontWeight: "800", fontSize: "1.5rem" }}>No active leads detected.</div>
                            <button className="btn btn-primary" style={{ marginTop: "24px" }} onClick={() => setActivePage("add")}>Initialize Pipeline</button>
                          </td>
                        </tr>
                      )}
                      {applications.map((app) => (
                        <tr key={app.id}>
                          <td>
                            <div style={{ fontWeight: "900", color: "#111827", fontSize: "1.1rem" }}>{app.position}</div>
                            <div style={{ fontSize: "0.85rem", color: "var(--text-light)", fontWeight: "600" }}>Premium Tier • Full-time</div>
                          </td>
                          <td>
                            <span className={`badge ${getStatusBadgeClass(app.status)}`}>
                              {app.status}
                            </span>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <button className="btn btn-outline-danger" onClick={() => deleteApplication(app.id)}>
                              Remove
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
            <div style={{ maxWidth: "600px", margin: "0 auto" }}>
              <div style={{ textAlign: "center", marginBottom: "40px" }}>
                <h2 style={{ marginBottom: "12px" }}>New Entry</h2>
                <p style={{ color: "var(--text-light)", fontSize: "1.1rem" }}>Add a high-potential opportunity to your tracker.</p>
              </div>
              <div className="card">
                <div style={{ marginBottom: "32px" }}>
                  <label className="form-label">Position & Company Details</label>
                  <input
                    className="input"
                    placeholder="e.g. Lead Designer at RoseTech"
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                  />
                </div>
                <div style={{ marginBottom: "40px" }}>
                  <label className="form-label">Strategic Status</label>
                  <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option>Applied</option>
                    <option>Interview</option>
                    <option>Accepted</option>
                    <option>Rejected</option>
                  </select>
                </div>
                <button className="btn btn-primary" style={{ width: "100%", padding: "18px" }} onClick={addApplication}>
                  Register Opportunity
                </button>
              </div>
            </div>
          )}

          {activePage === "detail" && (
            <div style={{ maxWidth: "900px" }}>
              <div className="card-header">
                <h2>Role Deep-Dive</h2>
                <span className="badge badge-interview">High Potential</span>
              </div>
              <div className="card" style={{ position: "relative" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: "48px" }}>
                  <div>
                    <h4 style={{ margin: "0 0 16px 0", color: "var(--primary)", fontWeight: "900", textTransform: "uppercase", letterSpacing: "0.1em" }}>Opportunity Analysis</h4>
                    <p style={{ margin: "0 0 8px 0", fontWeight: "900", fontSize: "1.5rem" }}>Principal UX Architect</p>
                    <p style={{ margin: 0, color: "var(--text-light)", fontSize: "1rem", fontWeight: "600" }}>Global Innovations • Remote • Elite Tier</p>
                    <div style={{ marginTop: "24px", fontSize: "1rem", lineHeight: "1.8", color: "#4b5563" }}>
                      Directing the end-to-end user experience for enterprise-scale platforms. 
                      Influencing product strategy through deep user research and modern CSS-in-JS patterns.
                    </div>
                    <div style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
                      <span className="badge" style={{ background: "#f3f4f6", color: "#111827", border: "1px solid #d1d5db" }}>React 19</span>
                      <span className="badge" style={{ background: "#f3f4f6", color: "#111827", border: "1px solid #d1d5db" }}>Next.js</span>
                      <span className="badge" style={{ background: "#f3f4f6", color: "#111827", border: "1px solid #d1d5db" }}>TypeScript</span>
                    </div>
                  </div>
                  <div style={{ padding: "32px", background: "linear-gradient(135deg, var(--primary-light) 0%, #fbcfe8 100%)", borderRadius: "24px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                    <div style={{ color: "var(--primary)", fontWeight: "900", fontSize: "0.8rem", marginBottom: "8px" }}>PROJECTED COMPENSATION</div>
                    <div style={{ fontSize: "2rem", fontWeight: "900", color: "#4c0519", marginBottom: "16px" }}>$185k - $220k</div>
                    <div style={{ height: "1px", background: "rgba(219, 39, 119, 0.2)", marginBottom: "16px" }}></div>
                    <div style={{ fontSize: "0.9rem", color: "#831843", fontWeight: "700" }}>MATCH SCORE: 94%</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activePage === "companies" && (
            <div>
              <div className="card-header">
                <h2>Target Ecosystem</h2>
                <div style={{ color: "var(--text-light)", fontWeight: "700" }}>4 WATCHED COMPANIES</div>
              </div>
              <div className="stats-grid">
                {MOCK_COMPANIES.map((co) => (
                  <div key={co.id} className="stat-card" style={{ textAlign: "center", padding: "40px" }}>
                    <div style={{ fontSize: "3rem", marginBottom: "20px" }}>💎</div>
                    <h3 style={{ margin: "0 0 8px 0", fontSize: "1.25rem", fontWeight: "900" }}>{co.name}</h3>
                    <div style={{ color: "var(--text-light)", fontSize: "0.9rem", marginBottom: "24px", fontWeight: "700" }}>{co.industry} • {co.location}</div>
                    <div style={{ marginBottom: "24px" }}>
                      <div style={{ fontSize: "0.75rem", color: "var(--primary)", fontWeight: "800", marginBottom: "4px" }}>CULTURAL MATCH</div>
                      <div style={{ width: "100%", height: "8px", background: "#f3f4f6", borderRadius: "4px" }}>
                        <div style={{ width: co.match, height: "100%", background: "var(--primary)", borderRadius: "4px" }}></div>
                      </div>
                    </div>
                    <span className={`badge ${co.status === "Applied" ? "badge-accepted" : "badge-applied"}`}>{co.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activePage === "status" && (
            <div style={{ maxWidth: "800px" }}>
              <h2>Pipeline Intelligence</h2>
              <div className="card">
                <div style={{ display: "flex", gap: "10px", marginBottom: "40px" }}>
                  {MOCK_PIPELINE.map((s, idx) => (
                    <div key={idx} style={{ flex: 1, textAlign: "center" }}>
                      <div style={{ height: "8px", background: s.color, borderRadius: "4px", marginBottom: "12px" }}></div>
                      <div style={{ fontWeight: "900", fontSize: "1.2rem", color: "#111827" }}>{s.count}</div>
                      <div style={{ fontSize: "0.7rem", color: "var(--text-light)", fontWeight: "800" }}>{s.stage}</div>
                    </div>
                  ))}
                </div>
                {MOCK_PIPELINE.map((s, idx) => (
                  <div key={idx} style={{ marginBottom: "24px", display: "flex", alignItems: "center", gap: "24px" }}>
                    <div style={{ width: "12px", height: "12px", borderRadius: "3px", background: s.color }}></div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                        <span style={{ fontWeight: "800" }}>{s.stage}</span>
                        <span style={{ fontWeight: "800", color: "var(--primary)" }}>{Math.round((s.count/24)*100)}%</span>
                      </div>
                      <p style={{ fontSize: "0.85rem", color: "var(--text-light)", margin: 0, fontWeight: "600" }}>{s.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activePage === "notes" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))", gap: "32px" }}>
              {MOCK_NOTES.map((note) => (
                <div key={note.id} className="card" style={{ borderLeft: "6px solid var(--primary)", position: "relative" }}>
                  <div style={{ position: "absolute", top: "20px", right: "24px", fontSize: "1.5rem", opacity: 0.1 }}>🌸</div>
                  <h3 className="card-title" style={{ marginBottom: "16px", color: "#111827" }}>{note.title}</h3>
                  <p style={{ color: "#4b5563", fontSize: "1rem", lineHeight: "1.8", fontWeight: "500" }}>{note.content}</p>
                  <div style={{ marginTop: "24px", paddingTop: "16px", borderTop: "1px solid var(--border)", display: "flex", justifyContent: "space-between", fontSize: "0.8rem", color: "var(--text-light)", fontWeight: "700" }}>
                    <span>DRAFTED</span>
                    <span>{note.date.toUpperCase()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activePage === "calendar" && (
            <div>
              <div className="card-header">
                <h2>Strategic Timeline</h2>
                <div style={{ fontWeight: "900", color: "var(--primary)", background: "var(--primary-light)", padding: "8px 20px", borderRadius: "100px" }}>JANUARY 2026</div>
              </div>
              <div className="stats-grid">
                {MOCK_SCHEDULE.map((ev) => (
                  <div key={ev.id} className="card" style={{ padding: "32px", marginBottom: 0, textAlign: "center", borderTop: `6px solid ${ev.color}`, transform: "rotate(-1deg)" }}>
                    <div style={{ fontWeight: "900", color: ev.color, fontSize: "1.5rem", marginBottom: "12px" }}>{ev.date}</div>
                    <div style={{ fontWeight: "800", margin: "12px 0", fontSize: "1.2rem" }}>{ev.event}</div>
                    <div style={{ color: "var(--text-light)", fontSize: "0.9rem", fontWeight: "700", marginBottom: "20px" }}>{ev.company} • {ev.time}</div>
                    <span className="badge" style={{ background: ev.color, color: "white", border: "none" }}>{ev.type}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activePage === "profile" && (
            <div style={{ maxWidth: "700px", margin: "0 auto" }}>
              <h2>Professional Core</h2>
              <div className="card" style={{ textAlign: "center", padding: "64px" }}>
                <div className="avatar" style={{ width: "120px", height: "120px", margin: "0 auto 32px", fontSize: "3rem", borderRadius: "40px" }}>
                  {user.email[0].toUpperCase()}
                </div>
                <h3 style={{ margin: "0 0 12px 0", fontSize: "2rem", fontWeight: "900" }}>{user.email.split("@")[0].toUpperCase()}</h3>
                <p style={{ color: "var(--primary)", margin: "0 0 40px 0", fontSize: "1.25rem", fontWeight: "800" }}>PRINCIPAL UI/UX ARCHITECT</p>
                
                <div style={{ textAlign: "left", background: "var(--primary-light)", padding: "40px", borderRadius: "32px" }}>
                  <h4 style={{ color: "#4c0519", marginBottom: "20px", fontWeight: "900", textTransform: "uppercase", letterSpacing: "0.1em" }}>EXECUTIVE SUMMARY</h4>
                  <p style={{ fontSize: "1.1rem", lineHeight: "2", color: "#831843", fontWeight: "600" }}>
                    Driving digital transformation through sophisticated interface design and robust React architectures. 
                    Specialized in creating high-performance SaaS platforms with a focus on elegant aesthetic systems. 
                    Successfully managed {applications.length} strategic career leads this quarter.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activePage === "settings" && (
            <div style={{ maxWidth: "700px", margin: "0 auto" }}>
              <h2>System Parameters</h2>
              <div className="card">
                <div style={{ opacity: 0.5 }}>
                  <div style={{ marginBottom: "32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontWeight: "800", fontSize: "1.1rem" }}>Predictive Analytics</div>
                      <div style={{ color: "var(--text-light)", fontSize: "0.85rem", fontWeight: "600" }}>AI-driven interview success forecasting</div>
                    </div>
                    <div style={{ width: "50px", height: "26px", background: "var(--primary)", borderRadius: "13px", position: "relative" }}>
                      <div style={{ position: "absolute", right: "4px", top: "4px", width: "18px", height: "18px", background: "white", borderRadius: "50%" }}></div>
                    </div>
                  </div>
                  <div style={{ marginBottom: "32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontWeight: "800", fontSize: "1.1rem" }}>Deep Privacy Mode</div>
                      <div style={{ color: "var(--text-light)", fontSize: "0.85rem", fontWeight: "600" }}>Encrypted lead management</div>
                    </div>
                    <div style={{ width: "50px", height: "26px", background: "#d1d5db", borderRadius: "13px", position: "relative" }}>
                      <div style={{ position: "absolute", left: "4px", top: "4px", width: "18px", height: "18px", background: "white", borderRadius: "50%" }}></div>
                    </div>
                  </div>
                </div>
                <div style={{ background: "linear-gradient(135deg, #4c0519 0%, #831843 100%)", padding: "24px", borderRadius: "20px", marginTop: "16px" }}>
                  <p style={{ margin: 0, fontSize: "0.9rem", color: "#f9a8d4", fontWeight: "800", textAlign: "center" }}>
                    SYSTEM STATUS: OPTIMIZED FOR SHOWCASE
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
