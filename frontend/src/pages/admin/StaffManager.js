import { useState, useEffect } from "react";

const DEFAULT_STAFF = [
  { id: 1, name: "Alice Johnson", role: "Manager", email: "alice@fiacreeats.com", status: "Active" },
  { id: 2, name: "Bob Smith", role: "Chef", email: "bob@fiacreeats.com", status: "Active" },
  { id: 3, name: "Charlie Davis", role: "Host", email: "charlie@fiacreeats.com", status: "On Leave" },
  { id: 4, name: "Diana Prince", role: "Server", email: "diana@fiacreeats.com", status: "Active" },
];

export default function StaffManager() {
  const [staff, setStaff] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem("admin_staff");
    if (saved) setStaff(JSON.parse(saved));
    else setStaff(DEFAULT_STAFF);
  }, []);

  const saveStaff = (newStaff) => {
    setStaff(newStaff);
    localStorage.setItem("admin_staff", JSON.stringify(newStaff));
  };

  const deleteStaff = (id) => {
    if(window.confirm("Remove this staff member?")) {
      saveStaff(staff.filter(s => s.id !== id));
    }
  };

  const getRoleBadgeColor = (role) => {
    switch(role) {
      case "Manager": return { bg: "#faf5ff", text: "#805ad5" };
      case "Chef": return { bg: "#fff5f5", text: "#e53e3e" };
      case "Host": return { bg: "#ebf8ff", text: "#3182ce" };
      default: return { bg: "#edf2f7", text: "#4a5568" };
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 style={{ fontSize: "1.5rem", fontWeight: "700" }}>Staff & Users</h2>
          <p style={{ color: "#718096" }}>Manage restaurant personnel, roles, and system access (Local Demo)</p>
        </div>
        <button className="btn btn-primary" onClick={() => alert("Add Staff feature mock.")}>+ Invite Staff</button>
      </div>

      <div className="premium-card">
        <div className="table-container">
          <table className="premium-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Email</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {staff.length === 0 ? (
                <tr><td colSpan="5" style={{ textAlign: "center", padding: "40px", color: "#a0aec0" }}>No staff found.</td></tr>
              ) : staff.map(person => {
                const colors = getRoleBadgeColor(person.role);
                return (
                  <tr key={person.id}>
                    <td style={{ fontWeight: "600" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem", color: "#1a202c" }}>
                          {person.name.charAt(0)}
                        </div>
                        {person.name}
                      </div>
                    </td>
                    <td><span className="badge" style={{ background: colors.bg, color: colors.text, border: "none" }}>{person.role}</span></td>
                    <td style={{ color: "#4a5568" }}>{person.email}</td>
                    <td>
                      <span className="badge" style={{ background: person.status === "Active" ? "#f0fff4" : "#edf2f7", color: person.status === "Active" ? "#2f855a" : "#4a5568", border: "1px solid transparent" }}>
                        {person.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button className="btn btn-secondary" style={{ padding: "6px 12px", fontSize: "0.75rem" }} onClick={() => alert("Edit mock")}>Edit</button>
                        <button className="btn btn-danger" style={{ padding: "6px 12px", fontSize: "0.75rem" }} onClick={() => deleteStaff(person.id)}>Remove</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
