import { useState, useEffect } from "react";
import { DEFAULT_TABLES } from "../../utils/defaultTables";

export default function TableManager() {
  const [tables, setTables] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem("admin_tables");
    if (saved) setTables(JSON.parse(saved));
    else setTables(DEFAULT_TABLES);
  }, []);

  const saveTables = (newTables) => {
    setTables(newTables);
    localStorage.setItem("admin_tables", JSON.stringify(newTables));
  };

  const cycleStatus = (id) => {
    const statuses = ["available", "reserved", "occupied"];
    const updated = tables.map(t => {
      if (t.id === id) {
        const nextIdx = (statuses.indexOf(t.status) + 1) % statuses.length;
        return { ...t, status: statuses[nextIdx] };
      }
      return t;
    });
    saveTables(updated);
  };

  const getStatusColor = (status) => {
    switch(status) {
      case "available": return "#38a169";
      case "occupied": return "#e53e3e";
      case "reserved": return "#dd6b20";
      default: return "#a0aec0";
    }
  };

  const availableCount = tables.filter(t => t.status === "available").length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 style={{ fontSize: "1.5rem", fontWeight: "700" }}>Table Management</h2>
          <p style={{ color: "#718096" }}>View live floor plan and update table statuses (Local Demo)</p>
        </div>
        <div style={{ background: "#e2e8f0", padding: "8px 16px", borderRadius: "8px", fontWeight: "bold" }}>
          <span style={{ color: "#2f855a", fontSize: "1.2rem", marginRight: "6px" }}>{availableCount}</span> 
          Tables Available
        </div>
      </div>

      <div className="premium-card" style={{ display: "flex", gap: "24px", minHeight: "60vh" }}>
        
        {/* Floor Plan Area */}
        <div style={{ flex: 3, background: "#f7fafc", border: "1px dashed #cbd5e0", borderRadius: "12px", position: "relative", minHeight: "500px", padding: "20px" }}>
          
          {tables.map(table => (
            <div 
              key={table.id}
              onClick={() => cycleStatus(table.id)}
              style={{
                position: "absolute",
                left: `${table.x}%`,
                top: `${table.y}%`,
                width: table.capacity >= 4 ? "90px" : "75px",
                height: table.type.includes("Booth") ? "90px" : table.capacity >= 4 ? "90px" : "75px",
                background: getStatusColor(table.status),
                color: "#fff",
                borderRadius: table.type.includes("Booth") ? "8px" : "50%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
                transition: "background 0.3s, transform 0.1s",
                border: "2px solid rgba(255,255,255,0.2)"
              }}
            >
              <div style={{ fontWeight: "800", fontSize: "1.2rem" }}>{table.id}</div>
              <div style={{ fontSize: "0.65rem", textTransform: "uppercase", marginBottom: "4px" }}>{table.capacity} pax</div>
              <div style={{ 
                fontSize: "0.6rem", 
                fontWeight: "700", 
                textTransform: "uppercase", 
                background: "rgba(0,0,0,0.25)", 
                padding: "2px 8px", 
                borderRadius: "12px" 
              }}>
                {table.status}
              </div>
            </div>
          ))}

          <div style={{ position: "absolute", bottom: "20px", right: "20px", display: "flex", gap: "16px", background: "white", padding: "12px", borderRadius: "8px", boxShadow: "0 2px 10px rgba(0,0,0,0.05)"}}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.8rem", fontWeight: "bold" }}>
              <div style={{ width: "12px", height: "12px", background: "#38a169", borderRadius: "50%" }}></div> Available
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.8rem", fontWeight: "bold" }}>
              <div style={{ width: "12px", height: "12px", background: "#dd6b20", borderRadius: "50%" }}></div> Reserved
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.8rem", fontWeight: "bold" }}>
              <div style={{ width: "12px", height: "12px", background: "#e53e3e", borderRadius: "50%" }}></div> Occupied
            </div>
          </div>
        </div>

        {/* Sidebar list */}
        <div style={{ flex: 1, minWidth: "250px" }}>
          <h3 style={{ marginBottom: "16px", fontSize: "1.1rem" }}>
            Table List
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {tables.map(t => (
              <div key={t.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px", border: "1px solid #edf2f7", borderRadius: "8px", background: "#fff" }}>
                <div>
                  <div style={{ fontWeight: "600" }}>Table {t.id}</div>
                  <div style={{ fontSize: "0.8rem", color: "#718096" }}>{t.type} • {t.capacity} pax</div>
                </div>
                <div style={{ color: getStatusColor(t.status), fontSize: "0.8rem", fontWeight: "700", textTransform: "uppercase", background: getStatusColor(t.status) + "20", padding: "4px 8px", borderRadius: "6px" }}>
                  {t.status}
                </div>
              </div>
            ))}
          </div>
          <p style={{ marginTop: "24px", fontSize: "0.85rem", color: "#a0aec0", fontStyle: "italic" }}>
            * Click on a table in the floor plan to cycle its status. Changes are saved locally.
          </p>
        </div>

      </div>
    </div>
  );
}
