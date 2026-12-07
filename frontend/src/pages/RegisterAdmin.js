import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import client from "../api/client";

const BG = "https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=1200&q=80";

export default function RegisterAdmin() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [secret, setSecret] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (secret !== "admin2026") {
      setError("Invalid admin secret key");
      return;
    }
    try {
      const res = await client.post("/api/auth/register-admin", { name, email, password });
      localStorage.setItem("token", res.data.token);
      navigate("/admin");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  const inputStyle = { width: "100%", padding: "11px 14px", border: "1px solid #ddd", borderRadius: "6px", fontSize: "0.95rem" };
  const labelStyle = { fontSize: "0.82rem", fontWeight: "600", color: "#444", display: "block", marginBottom: "6px" };

  return (
    <div style={{ display: "flex", minHeight: "calc(100vh - 52px)" }}>
      {/* Left image panel */}
      <div style={{
        flex: 1,
        backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.7)), url(${BG})`,
        backgroundSize: "cover", backgroundPosition: "center",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        color: "#fff", padding: "40px", textAlign: "center",
      }}>
        <h1 style={{ fontSize: "2.5rem", fontWeight: "800", letterSpacing: "2px", marginBottom: "12px" }}>Staff Portal</h1>
        <p style={{ fontSize: "1.1rem", color: "#ddd", maxWidth: "320px", lineHeight: "1.8" }}>
          Register as a staff member to access the Fiacre Eats admin dashboard and manage reservations.
        </p>
        <div style={{ marginTop: "32px", background: "rgba(255,255,255,0.1)", borderRadius: "8px", padding: "16px 24px" }}>
          <p style={{ fontSize: "0.85rem", color: "#ccc" }}>🔒 Requires admin secret key</p>
        </div>
      </div>

      {/* Right form panel */}
      <div style={{
        width: "420px", background: "#fff",
        display: "flex", flexDirection: "column",
        justifyContent: "center", padding: "48px 40px",
      }}>
        <h2 style={{ fontSize: "1.8rem", fontWeight: "700", marginBottom: "8px" }}>Admin Register</h2>
        <p style={{ color: "#888", marginBottom: "32px", fontSize: "0.9rem" }}>Staff access only</p>

        {error && <div style={{ background: "#fdf3f2", border: "1px solid #c0392b", color: "#c0392b", padding: "10px 14px", borderRadius: "6px", marginBottom: "16px", fontSize: "0.9rem" }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "16px" }}>
            <label style={labelStyle}>Full Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)}
              placeholder="e.g. Nkusi Jean" required style={inputStyle} />
          </div>
          <div style={{ marginBottom: "16px" }}>
            <label style={labelStyle}>Email Address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="staff@fiacre-eats.rw" required style={inputStyle} />
          </div>
          <div style={{ marginBottom: "16px" }}>
            <label style={labelStyle}>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="••••••••" required style={inputStyle} />
          </div>
          <div style={{ marginBottom: "24px" }}>
            <label style={labelStyle}>Admin Secret Key</label>
            <input type="password" value={secret} onChange={e => setSecret(e.target.value)}
              placeholder="Enter secret key" required style={inputStyle} />
          </div>
          <button type="submit" style={{
            width: "100%", background: "#111", color: "#fff",
            padding: "13px", border: "none", borderRadius: "6px",
            fontSize: "1rem", fontWeight: "600", cursor: "pointer",
          }}>Register as Admin</button>
        </form>

        <p style={{ marginTop: "24px", textAlign: "center", fontSize: "0.88rem", color: "#666" }}>
          <Link to="/login" style={{ color: "#c9a84c", fontWeight: "600" }}>Back to Login</Link>
        </p>
      </div>
    </div>
  );
}
