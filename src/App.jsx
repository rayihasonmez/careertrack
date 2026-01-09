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

          {/* Placeholder Screens - UI improvements for them */}
          {[
            "detail",
            "companies",
            "status",
            "notes",
            "calendar",
            "profile",
            "settings",
          ].includes(activePage) && (
            <div>
              <h2>{navItems.find((i) => i.id === activePage).label}</h2>
              <div
                className="card"
                style={{ padding: "40px", textAlign: "center" }}
              >
                <div style={{ fontSize: "3rem", marginBottom: "16px" }}>🚧</div>
                <h3 className="card-title">Coming Soon</h3>
                <p style={{ color: "var(--text-light)" }}>
                  We're working on making the {activePage} view incredible.
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
