import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import client from "../api/client";

const BG = "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&q=80";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await client.post("/api/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "calc(100vh - 52px)" }}>
      {/* Left image panel */}
      <div style={{
        flex: 1,
        backgroundImage: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.6)), url(${BG})`,
        backgroundSize: "cover", backgroundPosition: "center",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        color: "#fff", padding: "40px", textAlign: "center",
      }}>
        <h1 style={{ fontSize: "3rem", fontWeight: "800", letterSpacing: "2px", marginBottom: "12px" }}>Fiacre Eats</h1>
        <p style={{ fontSize: "1.1rem", color: "#ddd", maxWidth: "320px", lineHeight: "1.8" }}>
          Fine dining in the heart of Kigali. Reserve your table and experience something unforgettable.
        </p>
      </div>

      {/* Right form panel */}
      <div style={{
        width: "420px", background: "#fff",
        display: "flex", flexDirection: "column",
        justifyContent: "center", padding: "48px 40px",
      }}>
        <h2 style={{ fontSize: "1.8rem", fontWeight: "700", marginBottom: "8px" }}>Welcome back</h2>
        <p style={{ color: "#888", marginBottom: "32px", fontSize: "0.9rem" }}>Sign in to manage your reservations</p>

        {error && <div style={{ background: "#fdf3f2", border: "1px solid #c0392b", color: "#c0392b", padding: "10px 14px", borderRadius: "6px", marginBottom: "16px", fontSize: "0.9rem" }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "16px" }}>
            <label style={{ fontSize: "0.82rem", fontWeight: "600", color: "#444", display: "block", marginBottom: "6px" }}>Email Address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="uwase@gmail.com" required
              style={{ width: "100%", padding: "11px 14px", border: "1px solid #ddd", borderRadius: "6px", fontSize: "0.95rem" }} />
          </div>
          <div style={{ marginBottom: "24px" }}>
            <label style={{ fontSize: "0.82rem", fontWeight: "600", color: "#444", display: "block", marginBottom: "6px" }}>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="••••••••" required
              style={{ width: "100%", padding: "11px 14px", border: "1px solid #ddd", borderRadius: "6px", fontSize: "0.95rem" }} />
          </div>
          <button type="submit" style={{
            width: "100%", background: "#111", color: "#fff",
            padding: "13px", border: "none", borderRadius: "6px",
            fontSize: "1rem", fontWeight: "600", cursor: "pointer",
          }}>Sign In</button>
        </form>

        <p style={{ marginTop: "24px", textAlign: "center", fontSize: "0.88rem", color: "#666" }}>
          Don't have an account? <Link to="/register" style={{ color: "#c9a84c", fontWeight: "600" }}>Register</Link>
        </p>
      </div>
    </div>
  );
}
