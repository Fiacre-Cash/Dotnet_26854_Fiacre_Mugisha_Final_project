import { useState, useEffect, useRef } from "react";
import client from "../api/client";
import { DEFAULT_TABLES } from "../utils/defaultTables";

const TIME_SLOTS = ["12:00","13:00","14:00","15:00","18:00","19:00","20:00","21:00"];
const SEATING = ["Any","Window","Terrace","Private Room","Bar Counter"];
const OCCASIONS = ["","Birthday","Anniversary","Business Dinner","Date Night","Other"];
const PAYMENT_METHODS = [
  {
    id: "mtn",
    label: "MTN MoMo",
    accent: "#ffcb05",
    text: "#1f2937",
    helper: "Enter the MTN MoMo number that will approve the RWF 10,000 deposit.",
    accountLabel: "MTN Number",
    accountPlaceholder: "07XXXXXXXX",
  },
  {
    id: "airtel",
    label: "Airtel Money",
    accent: "#e30613",
    text: "#ffffff",
    helper: "Enter the Airtel Money number that will receive the payment prompt.",
    accountLabel: "Airtel Number",
    accountPlaceholder: "07XXXXXXXX",
  },
  {
    id: "pos",
    label: "POS / Scan",
    accent: "#111111",
    text: "#ffffff",
    helper: "Scan the code below with your banking or wallet app, then complete the deposit on your phone.",
    accountLabel: "Payer Name",
    accountPlaceholder: "Full name on the payment app",
  },
];
const QR_PATTERN = [
  "111111100100101111111",
  "100000101001001000001",
  "101110101111101011101",
  "101110100010101011101",
  "101110101110101011101",
  "100000100000101000001",
  "111111101010101111111",
  "000000001110100000000",
  "111011111001011001010",
  "010001000111000111100",
  "001111101101110010001",
  "111000011001010110111",
  "101011110101111001001",
  "000000001001000001010",
  "111111101100111011011",
  "100000100011010010010",
  "101110101101010111000",
  "101110100011000001110",
  "101110101010111001001",
  "100000101110010010111",
  "111111100001011100001",
];

const HERO_IMG = "https://images.unsplash.com/photo-1424847651672-bf20a4b0982b?w=1200&q=80";
const PREFILL_KEY = "reservation_prefill";

const parseJwtPayload = () => {
  if (typeof window === "undefined") return null;
  try {
    const token = localStorage.getItem("token");
    if (!token) return null;
    return JSON.parse(atob(token.split(".")[1]));
  } catch {
    return null;
  }
};

const normalizeWalletNumber = (phone = "") => {
  const digits = String(phone).replace(/\D/g, "");
  if (digits.startsWith("250") && digits.length === 12) return `0${digits.slice(3)}`;
  if (digits.length > 10) return digits.slice(-10);
  return digits;
};

