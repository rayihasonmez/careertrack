import { useState, useEffect } from "react";
import { supabase } from "./supabaseClient";
import "./App.css";

function App() {
  const [user, setUser] = useState(null);
  const [activePage, setActivePage] = useState("dashboard");
  const [position, setPosition] = useState("");
  const [status, setStatus] = useState("Applied");
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      if (data.user) {
        fetchApplications(data.user.id);
      }
    });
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
  };

  const deleteApplication = async (id) => {
    await supabase.from("applications").delete().eq("id", id);
    fetchApplications(user.id);
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  if (!user) {
    return (
      <div className="app-container">
        <div className="card" style={{ textAlign: "center" }}>
          <h2>You are logged out</h2>
          <p style={{ color: "var(--text-light)" }}>Please refresh the page to login again.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* MENU */}
      <div className="nav-bar">
        {[
          ["dashboard", "Dashboard"],
          ["applications", "Applications"],
          ["add", "Add"],
          ["detail", "Detail"],
          ["companies", "Companies"],
          ["status", "Status"],
          ["notes", "Notes"],
          ["calendar", "Calendar"],
          ["profile", "Profile"],
          ["settings", "Settings"],
        ].map(([id, label]) => (
          <button
            key={id}
            className={`nav-btn ${activePage === id ? "active" : ""}`}
            onClick={() => setActivePage(id)}
          >
            {label}
          </button>
        ))}
        <button onClick={logout} className="nav-btn logout-btn">
          Logout
        </button>
      </div>

      {/* SCREENS */}
      <div className="card">
        {activePage === "dashboard" && (
          <div>
            <h2>Dashboard</h2>
            <p style={{ color: "var(--text-light)" }}>Welcome back! You have {applications.length} active applications.</p>
          </div>
        )}

        {activePage === "applications" && (
          <div>
            <h2>Applications</h2>
            <ul className="app-list">
              {applications.length === 0 && <p style={{ color: "var(--text-light)" }}>No applications yet.</p>}
              {applications.map((app) => (
                <li key={app.id} className="app-item">
                  <div>
                    <div style={{ fontWeight: 600 }}>{app.position}</div>
                    <span className="status-badge">{app.status}</span>
                  </div>
                  <button className="btn-danger" onClick={() => deleteApplication(app.id)}>
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {activePage === "add" && (
          <div className="form-group">
            <h2>Add New Application</h2>
            <input
              className="input-field"
              placeholder="Job Position (e.g. Frontend Engineer)"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
            />
            <select className="input-field" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option>Applied</option>
              <option>Interview</option>
              <option>Rejected</option>
              <option>Accepted</option>
            </select>
            <button className="btn-primary" style={{ width: "100%" }} onClick={addApplication}>
              Add Application
            </button>
          </div>
        )}

        {activePage === "detail" && <h2>Application Detail</h2>}
        {activePage === "companies" && <h2>Companies</h2>}
        {activePage === "status" && <h2>Status Tracking</h2>}
        {activePage === "notes" && <h2>Notes</h2>}
        {activePage === "calendar" && <h2>Calendar</h2>}
        {activePage === "profile" && <h2>Profile</h2>}
        {activePage === "settings" && <h2>Settings</h2>}
      </div>
    </div>
  );
}

export default App;
