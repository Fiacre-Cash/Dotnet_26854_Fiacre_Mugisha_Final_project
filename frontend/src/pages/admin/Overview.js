import { useEffect, useState } from "react";
import client from "../../api/client";

export default function Overview() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    client.get("/api/reservations/stats")
      .then(res => setStats(res.data))
      .catch(() => {});
  }, []);

  if (!stats) return <div>Loading statistics...</div>;

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#3182ce', background: '#ebf8ff' }}>🍽️</div>
          <div className="stat-content">
            <h3>Tonight's Guests</h3>
            <p>{stats.tonightCount}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#38a169', background: '#f0fff4' }}>👥</div>
          <div className="stat-content">
            <h3>Weekly Covers</h3>
            <p>{stats.weeklyCovers}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#dd6b20', background: '#feebc8' }}>⏳</div>
          <div className="stat-content">
            <h3>Pending</h3>
            <p>{stats.pendingCount}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#805ad5', background: '#faf5ff' }}>📊</div>
          <div className="stat-content">
            <h3>Weekend Occupancy</h3>
            <p>{stats.weekendOccupancy}%</p>
          </div>
        </div>
      </div>

      <div className="premium-card">
        <h2 style={{ marginBottom: "16px" }}>Recent Activity</h2>
        <p style={{ color: "#718096" }}>The dashboard overview provides a high-level summary. Use the sidebar to manage specific areas of your restaurant.</p>
        <div style={{ marginTop: "24px", height: "300px", background: "#f7fafc", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", color: "#a0aec0", border: "1px dashed #cbd5e0" }}>
          [Activity Chart Placeholder]
        </div>
      </div>
    </div>
  );
}
