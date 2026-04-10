import { useState, useEffect, useCallback } from "react";

const CATEGORIES = [
  { id: "all", label: "All", icon: "✦" },
  { id: "ingredients", label: "Ingredients", icon: "🌿" },
  { id: "cuisine", label: "Cuisines", icon: "🍜" },
  { id: "technique", label: "Techniques", icon: "🔥" },
  { id: "drinks", label: "Drinks", icon: "🥂" },
  { id: "dietary", label: "Dietary", icon: "🌱" },
];

const PLATFORMS = [
  { id: "all", label: "All Platforms" },
  { id: "TikTok", label: "TikTok" },
  { id: "Instagram", label: "Instagram" },
  { id: "YouTube", label: "YouTube" },
  { id: "Pinterest", label: "Pinterest" },
  { id: "Reddit", label: "Reddit" },
  { id: "Food Blogs", label: "Food Blogs" },
];

const COUNTRIES = [
  { id: "all", label: "🌍 Global" },
  { id: "USA", label: "🇺🇸 USA" },
  { id: "UK", label: "🇬🇧 UK" },
  { id: "Australia", label: "🇦🇺 Australia" },
  { id: "Japan", label: "🇯🇵 Japan" },
  { id: "South Korea", label: "🇰🇷 South Korea" },
  { id: "Italy", label: "🇮🇹 Italy" },
  { id: "Mexico", label: "🇲🇽 Mexico" },
  { id: "India", label: "🇮🇳 India" },
  { id: "Germany", label: "🇩🇪 Germany" },
  { id: "Netherlands", label: "🇳🇱 Netherlands" },
  { id: "Belgium", label: "🇧🇪 Belgium" },
  { id: "Austria", label: "🇦🇹 Austria" },
];

const LONGEVITY_TYPES = [
  { id: "all", label: "All" },
  { id: "long-term", label: "🌊 Long-Term Shift" },
  { id: "short-term", label: "⚡ Short-Term Hype" },
];

const PLATFORM_STYLES = {
  TikTok: { bg: "rgba(255,45,85,0.15)", color: "#ff2d55", border: "rgba(255,45,85,0.35)" },
  Instagram: { bg: "rgba(225,48,108,0.15)", color: "#e1306c", border: "rgba(225,48,108,0.35)" },
  YouTube: { bg: "rgba(255,80,80,0.15)", color: "#ff5050", border: "rgba(255,80,80,0.35)" },
  Pinterest: { bg: "rgba(230,0,35,0.15)", color: "#e60023", border: "rgba(230,0,35,0.35)" },
  Reddit: { bg: "rgba(255,87,0,0.15)", color: "#ff5700", border: "rgba(255,87,0,0.35)" },
  "Food Blogs": { bg: "rgba(76,201,151,0.15)", color: "#4cc997", border: "rgba(76,201,151,0.35)" },
  "Google Trends": { bg: "rgba(66,133,244,0.15)", color: "#4285f4", border: "rgba(66,133,244,0.35)" },
  Twitter: { bg: "rgba(29,161,242,0.15)", color: "#1da1f2", border: "rgba(29,161,242,0.35)" },
};

const CAT_GRADIENTS = {
  ingredients: ["#a8ff78", "#78ffd6"],
  cuisine: ["#f7971e", "#ffd200"],
  technique: ["#f953c6", "#b91d73"],
  drinks: ["#4facfe", "#00f2fe"],
  dietary: ["#43e97b", "#38f9d7"],
  default: ["#fa709a", "#fee140"],
};

function getCatGradient(cat) {
  const g = CAT_GRADIENTS[cat] || CAT_GRADIENTS.default;
  return `linear-gradient(135deg, ${g[0]}, ${g[1]})`;
}

function HeatBar({ heat }) {
  const colors = ["#4cc997", "#a8ff78", "#ffd200", "#f7971e", "#ff4444"];
  return (
    <div style={{ display: "flex", gap: 3 }}>
      {[1, 2, 3, 4, 5].map(i => (
        <div key={i} style={{
          width: 18, height: 6, borderRadius: 4,
          background: i <= heat ? colors[i - 1] : "rgba(255,255,255,0.1)",
          boxShadow: i <= heat ? `0 0 8px ${colors[i - 1]}99` : "none",
        }} />
      ))}
    </div>
  );
}

