import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import client from "../api/client";

const BG = "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=1200&q=80";

export default function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await client.post("/api/auth/register", { name, email, password });
      localStorage.setItem("token", res.data.token);
      navigate("/");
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
        backgroundImage: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.6)), url(${BG})`,
        backgroundSize: "cover", backgroundPosition: "center",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        color: "#fff", padding: "40px", textAlign: "center",
      }}>
        <h1 style={{ fontSize: "3rem", fontWeight: "800", letterSpacing: "2px", marginBottom: "12px" }}>Join Us</h1>
        <p style={{ fontSize: "1.1rem", color: "#ddd", maxWidth: "320px", lineHeight: "1.8" }}>
          Create your account and start booking tables at Fiacre Eats — Kigali's finest dining experience.
        </p>
      </div>

      {/* Right form panel */}
      <div style={{
        width: "420px", background: "#fff",
        display: "flex", flexDirection: "column",
        justifyContent: "center", padding: "48px 40px",
      }}>
        <h2 style={{ fontSize: "1.8rem", fontWeight: "700", marginBottom: "8px" }}>Create account</h2>
        <p style={{ color: "#888", marginBottom: "32px", fontSize: "0.9rem" }}>Start reserving tables in seconds</p>

        {error && <div style={{ background: "#fdf3f2", border: "1px solid #c0392b", color: "#c0392b", padding: "10px 14px", borderRadius: "6px", marginBottom: "16px", fontSize: "0.9rem" }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "16px" }}>
            <label style={labelStyle}>Full Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)}
              placeholder="e.g. Uwase Fiacre" required style={inputStyle} />
          </div>
          <div style={{ marginBottom: "16px" }}>
            <label style={labelStyle}>Email Address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="uwase@gmail.com" required style={inputStyle} />
          </div>
          <div style={{ marginBottom: "24px" }}>
            <label style={labelStyle}>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="••••••••" required style={inputStyle} />
          </div>
          <button type="submit" style={{
            width: "100%", background: "#c9a84c", color: "#111",
            padding: "13px", border: "none", borderRadius: "6px",
            fontSize: "1rem", fontWeight: "700", cursor: "pointer",
          }}>Create Account</button>
        </form>

        <p style={{ marginTop: "24px", textAlign: "center", fontSize: "0.88rem", color: "#666" }}>
          Already have an account? <Link to="/login" style={{ color: "#c9a84c", fontWeight: "600" }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
