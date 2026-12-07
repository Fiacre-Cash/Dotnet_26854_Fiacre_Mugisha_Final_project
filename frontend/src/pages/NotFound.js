import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div style={{
      minHeight: "80vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", textAlign: "center", padding: "40px",
    }}>
      <div style={{ fontSize: "5rem", marginBottom: "16px" }}>🍽️</div>
      <h1 style={{ fontSize: "3rem", fontWeight: "800", marginBottom: "8px" }}>Table Not Found</h1>
      <p style={{ color: "#666", fontSize: "1.1rem", marginBottom: "32px", maxWidth: "400px" }}>
        Looks like this page doesn't exist — but your perfect table at Fiacre Eats does.
      </p>
      <Link to="/" style={{
        background: "#c9a84c", color: "#111", padding: "13px 36px",
        borderRadius: "6px", textDecoration: "none", fontWeight: "700", fontSize: "1rem",
      }}>Back to Home</Link>
    </div>
  );
}