function PlatformBadge({ platform }) {
  const s = PLATFORM_STYLES[platform] || { bg: "rgba(180,180,180,0.1)", color: "#aaa", border: "rgba(180,180,180,0.2)" };
  return (
    <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: 0.4, padding: "3px 9px", borderRadius: 20, background: s.bg, color: s.color, border: `1px solid ${s.border}`, whiteSpace: "nowrap" }}>
      {platform}
    </span>
  );
}

function LongevityBadge({ type }) {
  const isLong = type === "long-term";
  return (
    <span style={{
      fontSize: 10, fontWeight: 700, letterSpacing: 0.4, padding: "3px 10px", borderRadius: 20,
      background: isLong ? "rgba(67,233,123,0.15)" : "rgba(250,112,154,0.15)",
      color: isLong ? "#43e97b" : "#fa709a",
      border: `1px solid ${isLong ? "rgba(67,233,123,0.35)" : "rgba(250,112,154,0.35)"}`,
      whiteSpace: "nowrap",
    }}>
      {isLong ? "🌊 Long-Term Shift" : "⚡ Short-Term Hype"}
    </span>
  );
}

function CountryBadges({ countries }) {
  if (!countries?.length) return null;
  return (
    <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
      {countries.slice(0, 4).map(c => {
        const found = COUNTRIES.find(x => x.id === c);
        return (
          <span key={c} style={{ fontSize: 11, padding: "2px 9px", borderRadius: 20, background: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.65)", border: "1px solid rgba(255,255,255,0.12)", whiteSpace: "nowrap" }}>
            {found ? found.label : c}
          </span>
        );
      })}
    </div>
  );
}

function TrendCard({ trend, index }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div
      style={{ borderRadius: 18, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)", overflow: "hidden", cursor: "pointer", transition: "transform 0.2s,box-shadow 0.2s", animationDelay: `${index * 0.06}s`, animation: "fadeUp 0.5s ease both" }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 16px 50px rgba(0,0,0,0.5)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}
    >
      <div style={{ height: 3, background: getCatGradient(trend.category) }} />
      <div style={{ padding: "22px 26px" }} onClick={() => setExpanded(v => !v)}>
        <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", gap: 7, flexWrap: "wrap", alignItems: "center", marginBottom: 10 }}>
              {trend.longevity && <LongevityBadge type={trend.longevity} />}
              {trend.platforms?.slice(0, 3).map(p => <PlatformBadge key={p} platform={p} />)}
            </div>
            <h3 style={{ margin: "0 0 8px", fontFamily: "'Fraunces',Georgia,serif", fontSize: 21, fontWeight: 900, color: "#fff", lineHeight: 1.2 }}>{trend.title}</h3>
            <div style={{ marginBottom: 10 }}><CountryBadges countries={trend.countries} /></div>
            <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.7, color: "rgba(255,255,255,0.55)" }}>{trend.summary}</p>
          </div>
          <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 14 }}>
            <div style={{ width: 40, height: 40, borderRadius: "50%", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, color: "rgba(255,255,255,0.5)", transform: expanded ? "rotate(45deg)" : "none", transition: "transform 0.25s" }}>+</div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 9, letterSpacing: 1.5, textTransform: "uppercase", color: "rgba(255,255,255,0.25)", marginBottom: 6 }}>Heat</div>
              <HeatBar heat={trend.heat} />
            </div>
          </div>
        </div>
      </div>

      {expanded && (
        <div style={{ padding: "0 26px 26px", animation: "fadeUp 0.3s ease" }}>
          <div style={{ height: 1, background: "rgba(255,255,255,0.07)", margin: "0 0 22px" }} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 16 }}>
            <div style={{ padding: 16, borderRadius: 12, background: "rgba(67,233,123,0.06)", border: "1px solid rgba(67,233,123,0.2)" }}>
              <div style={{ fontSize: 9, letterSpacing: 2, textTransform: "uppercase", color: "#43e97b", marginBottom: 8, fontWeight: 700 }}>🍽 Menu / Recipe Angle</div>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,0.8)", lineHeight: 1.65 }}>{trend.menuAngle}</div>
            </div>
            <div style={{ padding: 16, borderRadius: 12, background: "rgba(250,209,47,0.06)", border: "1px solid rgba(250,209,47,0.2)" }}>
              <div style={{ fontSize: 9, letterSpacing: 2, textTransform: "uppercase", color: "#fad12f", marginBottom: 8, fontWeight: 700 }}>📦 Product Opportunity</div>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,0.8)", lineHeight: 1.65 }}>{trend.productAngle}</div>
            </div>
          </div>

          {trend.longevityReason && (
            <div style={{ padding: "14px 16px", borderRadius: 12, marginBottom: 16, background: trend.longevity === "long-term" ? "rgba(67,233,123,0.05)" : "rgba(250,112,154,0.05)", border: `1px solid ${trend.longevity === "long-term" ? "rgba(67,233,123,0.2)" : "rgba(250,112,154,0.2)"}` }}>
              <div style={{ fontSize: 9, letterSpacing: 2, textTransform: "uppercase", color: trend.longevity === "long-term" ? "#43e97b" : "#fa709a", marginBottom: 6, fontWeight: 700 }}>
                {trend.longevity === "long-term" ? "🌊 Why this is a lasting shift" : "⚡ Why this is short-term hype"}
              </div>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", lineHeight: 1.6 }}>{trend.longevityReason}</div>
            </div>
          )}

          {trend.links?.length > 0 && (
            <div>
              <div style={{ fontSize: 9, letterSpacing: 2, textTransform: "uppercase", color: "rgba(255,255,255,0.28)", marginBottom: 10, fontWeight: 700 }}>📎 Related Articles & Sources</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                {trend.links.map((link, i) => (
                  <a key={i} href={link.url} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}
                    style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 15px", borderRadius: 10, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", textDecoration: "none", transition: "all 0.15s" }}
                    onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.09)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.18)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; }}
                  >
                    <span style={{ fontSize: 18 }}>{link.emoji || "🔗"}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, color: "rgba(255,255,255,0.85)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{link.title}</div>
                      <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", marginTop: 2 }}>{link.source}</div>
                    </div>
                    <span style={{ fontSize: 13, color: "rgba(255,255,255,0.22)" }}>↗</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function FilterPill({ active, onClick, children }) {
  return (
    <button onClick={onClick} style={{
      padding: "7px 16px", borderRadius: 30, cursor: "pointer",
      background: active ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.05)",
      border: `1px solid ${active ? "rgba(255,255,255,0.38)" : "rgba(255,255,255,0.09)"}`,
      color: active ? "#fff" : "rgba(255,255,255,0.42)",
      fontSize: 12, fontWeight: active ? 700 : 400,
      transition: "all 0.15s", whiteSpace: "nowrap",
    }}
      onMouseEnter={e => !active && (e.currentTarget.style.background = "rgba(255,255,255,0.09)")}
      onMouseLeave={e => !active && (e.currentTarget.style.background = "rgba(255,255,255,0.05)")}
    >{children}</button>
  );
}

