import { useState, useEffect } from "react";
import { DEFAULT_MENU } from "../utils/defaultMenu";

const TAG_COLORS = {
  vegetarian: "#2e7d32",
  vegan: "#1565c0",
  "gluten-free": "#e65100",
  "contains nuts": "#6a1b9a",
};

function Tag({ label }) {
  return (
    <span style={{
      background: TAG_COLORS[label] || "#555",
      color: "#fff", fontSize: "0.7rem",
      padding: "2px 8px", borderRadius: "12px",
      marginRight: "4px", textTransform: "capitalize",
    }}>{label}</span>
  );
}

function Section({ title, items }) {
  return (
    <div style={{ marginBottom: "56px" }}>
      <h2 style={{
        fontSize: "1.5rem", fontWeight: "700",
        borderBottom: "2px solid #111", paddingBottom: "10px", marginBottom: "24px",
      }}>{title}</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "20px" }}>
        {items.map((item, i) => (
          <div key={i} style={{
            background: "#fff", borderRadius: "10px",
            boxShadow: "0 2px 10px rgba(0,0,0,0.07)", overflow: "hidden",
          }}>
            <img src={item.img} alt={item.name}
              style={{ width: "100%", height: "180px", objectFit: "cover" }} />
            <div style={{ padding: "16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "6px" }}>
                <span style={{ fontWeight: "700", fontSize: "1rem" }}>{item.name}</span>
                <span style={{ fontWeight: "700", color: "#111" }}>RWF {Number(item.price).toLocaleString()}</span>
              </div>
              <p style={{ color: "#666", fontSize: "0.88rem", marginBottom: "10px" }}>{item.desc}</p>
              <div>{item.tags.map(t => <Tag key={t} label={t} />)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Menu() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem("admin_menu_items");
    if (saved) {
      const parsed = JSON.parse(saved);
      // Migration: If the old items exist, ignore them and use the new default menu
      if (parsed.length > 0 && !parsed[0].hasOwnProperty("img")) {
        setItems(DEFAULT_MENU);
      } else {
        setItems(parsed);
      }
    } else {
      setItems(DEFAULT_MENU);
    }
  }, []);

  const availableItems = items.filter(item => item.available);
  
  const starters = availableItems.filter(i => i.category === "Starters");
  const mains = availableItems.filter(i => i.category === "Mains");
  const desserts = availableItems.filter(i => i.category === "Desserts");
  const beverages = availableItems.filter(i => i.category === "Beverages");

  return (
    <div style={{ maxWidth: "1100px", margin: "40px auto", padding: "0 24px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "40px" }}>
        <h1 style={{ fontSize: "2.2rem" }}>Our Menu</h1>
        <span style={{
          background: "#e8f5e9", color: "#2e7d32",
          padding: "6px 14px", borderRadius: "20px",
          fontSize: "0.85rem", fontWeight: "600",
        }}>🌿 Spring 2026</span>
      </div>
      {starters.length > 0 && <Section title="Starters" items={starters} />}
      {mains.length > 0 && <Section title="Mains" items={mains} />}
      {desserts.length > 0 && <Section title="Desserts" items={desserts} />}
      {beverages.length > 0 && <Section title="Beverages" items={beverages} />}
    </div>
  );
}
