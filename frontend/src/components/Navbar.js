import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import client from "../api/client";

export default function Navbar() {
  const token = localStorage.getItem("token");
  let userName = null;
  let isAdmin = false;

  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  if (token) {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      userName = payload.name || "User";
      isAdmin = payload.role === "admin";
    } catch { /* invalid token */ }
  }

  useEffect(() => {
    if (token && !isAdmin) {
      client.get("/api/reservations/my")
        .then(res => setNotifications(res.data.filter(r => r.status === "confirmed")))
        .catch(() => {});
    }
  }, [token, isAdmin]);

  function handleLogout() {
    localStorage.removeItem("token");
    window.location.href = "/";
  }

  const linkStyle = {
    color: "#ccc", textDecoration: "none", marginLeft: "24px",
    fontSize: "0.9rem", transition: "color 0.2s",
  };

  return (
    <nav style={{
      background: "#111", color: "#fff",
      padding: "14px 32px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      position: "sticky", top: 0, zIndex: 100,
    }}>
      {/* Logo */}
      <Link to="/" style={{ color: "#fff", textDecoration: "none", display: "flex", alignItems: "center", gap: "10px" }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#c9a84c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 11l19-9-9 19-2-8-8-2z"/>
        </svg>
        <span style={{ fontWeight: "800", fontSize: "1.2rem", letterSpacing: "1px" }}>Fiacre Eats</span>
      </Link>

      {/* Nav links */}
      <div style={{ display: "flex", alignItems: "center" }}>
        <Link to="/" style={linkStyle}>Home</Link>
        <Link to="/menu" style={linkStyle}>Menu</Link>
        {token ? (
          <>
            <Link to="/book" style={linkStyle}>Reserve</Link>
            {isAdmin && <Link to="/admin" style={linkStyle}>Dashboard</Link>}
            
            {!isAdmin && (
              <div style={{ position: "relative", marginLeft: "24px", display: "flex", alignItems: "center" }}>
                <div onClick={() => setShowDropdown(!showDropdown)} style={{ cursor: "pointer", position: "relative" }}>
                  <span style={{ fontSize: "1.2rem" }}>🔔</span>
                  {notifications.length > 0 && (
                    <span style={{ position: "absolute", top: "-5px", right: "-8px", background: "red", color: "white", borderRadius: "50%", width: "16px", height: "16px", fontSize: "0.65rem", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold" }}>
                      {notifications.length}
                    </span>
                  )}
                </div>
                {showDropdown && notifications.length > 0 && (
                  <div style={{ position: "absolute", top: "35px", right: 0, background: "#fff", color: "#111", width: "300px", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0,0,0,0.15)", overflow: "hidden" }}>
                    <div style={{ padding: "12px", borderBottom: "1px solid #eee", fontWeight: "bold", fontSize: "0.9rem" }}>Your Receipts</div>
                    {notifications.map(n => (
                      <Link to="/book" key={n.id} onClick={() => setShowDropdown(false)} style={{ display: "block", padding: "12px", borderBottom: "1px solid #eee", textDecoration: "none", color: "#333", fontSize: "0.85rem" }}>
                        ✅ Booking <strong>{n.refNumber}</strong> accepted! Click to view receipt.
                      </Link>
                    ))}
                  </div>
                )}
                {showDropdown && notifications.length === 0 && (
                  <div style={{ position: "absolute", top: "35px", right: 0, background: "#fff", color: "#111", width: "200px", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0,0,0,0.15)", padding: "12px", fontSize: "0.85rem", textAlign: "center" }}>
                    No new receipts
                  </div>
                )}
              </div>
            )}

            <span style={{ color: "#888", marginLeft: "24px", fontSize: "0.85rem", borderLeft: "1px solid #333", paddingLeft: "20px" }}>
              👤 {userName}
            </span>
            <button onClick={handleLogout} style={{
              marginLeft: "16px", background: "transparent", color: "#ccc",
              border: "1px solid #444", padding: "6px 16px", borderRadius: "4px",
              cursor: "pointer", fontSize: "0.85rem",
            }}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" style={linkStyle}>Login</Link>
            <Link to="/register" style={{
              ...linkStyle, marginLeft: "16px",
              background: "#fff", color: "#111",
              padding: "7px 18px", borderRadius: "4px", fontWeight: "600",
            }}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
