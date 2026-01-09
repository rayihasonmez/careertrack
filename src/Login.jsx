function Login({ email, setEmail, password, setPassword, login, authError }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div style={{ width: 360 }}>
        <h2>Sign in</h2>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            width: "100%",
            padding: "10px 12px",
            marginBottom: 12,
            borderRadius: 8,
            border: "1px solid #d1d5db",
            color: "#111827", // ✅ YAZI RENGİ
            backgroundColor: "#ffffff", // ✅ ARKA PLAN
          }}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            width: "100%",
            padding: "10px 12px",
            marginBottom: 12,
            borderRadius: 8,
            border: "1px solid #d1d5db",
            color: "#111827",
            backgroundColor: "#ffffff",
          }}
        />

        <button onClick={login}>Login</button>

        {authError && <p>{authError}</p>}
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
