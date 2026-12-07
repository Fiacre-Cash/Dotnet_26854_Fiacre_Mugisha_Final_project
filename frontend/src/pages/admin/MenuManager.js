import { useState, useEffect } from "react";
import { DEFAULT_MENU } from "../../utils/defaultMenu";

export default function MenuManager() {
  const [items, setItems] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newItem, setNewItem] = useState({ name: "", category: "Starters", price: "", available: true });

  useEffect(() => {
    const saved = localStorage.getItem("admin_menu_items");
    if (saved) {
      const parsed = JSON.parse(saved);
      // If the locally saved items are from the old mock version (missing 'img' or 'desc')
      // we force an overwrite with the new full customer menu so the admin can see everything.
      if (parsed.length > 0 && !parsed[0].hasOwnProperty("img")) {
        setItems(DEFAULT_MENU);
        localStorage.setItem("admin_menu_items", JSON.stringify(DEFAULT_MENU));
      } else {
        setItems(parsed);
      }
    } else {
      setItems(DEFAULT_MENU);
      localStorage.setItem("admin_menu_items", JSON.stringify(DEFAULT_MENU));
    }
  }, []);

  const saveMenu = (newItems) => {
    setItems(newItems);
    localStorage.setItem("admin_menu_items", JSON.stringify(newItems));
  };

  const toggleAvailability = (id) => {
    const updated = items.map(item => item.id === id ? { ...item, available: !item.available } : item);
    saveMenu(updated);
  };

  const deleteItem = (id) => {
    const updated = items.filter(item => item.id !== id);
    saveMenu(updated);
  };

  const addItem = (e) => {
    e.preventDefault();
    if (!newItem.name || !newItem.price) return;
    const added = [...items, { 
      ...newItem, 
      id: Date.now(),
      desc: "Freshly prepared by our chef",
      tags: [],
      img: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80"
    }];
    saveMenu(added);
    setNewItem({ name: "", category: "Starters", price: "", available: true });
    setShowModal(false);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 style={{ fontSize: "1.5rem", fontWeight: "700" }}>Menu Management</h2>
          <p style={{ color: "#718096" }}>Update offerings, adjust pricing, and toggle item availability (Local Demo)</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Item</button>
      </div>

      <div className="premium-card">
        <div className="table-container">
          <table className="premium-table">
            <thead>
              <tr>
                <th>Item Name</th>
                <th>Category</th>
                <th>Price ($)</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr><td colSpan="5" style={{ textAlign: "center", padding: "40px", color: "#a0aec0" }}>No menu items found.</td></tr>
              ) : items.map(item => (
                <tr key={item.id}>
                  <td style={{ fontWeight: "600" }}>{item.name}</td>
                  <td><span className="badge" style={{ background: "#edf2f7", color: "#4a5568" }}>{item.category}</span></td>
                  <td>RWF {Number(item.price).toLocaleString()}</td>
                  <td>
                    <span className={`badge ${item.available ? 'confirmed' : 'cancelled'}`}>
                      {item.available ? 'Available' : 'Sold Out'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button className="btn btn-secondary" style={{ padding: "6px 12px", fontSize: "0.75rem" }} onClick={() => toggleAvailability(item.id)}>
                        {item.available ? "Mark Sold Out" : "Mark Available"}
                      </button>
                      <button className="btn btn-danger" style={{ padding: "6px 12px", fontSize: "0.75rem" }} onClick={() => deleteItem(item.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000}}>
          <div className="premium-card" style={{ width: "100%", maxWidth: "400px" }}>
            <h3 style={{ marginBottom: "20px" }}>Add New Menu Item</h3>
            <form onSubmit={addItem}>
              <div className="form-group">
                <label>Item Name</label>
                <input className="form-control" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select className="form-control" value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})}>
                  <option>Starters</option>
                  <option>Mains</option>
                  <option>Desserts</option>
                  <option>Beverages</option>
                </select>
              </div>
              <div className="form-group">
                <label>Price (RWF)</label>
                <input type="number" className="form-control" value={newItem.price} onChange={e => setNewItem({...newItem, price: e.target.value})} required />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "24px" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Item</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
