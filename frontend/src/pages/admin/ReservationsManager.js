import { useEffect, useState } from "react";
import client from "../../api/client";

const STATUSES = ["", "pending", "confirmed", "cancelled", "no-show"];

export default function ReservationsManager() {
  const [reservations, setReservations] = useState([]);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [viewReceipt, setViewReceipt] = useState(null);
  const [newRes, setNewRes] = useState({
    fullName: "", email: "", phone: "", date: "", time: "", guests: "2", seating: "any", occasion: "", specialRequests: "",
    paymentMethod: "", paymentAccount: "", paymentStatus: "unpaid", paymentNote: ""
  });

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
    fetchReservations();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await client.patch(`/api/reservations/${id}/status`, { status });
      fetchReservations();
    } catch { setError("Failed to update status."); }
  };

  const handleCancel = async (id) => {
    try {
      if(window.confirm("Are you sure you want to permanently delete this reservation?")) {
        await client.delete(`/api/reservations/${id}`);
        fetchReservations();
      }
    } catch { setError("Failed to cancel."); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await client.post('/api/reservations', newRes);
      
      // Instantly inject the newly created reservation into the table for immediate feedback
      setReservations(prevReservations => {
        // We put the new reservation at the very top of the list
        return [res.data, ...prevReservations];
      });
      
      setShowModal(false);
      setNewRes({
        fullName: "", email: "", phone: "", date: "", time: "", guests: "2", seating: "any", occasion: "", specialRequests: "",
        paymentMethod: "", paymentAccount: "", paymentStatus: "unpaid", paymentNote: ""
      });
      
      // Optionally fetch again to ensure everything is perfectly synced and sorted by the database
      fetchReservations();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create reservation.");
    }
  };

  const exportCSV = () => {
    const headers = ["Ref,Guest,Email,Phone,Date,Time,Guests,Seating,Occasion,Payment Method,Payment Account,Payment Status,Status"];
    const rows = reservations.map(r =>
      `${r.refNumber},${r.fullName},${r.email},${r.phone},${r.date},${r.time},${r.guests},${r.seating},${r.occasion || ""},${r.paymentMethod || ""},${r.paymentAccount || ""},${r.paymentStatus || ""},${r.status}`
    );
    const csv = [...headers, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `reservations-${new Date().toISOString().split('T')[0]}.csv`; a.click();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 style={{ fontSize: "1.5rem", fontWeight: "700" }}>Manage Reservations</h2>
          <p style={{ color: "#718096" }}>View, filter, and manage upcoming bookings.</p>
        </div>
        <div style={{ display: "flex", gap: "12px" }}>
          <button className="btn btn-secondary" onClick={exportCSV}>
            ⬇ Export CSV
          </button>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            + Add Reservation
          </button>
        </div>
      </div>

      <div className="premium-card">
        {/* Filter row */}
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "24px", alignItems: "center" }}>
          <div style={{ flex: 2, minWidth: "200px" }}>
            <input className="form-control"
              placeholder="Search by name or email..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div style={{ flex: 1, minWidth: "140px" }}>
            <select className="form-control"
              value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              {STATUSES.map(s => <option key={s} value={s}>{s || "All Statuses"}</option>)}
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <input className="form-control" type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} />
          </div>
          <div style={{ flex: 1 }}>
            <input className="form-control" type="date" value={toDate} onChange={e => setToDate(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={fetchReservations}>Filter</button>
        </div>

        {error && <div className="error" style={{ marginBottom: "16px" }}>{error}</div>}

        <div className="table-container">
          <table className="premium-table">
            <thead>
              <tr>
                {["Ref","Guest","Contact","Date & Time","Pax","Details","Status","Actions"].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {reservations.length === 0 ? (
                <tr><td colSpan="8" style={{ textAlign: "center", padding: "40px", color: "#a0aec0" }}>No reservations found.</td></tr>
              ) : reservations.map(r => (
                <tr key={r.id}>
                  <td><code style={{ background: "#edf2f7", padding: "4px 8px", borderRadius: "6px", fontSize: "0.8rem", color: "#4a5568" }}>{r.refNumber}</code></td>
                  <td style={{ fontWeight: "600" }}>{r.fullName}</td>
                  <td>
                    <div style={{ fontSize: "0.85rem", color: "#4a5568" }}>{r.phone}</div>
                    <div style={{ fontSize: "0.8rem", color: "#718096" }}>{r.email}</div>
                  </td>
                  <td>
                    <div>{r.date}</div>
                    <div style={{ fontSize: "0.85rem", color: "#718096" }}>{r.time}</div>
                  </td>
                  <td style={{ textAlign: "center", fontWeight: "600" }}>{r.guests}</td>
                  <td>
                    <div style={{ fontSize: "0.85rem" }}>{r.seating === 'any' ? 'Any Table' : r.seating}</div>
                    {r.occasion && <div style={{ fontSize: "0.8rem", color: "#d69e2e" }}>★ {r.occasion}</div>}
                    {(r.paymentMethod || r.paymentStatus) && (
                      <div style={{ marginTop: "6px", fontSize: "0.78rem", color: "#4a5568" }}>
                        <div>{r.paymentMethod || "Manual / none"}</div>
                        <div style={{ color: "#718096" }}>
                          {(r.paymentAccount || "No account")} · {r.paymentStatus || "unpaid"}
                        </div>
                      </div>
                    )}
                  </td>
                  <td><span className={`badge ${r.status}`}>{r.status}</span></td>
                  <td>
                    <div style={{ display: "flex", gap: "8px" }}>
                      {r.status === "pending" && (
                        <button className="btn btn-success" style={{ padding: "6px 12px", fontSize: "0.75rem" }} onClick={() => updateStatus(r.id, "confirmed")}>Accept</button>
                      )}
                      {r.status === "confirmed" && (
                        <button style={{ background: "#38a169", color: "#fff", border: "none", padding: "6px 12px", borderRadius: "4px", fontSize: "0.75rem", cursor: "pointer" }} onClick={() => setViewReceipt(r)}>Receipt</button>
                      )}
                      {(r.status === "pending" || r.status === "confirmed") && (
                        <>
                          <button className="btn btn-secondary" style={{ padding: "6px 12px", fontSize: "0.75rem" }} onClick={() => updateStatus(r.id, "no-show")}>No-show</button>
                          <button className="btn btn-danger" style={{ padding: "6px 12px", fontSize: "0.75rem" }} onClick={() => updateStatus(r.id, "cancelled")}>Reject</button>
                        </>
                      )}
                      {(r.status === "cancelled" || r.status === "no-show") && (
                        <button className="btn btn-danger" style={{ padding: "6px 12px", fontSize: "0.75rem" }} onClick={() => handleCancel(r.id)}>Delete</button>
                      )}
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
          <div className="premium-card" style={{ width: "100%", maxWidth: "500px", maxHeight: "90vh", overflowY: "auto" }}>
            <h3 style={{ marginBottom: "20px" }}>Create Manual Reservation</h3>
            <form onSubmit={handleCreate}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label>Full Name *</label>
                  <input className="form-control" required value={newRes.fullName} onChange={e => setNewRes({...newRes, fullName: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Email *</label>
                  <input type="email" className="form-control" required value={newRes.email} onChange={e => setNewRes({...newRes, email: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Phone *</label>
                  <input type="text" className="form-control" required value={newRes.phone} onChange={e => setNewRes({...newRes, phone: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Guests *</label>
                  <input type="number" min="1" className="form-control" required value={newRes.guests} onChange={e => setNewRes({...newRes, guests: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Date *</label>
                  <input type="date" className="form-control" required value={newRes.date} onChange={e => setNewRes({...newRes, date: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Time *</label>
                  <input type="time" className="form-control" required value={newRes.time} onChange={e => setNewRes({...newRes, time: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Seating Preference</label>
                  <select className="form-control" value={newRes.seating} onChange={e => setNewRes({...newRes, seating: e.target.value})}>
                    <option value="any">Any Table</option>
                    <option value="indoor">Indoor</option>
                    <option value="outdoor">Outdoor / Patio</option>
                    <option value="bar">Bar</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Occasion</label>
                  <input type="text" className="form-control" placeholder="e.g. Birthday" value={newRes.occasion} onChange={e => setNewRes({...newRes, occasion: e.target.value})} />
                </div>
                <div className="form-group" style={{ gridColumn: "span 2" }}>
                  <label>Special Requests</label>
                  <textarea className="form-control" rows="2" value={newRes.specialRequests} onChange={e => setNewRes({...newRes, specialRequests: e.target.value})}></textarea>
                </div>
                <div className="form-group">
                  <label>Payment Method</label>
                  <select className="form-control" value={newRes.paymentMethod} onChange={e => setNewRes({...newRes, paymentMethod: e.target.value})}>
                    <option value="">No payment recorded</option>
                    <option value="MTN MoMo">MTN MoMo</option>
                    <option value="Airtel Money">Airtel Money</option>
                    <option value="POS / Scan">POS / Scan</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Payment Account</label>
                  <input className="form-control" value={newRes.paymentAccount} onChange={e => setNewRes({...newRes, paymentAccount: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Payment Status</label>
                  <select className="form-control" value={newRes.paymentStatus} onChange={e => setNewRes({...newRes, paymentStatus: e.target.value})}>
                    <option value="unpaid">Unpaid</option>
                    <option value="paid">Paid</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Payment Note</label>
                  <input className="form-control" value={newRes.paymentNote} onChange={e => setNewRes({...newRes, paymentNote: e.target.value})} />
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "24px" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Reservation</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewReceipt && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000}}>
          <div style={{ background: "#fff", padding: "40px", borderRadius: "8px", width: "100%", maxWidth: "450px", boxShadow: "0 10px 25px rgba(0,0,0,0.2)" }}>
            <div style={{ textAlign: "center", borderBottom: "1px dashed #cbd5e0", paddingBottom: "24px", marginBottom: "24px" }}>
              <h2 style={{ margin: 0, fontSize: "2rem", letterSpacing: "2px" }}>Fiacre Eats</h2>
              <p style={{ color: "#718096", margin: "4px 0 0 0", fontSize: "0.85rem" }}>KG 7 Ave, Kiyovu, Kigali</p>
            </div>
            
            <h3 style={{ textAlign: "center", textTransform: "uppercase", letterSpacing: "2px", fontSize: "1rem", marginBottom: "24px" }}>Official Receipt</h3>
            
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px", fontSize: "0.95rem" }}>
              <strong style={{ color: "#718096" }}>Reference No:</strong>
              <span>{viewReceipt.refNumber}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px", fontSize: "0.95rem" }}>
              <strong style={{ color: "#718096" }}>Guest Name:</strong>
              <span>{viewReceipt.fullName}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px", fontSize: "0.95rem" }}>
              <strong style={{ color: "#718096" }}>Date & Time:</strong>
              <span>{viewReceipt.date} at {viewReceipt.time}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px", fontSize: "0.95rem" }}>
              <strong style={{ color: "#718096" }}>Table / Pax:</strong>
              <span>Table {viewReceipt.seating} ({viewReceipt.guests} Guests)</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "24px", fontSize: "0.95rem" }}>
              <strong style={{ color: "#718096" }}>Status:</strong>
              <span style={{ color: "#2f855a", fontWeight: "bold" }}>ACCEPTED</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px", fontSize: "0.95rem" }}>
              <strong style={{ color: "#718096" }}>Payment Method:</strong>
              <span>{viewReceipt.paymentMethod || "Not recorded"}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "24px", fontSize: "0.95rem" }}>
              <strong style={{ color: "#718096" }}>Payment Status:</strong>
              <span style={{ textTransform: "capitalize" }}>{viewReceipt.paymentStatus || "unpaid"}</span>
            </div>
            
            <div style={{ borderTop: "2px solid #1a202c", paddingTop: "16px", display: "flex", justifyContent: "space-between", fontSize: "1.2rem", fontWeight: "bold" }}>
              <span>Deposit Paid:</span>
              <span>RWF 10,000</span>
            </div>
            
            <button onClick={() => setViewReceipt(null)} style={{ width: "100%", marginTop: "32px", padding: "14px", background: "#f7fafc", border: "1px solid #e2e8f0", borderRadius: "6px", cursor: "pointer", fontWeight: "bold", color: "#4a5568" }}>
              Close Receipt
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