const getStoredPrefill = () => {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(PREFILL_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const getInitialReservationForm = () => {
  const profile = parseJwtPayload() || {};
  const saved = getStoredPrefill();
  return {
    fullName: saved.fullName || profile.name || "",
    email: saved.email || profile.email || "",
    phone: saved.phone || "",
    date: "",
    time: "",
    guests: "",
    seating: "Any",
    occasion: "",
    specialRequests: "",
  };
};

const getInitialPaymentDetails = () => {
  const profile = parseJwtPayload() || {};
  const saved = getStoredPrefill();
  return {
    accountNumber: saved.paymentAccountNumber || normalizeWalletNumber(saved.phone || ""),
    accountName: saved.paymentAccountName || saved.fullName || profile.name || "",
    transactionNote: saved.paymentNote || "",
  };
};

const isBlank = (value) => !String(value || "").trim();

const guessPaymentMethodId = (paymentMethod = "") => {
  const method = paymentMethod.toLowerCase();
  if (method.includes("airtel")) return "airtel";
  if (method.includes("pos") || method.includes("scan")) return "pos";
  return "mtn";
};

export default function Reservation() {
  const [form, setForm] = useState(getInitialReservationForm);
  const [confirmation, setConfirmation] = useState(null);
  const [error, setError] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [cancelError, setCancelError] = useState(null);
  const [search, setSearch] = useState("");
  const [tables, setTables] = useState([]);

  const [showPayment, setShowPayment] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [viewReceipt, setViewReceipt] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("mtn");
  const [paymentDetails, setPaymentDetails] = useState(getInitialPaymentDetails);
  const dbAutofillAppliedRef = useRef(false);

  const loadReservations = async () => {
    try {
      const res = await client.get("/api/reservations/my");
      const list = Array.isArray(res.data) ? res.data : [];
      setReservations(list);

      if (!dbAutofillAppliedRef.current && list.length > 0) {
        const latest = list[0];
        const inferredMethodId = guessPaymentMethodId(latest.paymentMethod);

        setForm((current) => ({
          ...current,
          fullName: isBlank(current.fullName) ? (latest.fullName || current.fullName) : current.fullName,
          email: isBlank(current.email) ? (latest.email || current.email) : current.email,
          phone: isBlank(current.phone) ? (latest.phone || current.phone) : current.phone,
        }));

        setPaymentMethod((current) => (current === "mtn" ? inferredMethodId : current));
        setPaymentDetails((current) => ({
          ...current,
          accountNumber: isBlank(current.accountNumber) ? (
            latest.paymentMethod?.toLowerCase().includes("pos")
              ? current.accountNumber
              : latest.paymentAccount || normalizeWalletNumber(latest.phone || "")
          ) : current.accountNumber,
          accountName: isBlank(current.accountName) ? (latest.fullName || current.accountName) : current.accountName,
          transactionNote: isBlank(current.transactionNote) ? (latest.paymentNote || current.transactionNote) : current.transactionNote,
        }));

        localStorage.setItem(PREFILL_KEY, JSON.stringify({
          fullName: latest.fullName || "",
          email: latest.email || "",
          phone: latest.phone || "",
          paymentAccountNumber: latest.paymentMethod?.toLowerCase().includes("pos") ? "" : (latest.paymentAccount || ""),
          paymentAccountName: latest.fullName || "",
          paymentNote: latest.paymentNote || "",
        }));

        dbAutofillAppliedRef.current = true;
      }
    } catch {
      // Keep the page usable if the refresh fails transiently.
    }
  };

  useEffect(() => {
    loadReservations();
      
    const saved = localStorage.getItem("admin_tables");
    if (saved) setTables(JSON.parse(saved));
    else setTables(DEFAULT_TABLES);

    const refreshOnFocus = () => {
      if (!document.hidden) loadReservations();
    };

    const intervalId = window.setInterval(loadReservations, 15000);
    window.addEventListener("focus", refreshOnFocus);
    document.addEventListener("visibilitychange", refreshOnFocus);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", refreshOnFocus);
      document.removeEventListener("visibilitychange", refreshOnFocus);
    };
  }, []);

  useEffect(() => {
    // Keep payment fields convenient: if still blank, derive from reservation contact details.
    setPaymentDetails((current) => ({
      ...current,
      accountName: current.accountName || form.fullName || "",
      accountNumber: current.accountNumber || normalizeWalletNumber(form.phone || ""),
    }));
  }, [form.fullName, form.phone]);

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));
  const setPaymentField = (field) => (e) => setPaymentDetails((current) => ({ ...current, [field]: e.target.value }));
  const selectedMethod = PAYMENT_METHODS.find((method) => method.id === paymentMethod) || PAYMENT_METHODS[0];

  // Triggers the payment modal instead of instantly submitting
  const initiateBooking = (e) => {
    e.preventDefault();
    setError(null);
    setConfirmation(null);
    setPaymentDetails((current) => ({
      ...current,
      accountName: current.accountName || form.fullName || "",
      accountNumber: current.accountNumber || normalizeWalletNumber(form.phone || ""),
    }));
    setShowPayment(true);
  };

  // Submits the actual booking after "payment" is successful
  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    setIsProcessing(true);
    
    // Simulate payment gateway delay
    setTimeout(async () => {
      try {
        const payload = {
          ...form,
          paymentMethod: selectedMethod.label,
          paymentAccount: paymentMethod === "pos" ? paymentDetails.accountName : paymentDetails.accountNumber,
          paymentStatus: "paid",
          paymentNote: paymentDetails.transactionNote,
        };
        localStorage.setItem(PREFILL_KEY, JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          paymentAccountNumber: paymentDetails.accountNumber,
          paymentAccountName: paymentDetails.accountName,
          paymentNote: paymentDetails.transactionNote,
        }));
        const res = await client.post("/api/reservations", payload);
        setConfirmation(res.data);
        setForm((current) => ({
          ...current,
          date: "",
          time: "",
          guests: "",
          seating: "Any",
          occasion: "",
          specialRequests: "",
        }));
        setPaymentMethod("mtn");
        setPaymentDetails((current) => ({
          ...current,
          transactionNote: "",
        }));
        await loadReservations();
        setShowPayment(false);
      } catch (err) {
        setError(err.response?.data?.message || "Booking failed during creation.");
        setShowPayment(false);
      } finally {
        setIsProcessing(false);
      }
    }, 1500);
  };

  const handleCancel = async (id) => {
    setCancelError(null);
    try {
      await client.delete(`/api/reservations/${id}`);
      await loadReservations();
    } catch (err) {
      setCancelError(err.response?.data?.message || "Could not cancel");
    }
  };

  const filtered = reservations.filter(r =>
    r.date?.includes(search) || r.fullName?.toLowerCase().includes(search.toLowerCase())
  );

  const inputStyle = {
    width: "100%", padding: "11px 14px", border: "1px solid #ddd",
    borderRadius: "6px", fontSize: "0.95rem", fontFamily: "inherit",
    background: "#fafafa", marginTop: "4px",
  };
  const labelStyle = { fontSize: "0.82rem", fontWeight: "600", color: "#444" };

  return (
    <div>
      {/* Page hero banner */}
      <div style={{
        backgroundImage: `linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0.55)), url(${HERO_IMG})`,
        backgroundSize: "cover", backgroundPosition: "center",
        padding: "60px 20px", textAlign: "center", color: "#fff",
      }}>
        <h1 style={{ fontSize: "2.8rem", fontWeight: "800", marginBottom: "8px" }}>Reserve a Table</h1>
        <p style={{ color: "#ddd", fontSize: "1.1rem" }}>A RWF 10,000 deposit is required to secure your booking.</p>
      </div>

      <div style={{ maxWidth: "1100px", margin: "40px auto", padding: "0 24px" }}>

        {/* Two-column layout: form + side image */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: "32px", alignItems: "start" }}>

          {/* Booking Form */}
          <div style={{ background: "#fff", borderRadius: "12px", padding: "36px", boxShadow: "0 2px 16px rgba(0,0,0,0.08)" }}>

            {confirmation && (
              <div style={{ background: "#eafaf1", border: "1px solid #1e7e34", borderRadius: "8px", padding: "20px 24px", marginBottom: "24px" }}>
                <h3 style={{ color: "#1e7e34", marginBottom: "12px" }}>✓ Deposit Paid & Booking Submitted</h3>
                <p><strong>Reference:</strong> {confirmation.refNumber}</p>
                <p><strong>Name:</strong> {confirmation.fullName}</p>
                <p><strong>Payment:</strong> {confirmation.paymentMethod}</p>
                {confirmation.paymentAccount && <p><strong>Paid With:</strong> {confirmation.paymentAccount}</p>}
                <p><strong>Payment Status:</strong> {confirmation.paymentStatus}</p>
                <p><strong>Status:</strong> Pending Admin Acceptance</p>
                <p style={{ marginTop: "12px", fontSize: "0.85rem", color: "#555", fontStyle: "italic" }}>
                  Once accepted by the restaurant, your official receipt will be available in your dashboard below.
                </p>
              </div>
            )}
            {error && <div style={{ background: "#fdf3f2", border: "1px solid #c0392b", color: "#c0392b", padding: "12px 16px", borderRadius: "6px", marginBottom: "16px" }}>{error}</div>}

            <form onSubmit={initiateBooking}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
                <div><label style={labelStyle}>Full Name *</label><input style={inputStyle} type="text" value={form.fullName} onChange={set("fullName")} placeholder="Jane Smith" required /></div>
                <div><label style={labelStyle}>Email Address *</label><input style={inputStyle} type="email" value={form.email} onChange={set("email")} placeholder="jane@example.com" required /></div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
                <div><label style={labelStyle}>Phone Number *</label><input style={inputStyle} type="tel" value={form.phone} onChange={set("phone")} placeholder="+1 555 000 0000" required /></div>
                <div><label style={labelStyle}>Party Size *</label><input style={inputStyle} type="number" min="1" max="20" value={form.guests} onChange={set("guests")} placeholder="2" required /></div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
                <div><label style={labelStyle}>Date *</label><input style={inputStyle} type="date" value={form.date} onChange={set("date")} required /></div>
                <div>
                  <label style={labelStyle}>Time Slot *</label>
                  <select style={inputStyle} value={form.time} onChange={set("time")} required>
                    <option value="">Select a time</option>
                    {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
                <div>
                  <label style={labelStyle}>Select Table</label>
                  <select style={inputStyle} value={form.seating} onChange={set("seating")} required>
                    <option value="">Choose an available table</option>
                    <option value="Any">Any Available Table</option>
                    {tables.filter(t => t.status === "available").map(t => (
                      <option key={t.id} value={t.id}>
                        Table {t.id} ({t.type}, {t.capacity} pax)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Occasion</label>
                  <select style={inputStyle} value={form.occasion} onChange={set("occasion")}>
                    {OCCASIONS.map(o => <option key={o} value={o}>{o || "None"}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ marginBottom: "20px" }}>
                <label style={labelStyle}>Dietary Requirements & Special Requests</label>
                <textarea style={{ ...inputStyle, resize: "vertical" }} rows="3" value={form.specialRequests} onChange={set("specialRequests")}
                  placeholder="Allergies, dietary needs, special arrangements..." />
              </div>
              <button type="submit" style={{
                width: "100%", background: "#111", color: "#fff",
                padding: "14px", border: "none", borderRadius: "6px",
                fontSize: "1rem", fontWeight: "600", cursor: "pointer",
              }}>Confirm Reservation</button>
            </form>
          </div>

          {/* Side panel */}
          <div>
            <div style={{ background: "#fff", borderRadius: "12px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", marginBottom: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <h3 style={{ fontSize: "1.1rem", margin: 0 }}>Live Table Status</h3>
                <span style={{ background: "#e6ffed", color: "#1e7e34", padding: "4px 10px", borderRadius: "12px", fontSize: "0.8rem", fontWeight: "700" }}>
                  {tables.filter(t => t.status === "available").length} Available
                </span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                {tables.map(t => (
                  <div key={t.id} style={{
                    padding: "8px", borderRadius: "6px", textAlign: "center",
                    border: t.status === 'available' ? "1px solid #38a169" : "1px solid #e2e8f0",
                    background: t.status === 'available' ? "#f0fff4" : "#edf2f7",
                    color: t.status === 'available' ? "#2f855a" : "#a0aec0"
                  }}>
                    <strong style={{ display: "block", fontSize: "0.9rem" }}>{t.id}</strong>
                    <span style={{ fontSize: "0.7rem", textTransform: "uppercase" }}>{t.capacity} pax</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ background: "#fff", borderRadius: "12px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}>
              <h3 style={{ marginBottom: "16px", fontSize: "1.1rem" }}>Good to Know</h3>
              {[
                { icon: "🕐", text: "Reservations held for 15 minutes" },
                { icon: "👥", text: "Groups over 8 — call us directly" },
                { icon: "🎂", text: "Special occasions — mention in requests" },
                { icon: "🌿", text: "Dietary needs accommodated with notice" },
                { icon: "📞", text: "+250 788 123 456" },
              ].map((item, i) => (
                <div key={i} style={{ display: "flex", gap: "12px", marginBottom: "12px", fontSize: "0.9rem", color: "#555" }}>
                  <span>{item.icon}</span><span>{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* My Reservations */}
        <div style={{ background: "#fff", borderRadius: "12px", padding: "32px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", marginTop: "32px" }}>
          <h2 style={{ marginBottom: "16px" }}>My Reservations</h2>
          <input style={{ ...inputStyle, marginBottom: "16px" }} placeholder="Search by name or date..."
            value={search} onChange={e => setSearch(e.target.value)} />
          {cancelError && <div style={{ color: "#c0392b", marginBottom: "12px" }}>{cancelError}</div>}
          {filtered.length === 0
            ? <p style={{ textAlign: "center", color: "#999", padding: "24px" }}>No reservations found.</p>
            : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
                  <thead>
                    <tr>{["Ref","Date","Time","Guests","Seating","Payment","Status","Action"].map(h =>
                      <th key={h} style={{ background: "#111", color: "#fff", padding: "10px 12px", textAlign: "left", fontSize: "0.78rem", textTransform: "uppercase" }}>{h}</th>
                    )}</tr>
                  </thead>
                  <tbody>
                    {filtered.map(r => (
                      <tr key={r.id} style={{ borderBottom: "1px solid #eee" }}>
                        <td style={{ padding: "10px 12px" }}><code style={{ fontSize: "0.8rem" }}>{r.refNumber}</code></td>
                        <td style={{ padding: "10px 12px" }}>{r.date}</td>
                        <td style={{ padding: "10px 12px" }}>{r.time}</td>
                        <td style={{ padding: "10px 12px" }}>{r.guests}</td>
                        <td style={{ padding: "10px 12px" }}>{r.seating}</td>
                        <td style={{ padding: "10px 12px" }}>
                          <div>{r.paymentMethod || "Not recorded"}</div>
                          <div style={{ fontSize: "0.78rem", color: "#718096" }}>{r.paymentStatus || "unpaid"}</div>
                        </td>
                        <td style={{ padding: "10px 12px" }}>
                          <span style={{
                            padding: "3px 10px", borderRadius: "12px", fontSize: "0.75rem", fontWeight: "600",
                            background: r.status === "confirmed" ? "#d4edda" : r.status === "cancelled" ? "#f8d7da" : "#fff3cd",
                            color: r.status === "confirmed" ? "#155724" : r.status === "cancelled" ? "#721c24" : "#856404",
                          }}>{r.status}</span>
                        </td>
                        <td style={{ padding: "10px 12px" }}>
                          {r.status === "confirmed" && (
                            <button onClick={() => setViewReceipt(r)} style={{
                              background: "#38a169", color: "#fff", border: "none",
                              padding: "5px 12px", borderRadius: "4px", cursor: "pointer", fontSize: "0.8rem", marginRight: "8px"
                            }}>Receipt</button>
                          )}
                          {r.status !== "cancelled" &&
                            <button onClick={() => handleCancel(r.id)} style={{
                              background: "#c0392b", color: "#fff", border: "none",
                              padding: "5px 12px", borderRadius: "4px", cursor: "pointer", fontSize: "0.8rem",
                            }}>Cancel</button>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          }
        </div>
      </div>

      {/* Payment Modal */}
      {showPayment && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000}}>
          <div style={{ background: "#fff", padding: "32px", borderRadius: "12px", width: "100%", maxWidth: "400px", boxShadow: "0 10px 25px rgba(0,0,0,0.2)" }}>
            <h2 style={{ marginBottom: "8px" }}>Complete Payment</h2>
            <p style={{ color: "#718096", marginBottom: "24px", fontSize: "0.9rem" }}>Choose how to pay the RWF 10,000 deposit, then submit the booking.</p>
            <form onSubmit={handlePaymentSubmit}>
              <div style={{ marginBottom: "20px" }}>
                <label style={{ ...labelStyle, display: "block", marginBottom: "10px" }}>Payment Method</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "10px" }}>
                  {PAYMENT_METHODS.map((method) => {
                    const active = paymentMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setPaymentMethod(method.id)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "12px",
                          width: "100%",
                          padding: "14px 16px",
                          borderRadius: "10px",
                          border: active ? `2px solid ${method.accent}` : "1px solid #d1d5db",
                          background: active ? "#f8fafc" : "#fff",
                          cursor: "pointer",
                          textAlign: "left",
                        }}
                      >
                        <span>
                          <span style={{
                            display: "inline-block",
                            padding: "4px 10px",
                            borderRadius: "999px",
                            background: method.accent,
                            color: method.text,
                            fontSize: "0.72rem",
                            fontWeight: "700",
                            textTransform: "uppercase",
                            letterSpacing: "0.04em",
                            marginBottom: "6px",
                          }}>{method.label}</span>
                          <span style={{ display: "block", color: "#4b5563", fontSize: "0.84rem" }}>{method.helper}</span>
                        </span>
                        <span style={{
                          width: "18px",
                          height: "18px",
                          borderRadius: "999px",
                          border: active ? `5px solid ${method.accent}` : "2px solid #cbd5e1",
                          flexShrink: 0,
                        }} />
                      </button>
                    );
                  })}
                </div>
              </div>

              {(paymentMethod === "mtn" || paymentMethod === "airtel") && (
                <>
                  <div style={{ marginBottom: "16px" }}>
                    <label style={labelStyle}>{selectedMethod.accountLabel}</label>
                    <input
                      style={inputStyle}
                      value={paymentDetails.accountNumber}
                      onChange={setPaymentField("accountNumber")}
                      placeholder={selectedMethod.accountPlaceholder}
                      required
                    />
                  </div>
                  <div style={{ marginBottom: "16px" }}>
                    <label style={labelStyle}>Account Name</label>
                    <input
                      style={inputStyle}
                      value={paymentDetails.accountName}
                      onChange={setPaymentField("accountName")}
                      placeholder="Name registered on the wallet"
                      required
                    />
                  </div>
                </>
              )}

              {paymentMethod === "pos" && (
                <div style={{ marginBottom: "20px" }}>
                  <div style={{
                    border: "1px solid #e5e7eb",
                    borderRadius: "12px",
                    padding: "18px",
                    background: "#f8fafc",
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                      <div>
                        <div style={{ fontWeight: "700", color: "#111827" }}>Scan To Pay</div>
                        <div style={{ color: "#6b7280", fontSize: "0.84rem" }}>Use your mobile banking, MTN, or Airtel app to scan.</div>
                      </div>
                      <div style={{ fontWeight: "700", color: "#111827" }}>RWF 10,000</div>
                    </div>

                    <div style={{
                      width: "210px",
                      margin: "0 auto 14px",
                      padding: "10px",
                      background: "#fff",
                      borderRadius: "12px",
                      boxShadow: "0 1px 6px rgba(0,0,0,0.08)",
                    }}>
                      <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(21, 1fr)",
                        gap: "2px",
                        aspectRatio: "1 / 1",
                      }}>
                        {QR_PATTERN.join("").split("").map((cell, index) => (
                          <span
                            key={index}
                            style={{
                              display: "block",
                              width: "100%",
                              height: "100%",
                              background: cell === "1" ? "#111" : "#fff",
                            }}
                          />
                        ))}
                      </div>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <label style={labelStyle}>{selectedMethod.accountLabel}</label>
                      <input
                        style={inputStyle}
                        value={paymentDetails.accountName}
                        onChange={setPaymentField("accountName")}
                        placeholder={selectedMethod.accountPlaceholder}
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              <div style={{ marginBottom: "24px" }}>
                <label style={labelStyle}>Payment Note</label>
                <input
                  style={inputStyle}
                  value={paymentDetails.transactionNote}
                  onChange={setPaymentField("transactionNote")}
                  placeholder="Optional reference, phone suffix, or cashier note"
                />
              </div>

              <div style={{ display: "flex", gap: "12px" }}>
                <button type="button" onClick={() => setShowPayment(false)} style={{ flex: 1, padding: "12px", border: "1px solid #cbd5e0", background: "transparent", borderRadius: "6px", cursor: "pointer" }} disabled={isProcessing}>Cancel</button>
                <button type="submit" style={{ flex: 2, padding: "12px", background: "#111", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "bold" }} disabled={isProcessing}>
                  {isProcessing ? "Processing..." : `Pay With ${selectedMethod.label}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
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
            
            <div style={{ textAlign: "center", marginTop: "32px", fontSize: "0.8rem", color: "#a0aec0", fontStyle: "italic" }}>
              Please present this receipt upon arrival.
            </div>

            <button onClick={() => setViewReceipt(null)} style={{ width: "100%", marginTop: "32px", padding: "14px", background: "#f7fafc", border: "1px solid #e2e8f0", borderRadius: "6px", cursor: "pointer", fontWeight: "bold", color: "#4a5568" }}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
