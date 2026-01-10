import { useState, useEffect } from "react";
import { supabase } from "./supabaseClient";
import "./App.css";
import Login from "./Login";

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  marginBottom: 12,
  borderRadius: 8,
  border: "1px solid #d1d5db",
};

const primaryButtonStyle = {
  width: "100%",
  padding: 12,
  background: "#2563eb",
  color: "white",
  border: "none",
  borderRadius: 8,
  cursor: "pointer",
};

function App() {
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [user, setUser] = useState(null);
  const [activePage, setActivePage] = useState("dashboard");
  const [position, setPosition] = useState("");
  const [status, setStatus] = useState("Applied");
  const [applications, setApplications] = useState([]);
  // const [loading, setLoading] = useState(true);

  // Initialize localStorage for dummy UI content on first load
  useEffect(() => {
    const dummyContentKey = "careertrack_dummy_content_initialized";
    if (!localStorage.getItem(dummyContentKey)) {
      localStorage.setItem(dummyContentKey, "true");
    }
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchApplications(session.user.id);
      }
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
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

  const login = async () => {
    setAuthError("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setAuthError(error.message);
    }
  };

  // Helper function to get dummy content from localStorage
  const getDummyContent = (pageName) => {
    const storageKey = `careertrack_dummy_${pageName}`;
    const stored = localStorage.getItem(storageKey);
    return stored ? JSON.parse(stored) : null;
  };

  // Helper function to set dummy content in localStorage
  const setDummyContent = (pageName, content) => {
    const storageKey = `careertrack_dummy_${pageName}`;
    localStorage.setItem(storageKey, JSON.stringify(content));
  };

  // Initialize all dummy content on first render (one-time)
  useEffect(() => {
    const initKey = "careertrack_dummy_initialized";
    if (!localStorage.getItem(initKey)) {
      // Initialize with default dummy content
      setDummyContent("detail", { initialized: true });
      setDummyContent("companies", { initialized: true });
      setDummyContent("status", { initialized: true });
      setDummyContent("notes", { initialized: true });
      setDummyContent("calendar", { initialized: true });
      setDummyContent("profile", { initialized: true });
      setDummyContent("settings", { initialized: true });
      localStorage.setItem(initKey, "true");
    }
  }, []);

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        Loading...
      </div>
    );
  }
  if (!user) {
    return (
      <Login
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        login={login}
        authError={authError}
      />
    );
  }

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "applications", label: "Applications", icon: "📝" },
    { id: "add", label: "Add New", icon: "➕" },
    { id: "detail", label: "Details", icon: "🔍" },
    { id: "companies", label: "Companies", icon: "🏢" },
    { id: "status", label: "Status", icon: "⏳" },
    { id: "notes", label: "Notes", icon: "📓" },
    { id: "calendar", label: "Calendar", icon: "📅" },
    { id: "profile", label: "Profile", icon: "👤" },
    { id: "settings", label: "Settings", icon: "⚙️" },
  ];

  const getStatusBadgeClass = (status) => {
    switch (status.toLowerCase()) {
      case "applied":
        return "badge-applied";
      case "interview":
        return "badge-interview";
      case "accepted":
        return "badge-accepted";
      case "rejected":
        return "badge-rejected";
      default:
        return "";
    }
  };

  return (
    <div className="app-layout">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div
            className="avatar"
            style={{ background: "white", color: "var(--primary)" }}
          >
            🚀
          </div>
          <span>TrackIt</span>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activePage === item.id ? "active" : ""}`}
              onClick={() => setActivePage(item.id)}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button
            className="nav-item"
            onClick={logout}
            style={{ color: "var(--danger)" }}
          >
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">
        <header className="header">
          <div className="user-profile">
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: "0.875rem", fontWeight: "600" }}>
                {user.email.split("@")[0]}
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-light)" }}>
                Candidate
              </div>
            </div>
            <div className="avatar">{user.email[0].toUpperCase()}</div>
          </div>
        </header>

        <div className="content-area">
          {activePage === "dashboard" && (
            <div>
              <h2>Overview</h2>
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-label">Total Applications</div>
                  <div className="stat-value">{applications.length}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Interviews</div>
                  <div className="stat-value">
                    {
                      applications.filter((a) => a.status === "Interview")
                        .length
                    }
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Offers</div>
                  <div className="stat-value">
                    {applications.filter((a) => a.status === "Accepted").length}
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">Recent Activity</h3>
                </div>
                <p style={{ color: "var(--text-light)" }}>
                  Keep going! Consistency is key to landing your dream
                  internship.
                </p>
              </div>
            </div>
          )}

          {activePage === "applications" && (
            <div>
              <div className="card-header">
                <h2>My Applications</h2>
                <button
                  className="btn btn-primary"
                  onClick={() => setActivePage("add")}
                >
                  + New Entry
                </button>
              </div>
              <div className="card" style={{ padding: 0, overflow: "hidden" }}>
                <div className="table-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Position</th>
                        <th>Status</th>
                        <th style={{ textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {applications.length === 0 && (
                        <tr>
                          <td
                            colSpan="3"
                            style={{
                              textAlign: "center",
                              padding: "40px",
                              color: "var(--text-light)",
                            }}
                          >
                            No applications tracked yet.
                          </td>
                        </tr>
                      )}
                      {applications.map((app) => (
                        <tr key={app.id}>
                          <td style={{ fontWeight: "500" }}>{app.position}</td>
                          <td>
                            <span
                              className={`badge ${getStatusBadgeClass(app.status)}`}
                            >
                              {app.status}
                            </span>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <button
                              className="btn btn-outline-danger"
                              onClick={() => deleteApplication(app.id)}
                            >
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
            <div style={{ maxWidth: "500px" }}>
              <h2>Track New Opportunity</h2>
              <div className="card">
                <div style={{ marginBottom: "20px" }}>
                  <label className="form-label">Position Title</label>
                  <input
                    className="input"
                    placeholder="e.g. Software Engineer Intern"
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                  />
                </div>
                <div style={{ marginBottom: "24px" }}>
                  <label className="form-label">Current Status</label>
                  <select
                    className="input"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option>Applied</option>
                    <option>Interview</option>
                    <option>Rejected</option>
                    <option>Accepted</option>
                  </select>
                </div>
                <button
                  className="btn btn-primary"
                  style={{ width: "100%" }}
                  onClick={addApplication}
                >
                  Save Application
                </button>
              </div>
            </div>
          )}

          {/* Details Page */}
          {activePage === "detail" && (
            <div>
              <h2>Details</h2>
              <div className="card">
                <div style={{ marginBottom: "20px" }}>
                  <div style={{ marginBottom: "16px" }}>
                    <h3 style={{ margin: "0 0 8px 0", color: "var(--primary)" }}>Current Position</h3>
                    <p style={{ margin: 0, fontSize: "1.1rem", fontWeight: "600" }}>Software Engineer Intern</p>
                    <p style={{ margin: "4px 0 0 0", color: "var(--text-light)", fontSize: "0.9rem" }}>Google • Mountain View, CA</p>
                  </div>
                  <div style={{ marginBottom: "16px" }}>
                    <h3 style={{ margin: "0 0 8px 0", color: "var(--primary)" }}>Application Date</h3>
                    <p style={{ margin: 0 }}>December 15, 2025</p>
                  </div>
                  <div style={{ marginBottom: "16px" }}>
                    <h3 style={{ margin: "0 0 8px 0", color: "var(--primary)" }}>Current Status</h3>
                    <span className="badge badge-interview">Interview</span>
                  </div>
                  <div>
                    <h3 style={{ margin: "0 0 8px 0", color: "var(--primary)" }}>Next Steps</h3>
                    <ul style={{ margin: 0, paddingLeft: "20px", color: "var(--text-light)" }}>
                      <li>Technical Round – Jan 18, 2026 @ 2:00 PM</li>
                      <li>Prepare: System Design, Algorithms</li>
                      <li>Follow up after interview</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Companies Page */}
          {activePage === "companies" && (
            <div>
              <h2>Companies</h2>
              <div style={{ display: "grid", gap: "16px" }}>
                <div className="card" style={{ padding: "16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                    <div>
                      <h3 style={{ margin: "0 0 8px 0" }}>Google</h3>
                      <p style={{ margin: 0, color: "var(--text-light)", fontSize: "0.9rem" }}>Mountain View, CA • Software Engineer Intern</p>
                      <span className="badge badge-interview" style={{ marginTop: "8px" }}>Interview</span>
                    </div>
                    <div style={{ textAlign: "right", fontSize: "2rem" }}>🔵</div>
                  </div>
                </div>
                <div className="card" style={{ padding: "16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                    <div>
                      <h3 style={{ margin: "0 0 8px 0" }}>Microsoft</h3>
                      <p style={{ margin: 0, color: "var(--text-light)", fontSize: "0.9rem" }}>Redmond, WA • Cloud Engineer Intern</p>
                      <span className="badge badge-applied" style={{ marginTop: "8px" }}>Applied</span>
                    </div>
                    <div style={{ textAlign: "right", fontSize: "2rem" }}>📘</div>
                  </div>
                </div>
                <div className="card" style={{ padding: "16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                    <div>
                      <h3 style={{ margin: "0 0 8px 0" }}>Amazon</h3>
                      <p style={{ margin: 0, color: "var(--text-light)", fontSize: "0.9rem" }}>Seattle, WA • Backend Engineer Intern</p>
                      <span className="badge badge-accepted" style={{ marginTop: "8px" }}>Accepted</span>
                    </div>
                    <div style={{ textAlign: "right", fontSize: "2rem" }}>🟠</div>
                  </div>
                </div>
                <div className="card" style={{ padding: "16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                    <div>
                      <h3 style={{ margin: "0 0 8px 0" }}>Meta</h3>
                      <p style={{ margin: 0, color: "var(--text-light)", fontSize: "0.9rem" }}>Menlo Park, CA • Data Science Intern</p>
                      <span className="badge badge-rejected" style={{ marginTop: "8px" }}>Rejected</span>
                    </div>
                    <div style={{ textAlign: "right", fontSize: "2rem" }}>👍</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Status Page */}
          {activePage === "status" && (
            <div>
              <h2>Status</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
                <div className="stat-card" style={{ padding: "20px" }}>
                  <div className="stat-label">Applied</div>
                  <div className="stat-value">5</div>
                  <div style={{ fontSize: "0.85rem", color: "var(--text-light)", marginTop: "8px" }}>Pending Response</div>
                </div>
                <div className="stat-card" style={{ padding: "20px" }}>
                  <div className="stat-label">Interview</div>
                  <div className="stat-value">2</div>
                  <div style={{ fontSize: "0.85rem", color: "var(--text-light)", marginTop: "8px" }}>Upcoming rounds</div>
                </div>
                <div className="stat-card" style={{ padding: "20px" }}>
                  <div className="stat-label">Accepted</div>
                  <div className="stat-value">1</div>
                  <div style={{ fontSize: "0.85rem", color: "var(--text-light)", marginTop: "8px" }}>Offer received</div>
                </div>
                <div className="stat-card" style={{ padding: "20px" }}>
                  <div className="stat-label">Rejected</div>
                  <div className="stat-value">3</div>
                  <div style={{ fontSize: "0.85rem", color: "var(--text-light)", marginTop: "8px" }}>Keep learning</div>
                </div>
              </div>
              <div className="card" style={{ marginTop: "24px" }}>
                <h3 style={{ marginTop: 0 }}>Recent Status Updates</h3>
                <div style={{ lineHeight: "2" }}>
                  <div>✅ <strong>Amazon</strong> – Advanced to Final Round</div>
                  <div>📧 <strong>Google</strong> – Recruiter Follow-up Received</div>
                  <div>❌ <strong>Meta</strong> – Not Moving Forward</div>
                  <div>💬 <strong>Microsoft</strong> – Waiting for Interview Confirmation</div>
                </div>
              </div>
            </div>
          )}

          {/* Notes Page */}
          {activePage === "notes" && (
            <div>
              <h2>Notes</h2>
              <div style={{ display: "grid", gap: "16px" }}>
                <div className="card" style={{ borderLeft: "4px solid var(--primary)", padding: "16px" }}>
                  <h3 style={{ margin: "0 0 8px 0" }}>Google Interview Prep</h3>
                  <p style={{ margin: 0, color: "var(--text-light)" }}>Dec 15, 2025</p>
                  <p style={{ margin: "12px 0 0 0" }}>Study topics: System Design (URL Shortener), Scalability, Database optimization. Mock interview scheduled with mentor on Jan 10.</p>
                </div>
                <div className="card" style={{ borderLeft: "4px solid var(--warning)", padding: "16px" }}>
                  <h3 style={{ margin: "0 0 8px 0" }}>Amazon Technical Assessment</h3>
                  <p style={{ margin: 0, color: "var(--text-light)" }}>Dec 20, 2025</p>
                  <p style={{ margin: "12px 0 0 0" }}>Passed coding round with 2/2 problems solved. Next: Behavioral interview focused on Leadership Principles.</p>
                </div>
                <div className="card" style={{ borderLeft: "4px solid var(--success)", padding: "16px" }}>
                  <h3 style={{ margin: "0 0 8px 0" }}>Important Contacts</h3>
                  <p style={{ margin: 0, color: "var(--text-light)" }}>Dec 10, 2025</p>
                  <p style={{ margin: "12px 0 0 0" }}>LinkedIn: Sarah Chen (Google Recruiter) • Email: sarah@google.com • Follow up by Jan 15</p>
                </div>
              </div>
            </div>
          )}

          {/* Calendar Page */}
          {activePage === "calendar" && (
            <div>
              <h2>Calendar</h2>
              <div className="card">
                <div style={{ marginBottom: "20px" }}>
                  <h3 style={{ margin: "0 0 16px 0", color: "var(--primary)" }}>January 2026</h3>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" }}>
                  <div style={{ border: "1px solid var(--border)", borderRadius: "8px", padding: "12px", background: "var(--primary-light)" }}>
                    <div style={{ fontWeight: "600", color: "var(--primary)", marginBottom: "8px" }}>Jan 10, 2026</div>
                    <div style={{ fontSize: "0.9rem" }}>📍 Mock Interview with Mentor – 2:00 PM</div>
                  </div>
                  <div style={{ border: "1px solid var(--border)", borderRadius: "8px", padding: "12px", background: "var(--warning-light)" }}>
                    <div style={{ fontWeight: "600", color: "var(--text)", marginBottom: "8px" }}>Jan 18, 2026</div>
                    <div style={{ fontSize: "0.9rem" }}>🎯 Google Technical Round – 2:00 PM</div>
                  </div>
                  <div style={{ border: "1px solid var(--border)", borderRadius: "8px", padding: "12px", background: "var(--success-light)" }}>
                    <div style={{ fontWeight: "600", color: "var(--text)", marginBottom: "8px" }}>Jan 22, 2026</div>
                    <div style={{ fontSize: "0.9rem" }}>💼 Amazon Final Round – 10:00 AM</div>
                  </div>
                  <div style={{ border: "1px solid var(--border)", borderRadius: "8px", padding: "12px", background: "var(--border)" }}>
                    <div style={{ fontWeight: "600", color: "var(--text)", marginBottom: "8px" }}>Jan 25, 2026</div>
                    <div style={{ fontSize: "0.9rem" }}>📧 Microsoft Interview Confirmation Due</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Profile Page */}
          {activePage === "profile" && (
            <div>
              <h2>Profile</h2>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "24px", maxWidth: "900px" }}>
                <div className="card" style={{ textAlign: "center" }}>
                  <div className="avatar" style={{ fontSize: "3rem", marginBottom: "16px", width: "80px", height: "80px", margin: "0 auto 16px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {user.email[0].toUpperCase()}
                  </div>
                  <h3 style={{ margin: 0 }}>{user.email.split("@")[0]}</h3>
                  <p style={{ color: "var(--text-light)", margin: "4px 0 0 0" }}>{user.email}</p>
                  <div style={{ marginTop: "16px", padding: "16px", background: "var(--primary-light)", borderRadius: "8px", color: "var(--primary)", fontSize: "0.9rem" }}>
                    Member since December 2025
                  </div>
                </div>
                <div>
                  <div className="card" style={{ marginBottom: "16px" }}>
                    <h3 style={{ margin: "0 0 12px 0" }}>About</h3>
                    <p style={{ margin: 0, color: "var(--text-light)" }}>Actively seeking internship opportunities in Software Engineering. Passionate about full-stack development and cloud technologies.</p>
                  </div>
                  <div className="card" style={{ marginBottom: "16px" }}>
                    <h3 style={{ margin: "0 0 12px 0" }}>Skills</h3>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      <span style={{ padding: "6px 12px", background: "var(--primary-light)", color: "var(--primary)", borderRadius: "20px", fontSize: "0.85rem", fontWeight: "500" }}>React</span>
                      <span style={{ padding: "6px 12px", background: "var(--primary-light)", color: "var(--primary)", borderRadius: "20px", fontSize: "0.85rem", fontWeight: "500" }}>Node.js</span>
                      <span style={{ padding: "6px 12px", background: "var(--primary-light)", color: "var(--primary)", borderRadius: "20px", fontSize: "0.85rem", fontWeight: "500" }}>Python</span>
                      <span style={{ padding: "6px 12px", background: "var(--primary-light)", color: "var(--primary)", borderRadius: "20px", fontSize: "0.85rem", fontWeight: "500" }}>PostgreSQL</span>
                      <span style={{ padding: "6px 12px", background: "var(--primary-light)", color: "var(--primary)", borderRadius: "20px", fontSize: "0.85rem", fontWeight: "500" }}>AWS</span>
                    </div>
                  </div>
                  <div className="card">
                    <h3 style={{ margin: "0 0 12px 0" }}>Location</h3>
                    <p style={{ margin: 0 }}>San Francisco, CA</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Settings Page */}
          {activePage === "settings" && (
            <div>
              <h2>Settings</h2>
              <div style={{ maxWidth: "600px" }}>
                <div className="card" style={{ marginBottom: "16px" }}>
                  <h3 style={{ margin: "0 0 12px 0" }}>Account Settings</h3>
                  <div style={{ borderBottom: "1px solid var(--border)", paddingBottom: "12px", marginBottom: "12px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <div style={{ fontWeight: "600", marginBottom: "4px" }}>Email Notifications</div>
                        <div style={{ fontSize: "0.85rem", color: "var(--text-light)" }}>Receive updates about interviews and applications</div>
                      </div>
                      <input type="checkbox" defaultChecked style={{ cursor: "pointer" }} />
                    </div>
                  </div>
                  <div style={{ borderBottom: "1px solid var(--border)", paddingBottom: "12px", marginBottom: "12px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <div style={{ fontWeight: "600", marginBottom: "4px" }}>Calendar Sync</div>
                        <div style={{ fontSize: "0.85rem", color: "var(--text-light)" }}>Sync your interviews with your calendar</div>
                      </div>
                      <input type="checkbox" defaultChecked style={{ cursor: "pointer" }} />
                    </div>
                  </div>
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <div style={{ fontWeight: "600", marginBottom: "4px" }}>Dark Mode</div>
                        <div style={{ fontSize: "0.85rem", color: "var(--text-light)" }}>Coming soon</div>
                      </div>
                      <input type="checkbox" disabled style={{ cursor: "not-allowed", opacity: "0.5" }} />
                    </div>
                  </div>
                </div>
                <div className="card">
                  <h3 style={{ margin: "0 0 12px 0" }}>Preferences</h3>
                  <div style={{ marginBottom: "16px" }}>
                    <label className="form-label">Preferred Job Types</label>
                    <p style={{ fontSize: "0.9rem", margin: "0", color: "var(--text-light)" }}>Internship • Full-time • Contract</p>
                  </div>
                  <div>
                    <label className="form-label">Email: {user.email}</label>
                    <button className="btn btn-outline-danger" style={{ marginTop: "16px" }}>
                      Change Password
                    </button>
                  </div>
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