function StatCard({ label, value, gradient, icon }) {
  return (
    <div style={{ flex: 1, minWidth: 110, padding: "18px 20px", borderRadius: 16, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: -16, right: -8, fontSize: 50, opacity: 0.08, userSelect: "none" }}>{icon}</div>
      <div style={{ fontSize: 30, fontWeight: 900, fontFamily: "'Fraunces',serif", background: gradient, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>{value}</div>
      <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", letterSpacing: 1, textTransform: "uppercase", marginTop: 4 }}>{label}</div>
    </div>
  );
}

export default function App() {
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [activePlatform, setActivePlatform] = useState("all");
  const [activeCountry, setActiveCountry] = useState("all");
  const [activeLongevity, setActiveLongevity] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchTrends = useCallback(async (customQuery = "") => {
    setLoading(true);
    setError("");
    setTrends([]);
    const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    const focus = customQuery || "global food and drink trends";

    try {
      // Calls our secure Vercel serverless function (api/trends.js)
      // which holds the API key safely on the server
      const res = await fetch("/api/trends", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ focus, today }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Server error: ${res.status}`);
      }

      const data = await res.json();
      if (data.trends && Array.isArray(data.trends)) {
        setTrends(data.trends);
        setLastUpdated(new Date());
      } else {
        throw new Error("Unexpected response format from server.");
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTrends(); }, []);

  const filtered = trends.filter(t => {
    if (activeCategory !== "all" && t.category !== activeCategory) return false;
    if (activePlatform !== "all" && !t.platforms?.includes(activePlatform)) return false;
    if (activeCountry !== "all" && !t.countries?.includes(activeCountry)) return false;
    if (activeLongevity !== "all" && t.longevity !== activeLongevity) return false;
    if (searchQuery && !t.title?.toLowerCase().includes(searchQuery.toLowerCase()) && !t.summary?.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <div style={{ minHeight: "100vh", background: "#090910", color: "#f0ece4", fontFamily: "system-ui,sans-serif", position: "relative" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:wght@700;900&display=swap');
        @keyframes fadeUp { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
        @keyframes spin { to { transform:rotate(360deg); } }
        @keyframes glow { 0%,100%{opacity:.5} 50%{opacity:1} }
        @keyframes blob { 0%,100%{transform:scale(1)} 50%{transform:scale(1.06)} }
        * { box-sizing:border-box; }
        ::-webkit-scrollbar { width:5px; }
        ::-webkit-scrollbar-thumb { background:rgba(255,255,255,0.1); border-radius:3px; }
        input:focus { outline:none; }
        button { cursor:pointer; font-family:inherit; }
        a { text-decoration:none; }
      `}</style>

      {/* Background blobs */}
      <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}>
        <div style={{ position: "absolute", width: 700, height: 700, borderRadius: "50%", background: "radial-gradient(circle,rgba(250,112,154,0.12) 0%,transparent 70%)", top: -250, left: -250, animation: "blob 9s ease infinite" }} />
        <div style={{ position: "absolute", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle,rgba(79,172,254,0.09) 0%,transparent 70%)", bottom: -180, right: -180, animation: "blob 11s ease infinite 3s" }} />
        <div style={{ position: "absolute", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle,rgba(250,209,47,0.07) 0%,transparent 70%)", top: "40%", left: "58%", animation: "blob 13s ease infinite 6s" }} />
      </div>

      <div style={{ position: "relative", zIndex: 1, maxWidth: 980, margin: "0 auto", padding: "0 22px 80px" }}>

        {/* Header */}
        <div style={{ paddingTop: 52, paddingBottom: 40 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 28 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 16 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#fa709a", boxShadow: "0 0 14px #fa709a", animation: "glow 2s ease infinite" }} />
                <span style={{ fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: "rgba(255,255,255,0.35)" }}>Live · Web Search Powered</span>
              </div>
              <h1 style={{ margin: 0, lineHeight: 1, fontFamily: "'Fraunces',Georgia,serif", fontSize: "clamp(40px,7vw,66px)", fontWeight: 900 }}>
                <span style={{ background: "linear-gradient(135deg,#fa709a,#fee140)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>Food</span>
                {" "}<span style={{ color: "#fff" }}>Trend</span><br />
                <span style={{ background: "linear-gradient(135deg,#4facfe,#00f2fe)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>Radar</span>
              </h1>
              <p style={{ margin: "16px 0 0", fontSize: 13.5, color: "rgba(255,255,255,0.38)", maxWidth: 420, lineHeight: 1.65 }}>
                Real-time intelligence from TikTok, Instagram, YouTube, food blogs & culinary media — built for menu innovation & marketplace opportunities.
              </p>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <StatCard label="Hot Trends" value={trends.filter(t => t.heat >= 4).length || "—"} gradient="linear-gradient(135deg,#ff6b6b,#feca57)" icon="🔥" />
              <StatCard label="Long-Term" value={trends.filter(t => t.longevity === "long-term").length || "—"} gradient="linear-gradient(135deg,#43e97b,#38f9d7)" icon="🌊" />
              <StatCard label="Menu Opps" value={trends.filter(t => t.tags?.includes("Menu Add")).length || "—"} gradient="linear-gradient(135deg,#4facfe,#00f2fe)" icon="🍽" />
              <StatCard label="Products" value={trends.filter(t => t.tags?.includes("Product Opportunity")).length || "—"} gradient="linear-gradient(135deg,#fa709a,#fee140)" icon="📦" />
            </div>
          </div>
          {lastUpdated && <div style={{ marginTop: 18, fontSize: 11, color: "rgba(255,255,255,0.2)", letterSpacing: 0.5 }}>Last scanned: {lastUpdated.toLocaleTimeString()} · {trends.length} trends found</div>}
        </div>

        {/* Search */}
        <div style={{ display: "flex", gap: 10, marginBottom: 28 }}>
          <div style={{ flex: 1, position: "relative" }}>
            <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 16, opacity: 0.35 }}>🔍</span>
            <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={e => e.key === "Enter" && fetchTrends(searchQuery)}
              placeholder="Try 'fermented drinks', 'Korean street food', 'high protein snacks'…"
              style={{ width: "100%", paddingLeft: 44, paddingRight: 16, paddingTop: 13, paddingBottom: 13, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, color: "#f0ece4", fontSize: 13.5, transition: "border-color 0.15s" }}
              onFocus={e => e.target.style.borderColor = "rgba(250,112,154,0.5)"}
              onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.1)"} />
          </div>
          <button onClick={() => fetchTrends(searchQuery || "")} disabled={loading}
            style={{ padding: "13px 24px", borderRadius: 12, border: "none", background: loading ? "rgba(250,112,154,0.15)" : "linear-gradient(135deg,#fa709a,#fee140)", color: loading ? "rgba(250,112,154,0.7)" : "#1a1212", fontSize: 13, fontWeight: 700, whiteSpace: "nowrap" }}>
            {loading ? "Scanning…" : "↺ Refresh"}
          </button>
        </div>

        {/* Filters */}
        <div style={{ display: "flex", flexDirection: "column", gap: 11, marginBottom: 32, padding: "20px 22px", borderRadius: 16, background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)" }}>
          {[
            { label: "Category", items: CATEGORIES, active: activeCategory, set: setActiveCategory },
            { label: "Platform", items: PLATFORMS, active: activePlatform, set: setActivePlatform },
            { label: "Country", items: COUNTRIES, active: activeCountry, set: setActiveCountry },
            { label: "Longevity", items: LONGEVITY_TYPES, active: activeLongevity, set: setActiveLongevity },
          ].map(row => (
            <div key={row.label} style={{ display: "flex", gap: 7, flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: 9.5, letterSpacing: 1.8, textTransform: "uppercase", color: "rgba(255,255,255,0.22)", width: 65, flexShrink: 0 }}>{row.label}</span>
              {row.items.map(item => (
                <FilterPill key={item.id} active={row.active === item.id} onClick={() => row.set(item.id)}>{item.label}</FilterPill>
              ))}
            </div>
          ))}
        </div>

        {/* Divider */}
        <div style={{ height: 2, background: "linear-gradient(90deg,#fa709a,#fee140,#43e97b,#4facfe,#a855f7,#fa709a)", marginBottom: 28, borderRadius: 2, opacity: 0.5 }} />

        {/* Loading */}
        {loading && (
          <div style={{ textAlign: "center", padding: "72px 0" }}>
            <div style={{ width: 50, height: 50, margin: "0 auto 22px", border: "3px solid rgba(250,112,154,0.15)", borderTop: "3px solid #fa709a", borderRadius: "50%", animation: "spin 0.85s linear infinite" }} />
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.32)", animation: "glow 2s ease infinite" }}>Scanning TikTok, Instagram, YouTube, food blogs & culinary media…</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.18)", marginTop: 8 }}>This takes ~20–30s — running a live web search</div>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div style={{ padding: "20px 24px", borderRadius: 12, marginBottom: 24, background: "rgba(250,112,154,0.08)", border: "1px solid rgba(250,112,154,0.25)", color: "#fa709a" }}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>⚠ {error}</div>
            <button onClick={() => fetchTrends()} style={{ marginTop: 10, padding: "8px 16px", borderRadius: 8, background: "rgba(250,112,154,0.15)", border: "1px solid rgba(250,112,154,0.3)", color: "#fa709a", fontSize: 12, fontWeight: 700 }}>Try Again</button>
          </div>
        )}

        {/* Cards */}
        {!loading && filtered.length > 0 && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
              <span style={{ fontSize: 12, color: "rgba(255,255,255,0.27)" }}>Showing {filtered.length} of {trends.length} trends</span>
              <span style={{ fontSize: 12, color: "rgba(255,255,255,0.22)" }}>Click any card to expand ↓</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {filtered.map((trend, i) => <TrendCard key={i} trend={trend} index={i} />)}
            </div>
          </>
        )}

        {!loading && trends.length > 0 && filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "60px 0", color: "rgba(255,255,255,0.25)", fontSize: 13 }}>No trends match these filters — try adjusting.</div>
        )}

        {!loading && trends.length === 0 && !error && (
          <div style={{ textAlign: "center", padding: "60px 0" }}>
            <div style={{ fontSize: 52, marginBottom: 16 }}>🍜</div>
            <div style={{ color: "rgba(255,255,255,0.28)", fontSize: 13 }}>Hit Refresh to scan for the latest food trends.</div>
          </div>
        )}

        <div style={{ marginTop: 56, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12, paddingTop: 24, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <span style={{ fontSize: 10.5, color: "rgba(255,255,255,0.16)", letterSpacing: 1 }}>✦ FOOD TREND RADAR · LIVE WEB INTELLIGENCE</span>
          <span style={{ fontSize: 10.5, color: "rgba(255,255,255,0.16)" }}>Powered by Claude + Web Search</span>
        </div>
      </div>
    </div>
  );
}
