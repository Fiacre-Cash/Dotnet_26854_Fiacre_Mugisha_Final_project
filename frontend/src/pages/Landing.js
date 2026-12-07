import { Link } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import client from "../api/client";

const IMGS = {
  hero: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1600&q=80",
  chef: "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=800&q=80",
  dining: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80",
  special: "https://images.unsplash.com/photo-1558030006-450675393462?w=800&q=80",
  gallery: [
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80",
    "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=600&q=80",
    "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80",
    "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600&q=80",
  ],
};

// Scroll animation hook
function useFadeIn() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.15 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return [ref, visible];
}

function FadeSection({ children, style = {} }) {
  const [ref, visible] = useFadeIn();
  return (
    <div ref={ref} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0)" : "translateY(40px)",
      transition: "opacity 0.7s ease, transform 0.7s ease",
      ...style,
    }}>
      {children}
    </div>
  );
}

export default function Landing() {
  const token = localStorage.getItem("token");
  const [weeklyCount, setWeeklyCount] = useState(null);

  useEffect(() => {
    // Try to fetch live stats — fallback to a demo number if not logged in
    client.get("/api/reservations/stats")
      .then(res => setWeeklyCount(res.data.weeklyCovers || 0))
      .catch(() => setWeeklyCount(12)); // demo fallback
  }, []);

  return (
    <div>
      {/* CSS for counter animation */}
      <style>{`
        @keyframes countUp { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
        .count-badge { animation: countUp 0.6s ease forwards; }
      `}</style>

      {/* Hero */}
      <section style={{
        minHeight: "92vh",
        backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.7)), url(${IMGS.hero})`,
        backgroundSize: "cover", backgroundPosition: "center",
        display: "flex", alignItems: "center", justifyContent: "center",
        textAlign: "center", color: "#fff", padding: "60px 20px",
      }}>
        <div>
          <p style={{ fontSize: "0.85rem", letterSpacing: "4px", textTransform: "uppercase", color: "#ddd", marginBottom: "16px" }}>
            Fine Dining · Unforgettable Moments
          </p>
          <h1 style={{ fontSize: "4.5rem", fontWeight: "800", letterSpacing: "3px", marginBottom: "16px" }}>
            Fiacre Eats
          </h1>
          <p style={{ fontSize: "1.3rem", color: "#ccc", marginBottom: "16px" }}>
            Where every meal tells a story
          </p>

          {/* Live reservation counter */}
          {weeklyCount !== null && (
            <p className="count-badge" style={{
              display: "inline-block", background: "rgba(201,168,76,0.2)",
              border: "1px solid #c9a84c", color: "#c9a84c",
              padding: "6px 20px", borderRadius: "20px",
              fontSize: "0.9rem", marginBottom: "32px",
            }}>
              🍽️ {weeklyCount} tables booked this week
            </p>
          )}

          <br />
          <Link to={token ? "/book" : "/register"} style={{
            display: "inline-block", background: "#c9a84c", color: "#111",
            padding: "16px 44px", borderRadius: "4px", textDecoration: "none",
            fontWeight: "700", fontSize: "1rem", letterSpacing: "1px",
            boxShadow: "0 4px 20px rgba(201,168,76,0.4)",
          }}>
            Reserve a Table
          </Link>
        </div>
      </section>

      {/* Info Strip */}
      <FadeSection>
        <section style={{ background: "#f0ede8", padding: "48px 40px", display: "flex", justifyContent: "center", flexWrap: "wrap" }}>
          {[
            { icon: "🕐", title: "Opening Hours", lines: ["Mon–Fri: 12:00 – 22:00", "Sat–Sun: 11:00 – 23:00"] },
            { icon: "📍", title: "Address", lines: ["KG 7 Ave, Kiyovu", "Kigali, Rwanda"] },
            { icon: "📞", title: "Contact", lines: ["+250 729 174 211", "hello@fiacre-eats.rw"] },
          ].map((item, i, arr) => (
            <div key={i} style={{
              display: "flex", alignItems: "flex-start", gap: "16px",
              padding: "16px 48px",
              borderRight: i < arr.length - 1 ? "1px solid #ddd" : "none",
              minWidth: "220px",
            }}>
              <span style={{ fontSize: "2rem" }}>{item.icon}</span>
              <div>
                <strong style={{ display: "block", marginBottom: "6px" }}>{item.title}</strong>
                {item.lines.map((l, j) => <p key={j} style={{ fontSize: "0.9rem", color: "#555" }}>{l}</p>)}
              </div>
            </div>
          ))}
        </section>
      </FadeSection>

      {/* Tonight's Special Banner */}
      <FadeSection>
        <section style={{
          background: "#1a1a1a", color: "#fff",
          padding: "0", overflow: "hidden",
        }}>
          <div style={{ maxWidth: "1100px", margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", alignItems: "stretch" }}>
            <img src={IMGS.special} alt="Tonight's Special"
              style={{ width: "100%", height: "360px", objectFit: "cover" }} />
            <div style={{ padding: "48px 48px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
              <span style={{ background: "#c9a84c", color: "#111", fontSize: "0.75rem", fontWeight: "700", padding: "4px 12px", borderRadius: "12px", display: "inline-block", marginBottom: "16px", width: "fit-content", letterSpacing: "1px" }}>
                TONIGHT'S SPECIAL
              </span>
              <h2 style={{ fontSize: "2rem", fontWeight: "800", marginBottom: "12px" }}>Grilled Beef Brochette</h2>
              <p style={{ color: "#aaa", lineHeight: "1.8", marginBottom: "20px" }}>
                Rwandan spiced beef skewers, roasted plantain, house chimichurri sauce and seasonal greens.
                Chef Uwase's signature dish — available tonight only.
              </p>
              <p style={{ color: "#c9a84c", fontWeight: "700", fontSize: "1.2rem", marginBottom: "24px" }}>RWF 22,000</p>
              <Link to={token ? "/book" : "/register"} style={{
                display: "inline-block", background: "#c9a84c", color: "#111",
                padding: "12px 28px", borderRadius: "4px", textDecoration: "none",
                fontWeight: "700", width: "fit-content",
              }}>Reserve for Tonight</Link>
            </div>
          </div>
        </section>
      </FadeSection>

      {/* About */}
      <FadeSection>
        <section style={{ maxWidth: "1100px", margin: "80px auto", padding: "0 40px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "60px", alignItems: "center" }}>
          <div>
            <h2 style={{ fontSize: "1.8rem", marginBottom: "16px" }}>Our Philosophy</h2>
            <p style={{ color: "#555", lineHeight: "1.9", marginBottom: "24px" }}>
              At Fiacre Eats, we believe dining is more than sustenance — it is an experience.
              Every dish is crafted from locally sourced, seasonal ingredients, prepared with
              classical technique and modern creativity. We invite you to slow down, savour, and connect.
            </p>
            <h2 style={{ fontSize: "1.8rem", marginBottom: "16px" }}>Meet the Chef</h2>
            <p style={{ color: "#555", lineHeight: "1.9" }}>
              Executive Chef <strong>Uwase Marie</strong> brings 15 years of culinary excellence
              to every plate. Trained in Nairobi and refined in Paris, her cuisine blends
              East African tradition with modern French technique.
            </p>
          </div>
          <div>
            <img src={IMGS.chef} alt="Chef at work"
              style={{ width: "100%", height: "420px", objectFit: "cover", borderRadius: "12px", boxShadow: "0 8px 32px rgba(0,0,0,0.15)" }} />
          </div>
        </section>
      </FadeSection>

      {/* Gallery */}
      <FadeSection>
        <section style={{ padding: "0 40px 80px", maxWidth: "1100px", margin: "0 auto" }}>
          <h2 style={{ fontSize: "1.8rem", marginBottom: "24px", textAlign: "center" }}>Gallery</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px" }}>
            {IMGS.gallery.map((src, i) => (
              <img key={i} src={src} alt={`Gallery ${i + 1}`}
                style={{ width: "100%", height: "200px", objectFit: "cover", borderRadius: "8px" }} />
            ))}
          </div>
        </section>
      </FadeSection>

      {/* Menu Preview */}
      <FadeSection>
        <section style={{ background: "#111", color: "#fff", padding: "80px 40px", textAlign: "center" }}>
          <h2 style={{ fontSize: "2.2rem", marginBottom: "48px" }}>A Taste of Our Menu</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "24px", maxWidth: "900px", margin: "0 auto 40px" }}>
            {[
              { title: "Starters", items: ["Grilled Tilapia Bites", "Burrata & Tomato"] },
              { title: "Mains", items: ["Grilled Beef Brochette", "Pan-Roasted Nile Perch"] },
              { title: "Desserts", items: ["Chocolate Fondant", "Passion Fruit Tart"] },
            ].map((c, i) => (
              <div key={i} style={{ background: "#1e1e1e", borderRadius: "10px", padding: "28px", textAlign: "left" }}>
                <h3 style={{ color: "#c9a84c", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "2px", marginBottom: "16px" }}>{c.title}</h3>
                {c.items.map((item, j) => <p key={j} style={{ color: "#ccc", fontSize: "0.9rem", marginBottom: "8px" }}>{item}</p>)}
              </div>
            ))}
          </div>
          <Link to="/menu" style={{
            display: "inline-block", border: "2px solid #c9a84c", color: "#c9a84c",
            padding: "12px 32px", borderRadius: "4px", textDecoration: "none", fontWeight: "600",
          }}>View Full Menu</Link>
        </section>
      </FadeSection>

      {/* Contact & Social */}
      <FadeSection>
        <section style={{ background: "#f7f7f5", padding: "80px 40px" }}>
          <div style={{ maxWidth: "900px", margin: "0 auto", textAlign: "center" }}>
            <h2 style={{ fontSize: "2rem", marginBottom: "12px" }}>Get in Touch</h2>
            <p style={{ color: "#555", marginBottom: "48px" }}>
              Reach us directly by phone or find us on social media — we'd love to hear from you.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "24px", marginBottom: "48px" }}>
              {[
                { icon: "📞", title: "Call Us", main: "+250 729 174 211", sub: "Mon–Sun, 10:00 – 22:00", href: "tel:+250729174211", color: "#111" },
                { icon: "💬", title: "WhatsApp", main: "Chat with us", sub: "Quick replies guaranteed", href: "https://wa.me/250729174211", color: "#25D366" },
                { icon: "✉️", title: "Email", main: "hello@fiacre-eats.rw", sub: "We reply within 24 hours", href: "mailto:hello@fiacre-eats.rw", color: "#111" },
              ].map((c, i) => (
                <div key={i} style={{ background: "#fff", borderRadius: "12px", padding: "28px", boxShadow: "0 2px 10px rgba(0,0,0,0.06)" }}>
                  <div style={{ fontSize: "2.2rem", marginBottom: "12px" }}>{c.icon}</div>
                  <h3 style={{ marginBottom: "8px", fontSize: "1rem" }}>{c.title}</h3>
                  <a href={c.href} target="_blank" rel="noreferrer" style={{ color: c.color, fontWeight: "700", fontSize: "1rem", textDecoration: "none" }}>{c.main}</a>
                  <p style={{ color: "#888", fontSize: "0.85rem", marginTop: "6px" }}>{c.sub}</p>
                </div>
              ))}
            </div>
            <h3 style={{ marginBottom: "20px", fontSize: "1.1rem", color: "#444" }}>Follow Us</h3>
            <div style={{ display: "flex", justifyContent: "center", gap: "16px", flexWrap: "wrap" }}>
              {[
                { name: "Instagram", icon: "📸", color: "#E1306C", url: "https://instagram.com/fiacre.eats" },
                { name: "Facebook", icon: "👍", color: "#1877F2", url: "https://facebook.com/fiacre.eats" },
                { name: "Twitter / X", icon: "🐦", color: "#333", url: "https://twitter.com/fiacre_eats" },
                { name: "TikTok", icon: "🎵", color: "#010101", url: "https://tiktok.com/@fiacre.eats" },
              ].map((s, i) => (
                <a key={i} href={s.url} target="_blank" rel="noreferrer" style={{
                  display: "flex", alignItems: "center", gap: "8px",
                  background: s.color, color: "#fff", padding: "10px 20px",
                  borderRadius: "8px", textDecoration: "none", fontWeight: "600", fontSize: "0.9rem",
                }}>
                  <span>{s.icon}</span> {s.name}
                </a>
              ))}
            </div>
          </div>
        </section>
      </FadeSection>

      {/* Private Dining */}
      <FadeSection>
        <section style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.65), rgba(0,0,0,0.65)), url(${IMGS.dining})`,
          backgroundSize: "cover", backgroundPosition: "center",
          padding: "100px 40px", textAlign: "center", color: "#fff",
        }}>
          <h2 style={{ fontSize: "2.2rem", marginBottom: "16px" }}>Private Dining</h2>
          <p style={{ color: "#ccc", lineHeight: "1.9", marginBottom: "32px", maxWidth: "600px", margin: "0 auto 32px" }}>
            Host your next celebration, corporate dinner, or intimate gathering in our
            exclusive private dining room. Seats up to 20 guests with a dedicated sommelier
            and personalised menu.
          </p>
          <Link to={token ? "/book" : "/register"} style={{
            display: "inline-block", background: "#c9a84c", color: "#111",
            padding: "14px 40px", borderRadius: "4px", textDecoration: "none", fontWeight: "700",
          }}>Make a Reservation</Link>
        </section>
      </FadeSection>

      {/* Footer */}
      <footer style={{ background: "#111", color: "#888", padding: "40px 32px" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "24px" }}>
          <div>
            <p style={{ color: "#fff", fontWeight: "700", fontSize: "1.1rem", marginBottom: "8px" }}>Fiacre Eats</p>
            <p style={{ fontSize: "0.85rem" }}>KG 7 Ave, Kiyovu, Kigali, Rwanda</p>
            <p style={{ fontSize: "0.85rem" }}>+250 729 174 211</p>
            <p style={{ fontSize: "0.85rem" }}>hello@fiacre-eats.rw</p>
          </div>
          <div>
            <p style={{ color: "#fff", fontWeight: "600", marginBottom: "8px" }}>Follow Us</p>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              {["📸 Instagram", "👍 Facebook", "🐦 Twitter", "🎵 TikTok"].map((s, i) => (
                <span key={i} style={{ fontSize: "0.82rem", color: "#aaa" }}>{s}</span>
              ))}
            </div>
          </div>
          <div style={{ fontSize: "0.82rem", alignSelf: "flex-end" }}>
            © 2026 Fiacre Eats · All rights reserved
          </div>
        </div>
      </footer>
    </div>
  );
}
