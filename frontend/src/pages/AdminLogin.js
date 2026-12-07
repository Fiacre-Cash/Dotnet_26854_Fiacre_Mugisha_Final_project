import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import client from "../api/client";

const BG = "https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=1200&q=80";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await client.post("/api/auth/login", { email, password });
      const payload = JSON.parse(atob(res.data.token.split(".")[1]));
      if (payload.role !== "admin") {
        setError("This login is for staff only. Please use the customer login.");
        return;
      }
      localStorage.setItem("token", res.data.token);
      navigate("/admin");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "calc(100vh - 52px)" }}>
      {/* Left panel — dark staff theme */}
      <div style={{
        flex: 1,
        backgroundImage: `linear-gradient(rgba(0,0,0,0.75), rgba(0,0,0,0.85)), url(${BG})`,
        backgroundSize: "cover", backgroundPosition: "center",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        color: "#fff", padding: "40px", textAlign: "center",
      }}>
        <div style={{ marginBottom: "24px", fontSize: "3rem" }}>🔐</div>
        <h1 style={{ fontSize: "2.5rem", fontWeight: "800", letterSpacing: "2px", marginBottom: "12px" }}>Staff Portal</h1>
        <p style={{ fontSize: "1rem", color: "#bbb", maxWidth: "300px", lineHeight: "1.8" }}>
          Restricted access. Authorised Fiacre Eats staff only.
        </p>
        <div style={{ marginTop: "32px", background: "rgba(201,168,76,0.15)", border: "1px solid #c9a84c", borderRadius: "8px", padding: "14px 24px" }}>
          <p style={{ fontSize: "0.85rem", color: "#c9a84c" }}>Admin credentials required</p>
        </div>
        <p style={{ marginTop: "32px", fontSize: "0.85rem", color: "#666" }}>
          Customer? <Link to="/login" style={{ color: "#c9a84c" }}>Login here</Link>
        </p>
      </div>

      {/* Right form panel — dark theme */}
      <div style={{
        width: "420px", background: "#1a1a1a",
        display: "flex", flexDirection: "column",
        justifyContent: "center", padding: "48px 40px",
      }}>
        <div style={{ marginBottom: "8px", color: "#c9a84c", fontSize: "0.8rem", fontWeight: "700", letterSpacing: "2px", textTransform: "uppercase" }}>
          Staff Access
        </div>
        <h2 style={{ fontSize: "1.8rem", fontWeight: "700", marginBottom: "8px", color: "#fff" }}>Admin Sign In</h2>
        <p style={{ color: "#666", marginBottom: "32px", fontSize: "0.9rem" }}>Fiacre Eats Management System</p>

        {error && <div style={{ background: "#2a1a1a", border: "1px solid #c0392b", color: "#e74c3c", padding: "10px 14px", borderRadius: "6px", marginBottom: "16px", fontSize: "0.9rem" }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "16px" }}>
            <label style={{ fontSize: "0.82rem", fontWeight: "600", color: "#888", display: "block", marginBottom: "6px" }}>Email Address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="staff@fiacre-eats.rw" required
              style={{ width: "100%", padding: "11px 14px", border: "1px solid #333", borderRadius: "6px", fontSize: "0.95rem", background: "#2a2a2a", color: "#fff" }} />
          </div>
          <div style={{ marginBottom: "28px" }}>
            <label style={{ fontSize: "0.82rem", fontWeight: "600", color: "#888", display: "block", marginBottom: "6px" }}>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="••••••••" required
              style={{ width: "100%", padding: "11px 14px", border: "1px solid #333", borderRadius: "6px", fontSize: "0.95rem", background: "#2a2a2a", color: "#fff" }} />
          </div>
          <button type="submit" style={{
            width: "100%", background: "#c9a84c", color: "#111",
            padding: "13px", border: "none", borderRadius: "6px",
            fontSize: "1rem", fontWeight: "700", cursor: "pointer",
          }}>Sign In to Dashboard</button>
        </form>

        <p style={{ marginTop: "24px", textAlign: "center", fontSize: "0.85rem", color: "#555" }}>
          Not staff? <Link to="/login" style={{ color: "#c9a84c" }}>Customer login</Link>
        </p>
        <p style={{ marginTop: "12px", textAlign: "center", fontSize: "0.85rem", color: "#555" }}>
          New staff member? <Link to="/register-admin" style={{ color: "#c9a84c" }}>Create admin account</Link>
        </p>
      </div>
    </div>
  );
}
