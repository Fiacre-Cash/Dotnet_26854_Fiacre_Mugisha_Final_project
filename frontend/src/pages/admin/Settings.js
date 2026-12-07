import { useState, useEffect } from "react";

export default function Settings() {
  const [settings, setSettings] = useState({
    restaurantName: "Fiacre Eats",
    contactEmail: "admin@fiacreeats.com",
    contactPhone: "+1 (555) 123-4567",
    currency: "USD",
    maxPartySize: 8,
    requireDeposit: false,
    operatingHours: "17:00 - 23:00"
  });

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const s = localStorage.getItem("admin_settings");
    if (s) setSettings(JSON.parse(s));
  }, []);

  const handleChange = (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setSettings({ ...settings, [e.target.name]: value });
  };

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem("admin_settings", JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 style={{ fontSize: "1.5rem", fontWeight: "700" }}>System Settings</h2>
          <p style={{ color: "#718096" }}>Configure your restaurant profiling and booking policies (Local Demo)</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="premium-card" style={{ maxWidth: "800px" }}>
        {saved && <div className="success" style={{ marginBottom: "24px" }}>Settings saved successfully!</div>}
        
        <h3 style={{ marginBottom: "16px", borderBottom: "1px solid #edf2f7", paddingBottom: "12px" }}>General Information</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "32px" }}>
          <div className="form-group">
            <label>Restaurant Name</label>
            <input type="text" className="form-control" name="restaurantName" value={settings.restaurantName} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Currency</label>
            <select className="form-control" name="currency" value={settings.currency} onChange={handleChange}>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </div>
          <div className="form-group">
            <label>Contact Email</label>
            <input type="email" className="form-control" name="contactEmail" value={settings.contactEmail} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Contact Phone</label>
            <input type="text" className="form-control" name="contactPhone" value={settings.contactPhone} onChange={handleChange} required />
          </div>
        </div>

        <h3 style={{ marginBottom: "16px", borderBottom: "1px solid #edf2f7", paddingBottom: "12px" }}>Reservation Policies</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "32px" }}>
          <div className="form-group">
            <label>Maximum Party Size (Online)</label>
            <input type="number" className="form-control" name="maxPartySize" value={settings.maxPartySize} onChange={handleChange} min="1" max="20" required />
          </div>
          <div className="form-group">
            <label>Operating Hours</label>
            <input type="text" className="form-control" name="operatingHours" value={settings.operatingHours} onChange={handleChange} placeholder="e.g. 17:00 - 23:00" required />
          </div>
          <div className="form-group" style={{ gridColumn: "span 2", display: "flex", alignItems: "center", gap: "10px" }}>
            <input type="checkbox" id="requireDeposit" name="requireDeposit" checked={settings.requireDeposit} onChange={handleChange} style={{ width: "auto" }} />
            <label htmlFor="requireDeposit" style={{ margin: 0, cursor: "pointer" }}>Require deposit for parties over 6</label>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button type="submit" className="btn btn-primary" style={{ padding: "10px 24px" }}>Save Settings</button>
        </div>
      </form>
    </div>
  );
}
