function Login({ email, setEmail, password, setPassword, login, authError }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #fff1f2 0%, #fce7f3 100%)",
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 400,
          background: "rgba(255, 255, 255, 0.95)",
          padding: 40,
          borderRadius: 16,
          boxShadow: "0 20px 40px rgba(219, 39, 119, 0.1), 0 8px 16px rgba(0, 0, 0, 0.06)",
          backdropFilter: "blur(10px)",
        }}
      >
        <div style={{ marginBottom: 32, textAlign: "center" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: 16 }}>🚀</div>
          <h2 style={{ margin: "0 0 8px 0", fontSize: "1.875rem", fontWeight: 700, color: "#1f2937" }}>
            Sign in
          </h2>
          <p style={{ margin: 0, fontSize: "0.95rem", color: "#6b7280" }}>
            Track your internship journey
          </p>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 8, fontSize: "0.875rem", fontWeight: 500, color: "#374151" }}>
            Email
          </label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: 10,
              border: "1.5px solid #fce7f3",
              backgroundColor: "#fdf2f8",
              color: "#111827",
              fontSize: "0.95rem",
              transition: "all 0.2s ease",
              boxSizing: "border-box",
              outline: "none",
              fontFamily: "inherit",
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "#db2777";
              e.target.style.backgroundColor = "#ffffff";
              e.target.style.boxShadow = "0 0 0 3px rgba(219, 39, 119, 0.1)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "#fce7f3";
              e.target.style.backgroundColor = "#fdf2f8";
              e.target.style.boxShadow = "none";
            }}
          />
        </div>

        <div style={{ marginBottom: 24 }}>
          <label style={{ display: "block", marginBottom: 8, fontSize: "0.875rem", fontWeight: 500, color: "#374151" }}>
            Password
          </label>
          <input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: 10,
              border: "1.5px solid #fce7f3",
              backgroundColor: "#fdf2f8",
              color: "#111827",
              fontSize: "0.95rem",
              transition: "all 0.2s ease",
              boxSizing: "border-box",
              outline: "none",
              fontFamily: "inherit",
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "#db2777";
              e.target.style.backgroundColor = "#ffffff";
              e.target.style.boxShadow = "0 0 0 3px rgba(219, 39, 119, 0.1)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "#fce7f3";
              e.target.style.backgroundColor = "#fdf2f8";
              e.target.style.boxShadow = "none";
            }}
          />
        </div>

        <button
          onClick={login}
          style={{
            width: "100%",
            padding: "12px 16px",
            background: "linear-gradient(135deg, #db2777 0%, #be185d 100%)",
            color: "white",
            border: "none",
            borderRadius: 10,
            fontSize: "0.95rem",
            fontWeight: 600,
            cursor: "pointer",
            transition: "all 0.3s ease",
            boxShadow: "0 4px 15px rgba(219, 39, 119, 0.3)",
            fontFamily: "inherit",
          }}
          onMouseEnter={(e) => {
            e.target.style.boxShadow = "0 8px 25px rgba(219, 39, 119, 0.4)";
            e.target.style.transform = "translateY(-2px)";
          }}
          onMouseLeave={(e) => {
            e.target.style.boxShadow = "0 4px 15px rgba(219, 39, 119, 0.3)";
            e.target.style.transform = "translateY(0)";
          }}
        >
          Sign In
        </button>

        {authError && (
          <div
            style={{
              marginTop: 16,
              padding: "12px 14px",
              background: "#fff1f2",
              border: "1px solid #fecdd3",
              borderRadius: 8,
              color: "#991b1b",
              fontSize: "0.875rem",
              fontWeight: 500,
              textAlign: "center",
            }}
          >
            {authError}
          </div>
        )}
      </div>
    </div>
  );
}

export default Login;

// export default function Login({
//   email,
//   setEmail,
//   password,
//   setPassword,
//   login,
//   authError,
// }) {
//   return (
//     <div
//       style={{
//         minHeight: "100vh",
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "center",
//         background: "#f9fafb",
//       }}
//     >
//       <div
//         style={{
//           width: "100%",
//           maxWidth: 380,
//           background: "white",
//           padding: 32,
//           borderRadius: 12,
//           boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
//         }}
//       >
//         <h2>Sign in</h2>
//         <p style={{ color: "#6b7280", marginBottom: 24 }}>
//           Track your internship and job applications
//         </p>

//         <input
//           type="email"
//           placeholder="Email"
//           value={email}
//           onChange={(e) => setEmail(e.target.value)}
//           style={{ width: "100%", padding: 10, marginBottom: 12 }}
//         />

//         <input
//           type="password"
//           placeholder="Password"
//           value={password}
//           onChange={(e) => setPassword(e.target.value)}
//           style={{ width: "100%", padding: 10, marginBottom: 12 }}
//         />

//         <button onClick={login} style={{ width: "100%" }}>
//           Login
//         </button>

//         {authError && (
//           <p style={{ color: "red", marginTop: 12 }}>{authError}</p>
//         )}
//       </div>
//     </div>
//   );
// }
