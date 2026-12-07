import { useEffect, useState } from "react";
import client from "../api/client";

const STATUSES = ["", "pending", "confirmed", "cancelled", "no-show"];
const HERO_IMG = "https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=1400&q=80";

const card = {
  background: "#fff", borderRadius: "12px",
  padding: "28px 32px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
};

const statusStyle = (s) => ({
  display: "inline-block", padding: "3px 10px", borderRadius: "12px",
  fontSize: "0.75rem", fontWeight: "600", textTransform: "capitalize",
  background: s === "confirmed" ? "#d4edda" : s === "cancelled" ? "#f8d7da" : s === "no-show" ? "#e2e3e5" : "#fff3cd",
  color: s === "confirmed" ? "#155724" : s === "cancelled" ? "#721c24" : s === "no-show" ? "#383d41" : "#856404",
});

export default function Dashboard() {
  const [reservations, setReservations] = useState([]);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const fetchReservations = () => {
    const params = new URLSearchParams();
    if (search) params.append("search", search);
    if (statusFilter) params.append("status", statusFilter);
    if (fromDate) params.append("from", fromDate);
    if (toDate) params.append("to", toDate);
    client.get(`/api/reservations?${params}`)
      .then(res => setReservations(res.data))
      .catch(() => setError("Failed to load reservations."));
  };

  useEffect(() => {
    client.get("/api/reservations/stats")
      .then(res => setStats(res.data))
      .catch(() => {});
    fetchReservations();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await client.patch(`/api/reservations/${id}/status`, { status });
      fetchReservations();
    } catch { setError("Failed to update."); }
  };

  const handleCancel = async (id) => {
    try {
      await client.delete(`/api/reservations/${id}`);
      fetchReservations();
    } catch { setError("Failed to cancel."); }
  };

  const inputStyle = {
    padding: "10px 14px", border: "1px solid #ddd", borderRadius: "6px",
    fontSize: "0.9rem", fontFamily: "inherit", background: "#fafafa",
  };

  const btnStyle = (color) => ({
    background: color, color: "#fff", border: "none",
    padding: "5px 11px", borderRadius: "4px", cursor: "pointer",
    fontSize: "0.78rem", marginRight: "4px",
  });

  return (
    <div>
      {/* Hero banner */}
      <div style={{
        backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url(${HERO_IMG})`,
        backgroundSize: "cover", backgroundPosition: "center",
        padding: "50px 32px", color: "#fff",
      }}>
        <h1 style={{ fontSize: "2.2rem", fontWeight: "800", marginBottom: "4px" }}>Admin Dashboard</h1>
        <p style={{ color: "#ccc" }}>Manage reservations, track occupancy, and keep service running smoothly.</p>
      </div>

      <div style={{ maxWidth: "1200px", margin: "32px auto", padding: "0 24px" }}>

        {/* Stats Grid */}
        {stats && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px", marginBottom: "28px" }}>
            {[
              { label: "Tonight's Reservations", value: stats.tonightCount, icon: "🍽️", accent: "#1565c0",
                img: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&q=60" },
              { label: "Weekly Covers", value: stats.weeklyCovers, icon: "👥", accent: "#2e7d32",
                img: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400&q=60" },
              { label: "Pending Confirmations", value: stats.pendingCount, icon: "⏳", accent: "#e65100",
                img: "https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=400&q=60" },
              { label: "Weekend Occupancy", value: `${stats.weekendOccupancy}%`, icon: "📊", accent: "#6a1b9a",
                img: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=400&q=60" },
            ].map((s, i) => (
              <div key={i} style={{
                borderRadius: "12px", overflow: "hidden",
                boxShadow: "0 2px 12px rgba(0,0,0,0.12)", position: "relative",
              }}>
                {/* Background image */}
                <div style={{
                  backgroundImage: `linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0.65)), url(${s.img})`,
                  backgroundSize: "cover", backgroundPosition: "center",
                  padding: "28px 20px",
                  borderTop: `4px solid ${s.accent}`,
                }}>
                  <div style={{ fontSize: "1.8rem", marginBottom: "8px" }}>{s.icon}</div>
                  <div style={{ fontSize: "2.2rem", fontWeight: "800", color: "#fff", lineHeight: 1 }}>{s.value}</div>
                  <div style={{ fontSize: "0.75rem", color: "#ddd", marginTop: "6px", textTransform: "uppercase", letterSpacing: "0.5px" }}>{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Filters + Table */}
        <div style={card}>
          <h2 style={{ marginBottom: "20px", fontSize: "1.2rem" }}>Reservations</h2>

          {/* Export button */}
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "12px" }}>
            <button onClick={() => {
              const headers = ["Ref,Guest,Email,Phone,Date,Time,Guests,Seating,Occasion,Status"];
              const rows = reservations.map(r =>
                `${r.refNumber},${r.fullName},${r.email},${r.phone},${r.date},${r.time},${r.guests},${r.seating},${r.occasion || ""},${r.status}`
              );
              const csv = [...headers, ...rows].join("\n");
              const blob = new Blob([csv], { type: "text/csv" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url; a.download = "reservations.csv"; a.click();
            }} style={{
              background: "#2e7d32", color: "#fff", border: "none",
              padding: "9px 20px", borderRadius: "6px", cursor: "pointer",
              fontWeight: "600", fontSize: "0.85rem",
            }}>
              ⬇ Export CSV
            </button>
          </div>

          {/* Filter row */}
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "20px", alignItems: "center" }}>
            <input style={{ ...inputStyle, flex: 2, minWidth: "180px" }}
              placeholder="Search by name or email..."
              value={search} onChange={e => setSearch(e.target.value)} />
            <select style={{ ...inputStyle, flex: 1, minWidth: "140px" }}
              value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              {STATUSES.map(s => <option key={s} value={s}>{s || "All Statuses"}</option>)}
            </select>
            <input style={{ ...inputStyle, flex: 1 }} type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} />
            <input style={{ ...inputStyle, flex: 1 }} type="date" value={toDate} onChange={e => setToDate(e.target.value)} />
            <button onClick={fetchReservations} style={{
              background: "#111", color: "#fff", border: "none",
              padding: "10px 24px", borderRadius: "6px", cursor: "pointer", fontWeight: "600",
            }}>Filter</button>
          </div>

          {error && <div style={{ color: "#c0392b", marginBottom: "12px" }}>{error}</div>}

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88rem" }}>
              <thead>
                <tr>
                  {["Ref","Guest","Email","Phone","Date","Time","Guests","Seating","Occasion","Status","Actions"].map(h => (
                    <th key={h} style={{
                      background: "#111", color: "#fff", padding: "10px 12px",
                      textAlign: "left", fontSize: "0.75rem", textTransform: "uppercase",
                      letterSpacing: "0.5px", whiteSpace: "nowrap",
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {reservations.length === 0 ? (
                  <tr><td colSpan="11" style={{ textAlign: "center", padding: "32px", color: "#999" }}>No reservations found.</td></tr>
                ) : reservations.map(r => (
                  <tr key={r.id} style={{ borderBottom: "1px solid #eee" }}>
                    <td style={{ padding: "10px 12px" }}><code style={{ fontSize: "0.78rem", background: "#f5f5f5", padding: "2px 6px", borderRadius: "4px" }}>{r.refNumber}</code></td>
                    <td style={{ padding: "10px 12px", fontWeight: "600" }}>{r.fullName}</td>
                    <td style={{ padding: "10px 12px", color: "#555" }}>{r.email}</td>
                    <td style={{ padding: "10px 12px", color: "#555" }}>{r.phone}</td>
                    <td style={{ padding: "10px 12px" }}>{r.date}</td>
                    <td style={{ padding: "10px 12px" }}>{r.time}</td>
                    <td style={{ padding: "10px 12px", textAlign: "center" }}>{r.guests}</td>
                    <td style={{ padding: "10px 12px" }}>{r.seating}</td>
                    <td style={{ padding: "10px 12px", color: "#555" }}>{r.occasion || "—"}</td>
                    <td style={{ padding: "10px 12px" }}><span style={statusStyle(r.status)}>{r.status}</span></td>
                    <td style={{ padding: "10px 12px", whiteSpace: "nowrap" }}>
                      {r.status === "pending" && (
                        <button style={btnStyle("#1e7e34")} onClick={() => updateStatus(r.id, "confirmed")}>Confirm</button>
                      )}
                      {r.status !== "cancelled" && r.status !== "no-show" && (
                        <button style={btnStyle("#c0392b")} onClick={() => handleCancel(r.id)}>Cancel</button>
                      )}
                      {r.status !== "no-show" && r.status !== "cancelled" && (
                        <button style={btnStyle("#856404")} onClick={() => updateStatus(r.id, "no-show")}>No-show</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
