import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "../styles/global.css";

export default function AdminLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const token = localStorage.getItem("token");
  let userName = "Admin User";
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      userName = payload.name || userName;
    } catch {}
  }

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  const menuItems = [
    { name: "Overview", path: "/admin", icon: "📊" },
    { name: "Reservations", path: "/admin/reservations", icon: "🗓️" },
    { name: "Menu Management", path: "/admin/menu", icon: "🍽️" },
    { name: "Table Management", path: "/admin/tables", icon: "🪑" },
    { name: "Staff & Users", path: "/admin/staff", icon: "👥" },
    { name: "Settings", path: "/admin/settings", icon: "⚙️" },
  ];

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className={`admin-sidebar ${collapsed ? "collapsed" : ""}`}>
        <div className="sidebar-header">
          {!collapsed && <h2>Fiacre Eats Admin</h2>}
          {collapsed && <h2>FE</h2>}
          <button className="toggle-btn" onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? "»" : "«"}
          </button>
        </div>
        
        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <Link 
              key={item.path} 
              to={item.path} 
              className={`nav-item ${location.pathname === item.path ? "active" : ""}`}
            >
              <span className="icon">{item.icon}</span>
              {!collapsed && <span className="label">{item.name}</span>}
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          {!collapsed && <div className="user-info">{userName}</div>}
          <button className="logout-btn" onClick={handleLogout}>
            {!collapsed ? "Logout" : "🚪"}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <header className="admin-header">
          <div className="header-title">
            <h1>{menuItems.find(i => i.path === location.pathname)?.name || "Dashboard"}</h1>
          </div>
        </header>
        <div className="admin-content">
          {children}
        </div>
      </main>
    </div>
  );
}
