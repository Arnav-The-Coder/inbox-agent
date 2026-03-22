import { useState, useEffect } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL;

export default function Dashboard({ email, setEmail }) {
  const [activity, setActivity] = useState([]);
  const [summaries, setSummaries] = useState([]);
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(true);
  const [docId, setDocId] = useState(null);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [userRes, activityRes, summariesRes] = await Promise.all([
        axios.get(`${API}/api/user/${email}`),
        axios.get(`${API}/api/activity/${email}`),
        axios.get(`${API}/api/summaries/${email}`),
      ]);
      setIsActive(userRes.data.is_active);
      setDocId(userRes.data.doc_id);
      setActivity(activityRes.data);
      setSummaries(summariesRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async () => {
    try {
      const res = await axios.post(`${API}/api/user/${email}/toggle`);
      setIsActive(res.data.is_active);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("userEmail");
    setEmail(null);
    window.location.href = "/";
  };

  if (loading)
    return (
      <div style={styles.centered}>
        <div style={styles.loadingWrapper}>
          <div style={styles.loadingRing} />
          <div style={styles.loadingLogo}>
            <div style={styles.logoDot} />
          </div>
        </div>
        <p
          style={{
            color: "var(--text-secondary)",
            marginTop: "24px",
            fontSize: "14px",
          }}
        >
          Connecting to your inbox...
        </p>
      </div>
    );

  const drafted = activity.filter(
    (a) => a.decision === "draft" || a.decision === "both",
  ).length;
  const summarized = activity.filter(
    (a) => a.decision === "summarize" || a.decision === "both",
  ).length;
  const ignored = activity.filter((a) => a.decision === "ignore").length;

  return (
    <div style={styles.container}>
      <div style={styles.orb1} />
      <div style={styles.orb2} />

      <nav style={styles.nav}>
        <div style={styles.logo}>
          <div style={styles.logoDot} />
          Inbox Agent
        </div>
        <div style={styles.navRight}>
          <div style={styles.statusPill}>
            <div
              style={{
                ...styles.statusDot,
                background: isActive ? "#22c55e" : "#6b7280",
                boxShadow: isActive ? "0 0 8px rgba(34,197,94,0.8)" : "none",
              }}
            />
            <span style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
              {isActive ? "Agent running" : "Agent paused"}
            </span>
            <div
              style={{
                ...styles.toggle,
                background: isActive
                  ? "rgba(37,99,235,0.6)"
                  : "rgba(255,255,255,0.1)",
              }}
              onClick={handleToggle}
            >
              <div
                style={{
                  ...styles.toggleThumb,
                  transform: isActive ? "translateX(20px)" : "translateX(2px)",
                }}
              />
            </div>
          </div>
          <span style={styles.emailBadge}>{email}</span>
          <LogoutButton onClick={handleLogout} />
        </div>
      </nav>

      <main style={styles.main}>
        <div style={styles.pageHeader}>
          <h1 style={styles.title}>Dashboard</h1>
          <p style={styles.subtitle}>
            Your agent is monitoring your inbox automatically
          </p>
        </div>

        {docId && (
          <a
            href={`https://docs.google.com/document/d/${docId}/edit`}
            target="_blank"
            rel="noopener noreferrer"
            style={styles.docBanner}
            onMouseEnter={(e) =>
              (e.currentTarget.style.borderColor = "rgba(37,99,235,0.5)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)")
            }
          >
            <div style={styles.docBannerLeft}>
              <div style={styles.docDot} />
              <div>
                <p style={styles.docBannerTitle}>Full summary archive</p>
                <p style={styles.docBannerSub}>
                  All your email summaries are saved to a Google Doc — click to
                  open it
                </p>
              </div>
            </div>
            <span style={styles.docBannerArrow}>→</span>
          </a>
        )}

        <div style={styles.stats}>
          <StatCard
            label="Drafts created"
            value={drafted}
            color="#2563eb"
            glow="rgba(37,99,235,0.3)"
          />
          <StatCard
            label="Summaries saved"
            value={summarized}
            color="#0ea5e9"
            glow="rgba(14,165,233,0.3)"
          />
          <StatCard
            label="Emails ignored"
            value={ignored}
            color="#6b7280"
            glow="none"
          />
          <StatCard
            label="Total processed"
            value={activity.length}
            color="#22c55e"
            glow="rgba(34,197,94,0.3)"
          />
        </div>

        <div style={styles.grid}>
          <GlassCard title="Recent activity">
            {activity.length === 0 ? (
              <EmptyState text="No activity yet — the agent will run shortly." />
            ) : (
              activity
                .slice(0, 15)
                .map((item, i) => <ActivityRow key={i} item={item} />)
            )}
          </GlassCard>

          <GlassCard title="Recent summaries">
            {summaries.length === 0 ? (
              <EmptyState text="No summaries yet." />
            ) : (
              summaries.map((s, i) => <SummaryCard key={i} summary={s} />)
            )}
          </GlassCard>
        </div>
      </main>
    </div>
  );
}

function GlassCard({ title, children }) {
  return (
    <div style={styles.card}>
      <div style={styles.cardHeader}>
        <h2 style={styles.cardTitle}>{title}</h2>
        <div style={styles.cardLine} />
      </div>
      {children}
    </div>
  );
}

function StatCard({ label, value, color, glow }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      style={{
        ...styles.stat,
        boxShadow: hovered && glow !== "none" ? `0 8px 32px ${glow}` : "none",
        transform: hovered ? "translateY(-3px)" : "translateY(0)",
        transition: "all 0.2s ease",
        borderColor: hovered
          ? "rgba(255,255,255,0.15)"
          : "rgba(255,255,255,0.08)",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <p style={{ ...styles.statValue, color }}>{value}</p>
      <p style={styles.statLabel}>{label}</p>
    </div>
  );
}

function ActivityRow({ item }) {
  const [hovered, setHovered] = useState(false);
  const config = {
    draft: { color: "#2563eb", bg: "rgba(37,99,235,0.15)", label: "draft" },
    summarize: {
      color: "#0ea5e9",
      bg: "rgba(14,165,233,0.15)",
      label: "summary",
    },
    both: { color: "#6325eb", bg: "rgba(99,37,235,0.15)", label: "both" },
    ignore: { color: "#4b5563", bg: "rgba(75,85,99,0.15)", label: "ignored" },
  };
  const c = config[item.decision] || config.ignore;
  return (
    <div
      style={{
        ...styles.activityRow,
        background: hovered ? "rgba(255,255,255,0.03)" : "transparent",
        transition: "background 0.15s ease",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={styles.activityInfo}>
        <p style={styles.activitySubject}>{item.subject || "(no subject)"}</p>
        <p style={styles.activitySender}>{item.sender}</p>
      </div>
      <span
        style={{
          ...styles.badge,
          color: c.color,
          background: c.bg,
          border: `1px solid ${c.color}44`,
        }}
      >
        {c.label}
      </span>
    </div>
  );
}

function SummaryCard({ summary }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      style={{
        ...styles.summaryCard,
        background: hovered ? "rgba(255,255,255,0.03)" : "transparent",
        transition: "background 0.15s ease",
        borderRadius: "8px",
        padding: "14px 8px",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={styles.summaryHeader}>
        <p style={styles.summaryTopic}>{summary.topic}</p>
      </div>
      <p style={styles.summarySender}>{summary.sender}</p>
      <p style={styles.summaryText}>{summary.summary}</p>
    </div>
  );
}

function EmptyState({ text }) {
  return (
    <div style={styles.emptyState}>
      <div style={styles.emptyDot} />
      <p style={styles.emptyText}>{text}</p>
    </div>
  );
}

function LogoutButton({ onClick }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      style={{
        ...styles.logoutBtn,
        background: hovered ? "rgba(239,68,68,0.1)" : "transparent",
        borderColor: hovered ? "rgba(239,68,68,0.4)" : "rgba(255,255,255,0.08)",
        color: hovered ? "#ef4444" : "var(--text-secondary)",
        transition: "all 0.2s ease",
      }}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      Log out
    </button>
  );
}

const styles = {
  centered: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100vh",
  },
  loadingDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    background: "#2563eb",
    boxShadow: "0 0 12px rgba(37,99,235,0.8)",
    animation: "pulse 1.5s ease-in-out infinite",
  },
  container: { minHeight: "100vh", position: "relative", overflow: "hidden" },
  orb1: {
    position: "fixed",
    top: "-10%",
    right: "10%",
    width: "500px",
    height: "500px",
    borderRadius: "50%",
    background:
      "radial-gradient(circle, rgba(37,99,235,0.08) 0%, transparent 70%)",
    pointerEvents: "none",
    zIndex: 0,
  },
  orb2: {
    position: "fixed",
    bottom: "0%",
    left: "-5%",
    width: "400px",
    height: "400px",
    borderRadius: "50%",
    background:
      "radial-gradient(circle, rgba(99,37,235,0.06) 0%, transparent 70%)",
    pointerEvents: "none",
    zIndex: 0,
  },
  nav: {
    padding: "16px 40px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottom: "1px solid rgba(255,255,255,0.06)",
    backdropFilter: "blur(20px)",
    position: "sticky",
    top: 0,
    zIndex: 100,
    background: "rgba(5,8,24,0.8)",
  },
  logo: {
    fontSize: "20px",
    fontWeight: "700",
    letterSpacing: "-0.5px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  logoDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #2563eb, #0ea5e9)",
    boxShadow: "0 0 8px rgba(37,99,235,0.8)",
  },
  navRight: { display: "flex", alignItems: "center", gap: "12px" },
  statusPill: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "6px 12px",
    borderRadius: "100px",
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.08)",
  },
  statusDot: { width: "6px", height: "6px", borderRadius: "50%" },
  toggle: {
    width: "42px",
    height: "22px",
    borderRadius: "100px",
    position: "relative",
    cursor: "pointer",
    transition: "background 0.2s",
    marginLeft: "4px",
  },
  toggleThumb: {
    position: "absolute",
    top: "2px",
    width: "18px",
    height: "18px",
    background: "#fff",
    borderRadius: "50%",
    transition: "transform 0.2s",
    boxShadow: "0 1px 4px rgba(0,0,0,0.3)",
  },
  emailBadge: {
    fontSize: "12px",
    color: "var(--text-secondary)",
    background: "rgba(255,255,255,0.04)",
    padding: "6px 12px",
    borderRadius: "8px",
    border: "1px solid rgba(255,255,255,0.08)",
  },
  logoutBtn: {
    fontSize: "13px",
    padding: "6px 12px",
    borderRadius: "8px",
    border: "1px solid rgba(255,255,255,0.08)",
  },
  main: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "40px 32px",
    position: "relative",
    zIndex: 10,
  },
  pageHeader: { marginBottom: "36px" },
  title: {
    fontSize: "28px",
    fontWeight: "700",
    letterSpacing: "-0.5px",
    marginBottom: "6px",
  },
  subtitle: { color: "var(--text-secondary)", fontSize: "14px" },
  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "16px",
    marginBottom: "28px",
  },
  stat: {
    background: "rgba(255,255,255,0.04)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "16px",
    padding: "24px",
    cursor: "default",
  },
  statValue: { fontSize: "36px", fontWeight: "700", marginBottom: "6px" },
  statLabel: {
    fontSize: "12px",
    color: "var(--text-secondary)",
    letterSpacing: "0.03em",
  },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" },
  card: {
    background: "rgba(255,255,255,0.04)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "20px",
    padding: "28px",
    maxHeight: "600px",
    overflowY: "auto",
  },
  cardHeader: { marginBottom: "20px" },
  cardTitle: { fontSize: "15px", fontWeight: "600", marginBottom: "12px" },
  cardLine: {
    height: "1px",
    background: "linear-gradient(90deg, rgba(37,99,235,0.4), transparent)",
  },
  activityRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 8px",
    borderBottom: "1px solid rgba(255,255,255,0.04)",
    borderRadius: "6px",
    cursor: "default",
  },
  activityInfo: { flex: 1, marginRight: "12px", overflow: "hidden" },
  activitySubject: {
    fontSize: "13px",
    fontWeight: "500",
    marginBottom: "2px",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  activitySender: {
    fontSize: "11px",
    color: "var(--text-secondary)",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  badge: {
    fontSize: "11px",
    fontWeight: "600",
    padding: "3px 10px",
    borderRadius: "100px",
    flexShrink: 0,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  summaryCard: {
    borderBottom: "1px solid rgba(255,255,255,0.04)",
    cursor: "default",
  },
  summaryHeader: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "4px",
  },
  summaryTopic: { fontSize: "13px", fontWeight: "600" },
  summarySender: {
    fontSize: "11px",
    color: "var(--text-secondary)",
    marginBottom: "6px",
  },
  summaryText: {
    fontSize: "12px",
    color: "var(--text-secondary)",
    lineHeight: "1.6",
  },
  emptyState: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "20px 0",
  },
  emptyDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    background: "rgba(255,255,255,0.2)",
    flexShrink: 0,
  },
  emptyText: { fontSize: "13px", color: "var(--text-secondary)" },
  docBanner: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 20px",
    borderRadius: "14px",
    marginBottom: "24px",
    background: "rgba(37,99,235,0.06)",
    border: "1px solid rgba(255,255,255,0.08)",
    backdropFilter: "blur(20px)",
    cursor: "pointer",
    textDecoration: "none",
    transition: "border-color 0.2s ease",
  },
  docBannerLeft: { display: "flex", alignItems: "center", gap: "14px" },
  docDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    flexShrink: 0,
    background: "#2563eb",
    boxShadow: "0 0 8px rgba(37,99,235,0.8)",
  },
  docBannerTitle: { fontSize: "13px", fontWeight: "600", marginBottom: "2px" },
  docBannerSub: { fontSize: "12px", color: "var(--text-secondary)" },
  docBannerArrow: { fontSize: "16px", color: "var(--text-secondary)" },
  loadingWrapper: {
    position: "relative",
    width: "56px",
    height: "56px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingRing: {
    position: "absolute",
    inset: 0,
    borderRadius: "50%",
    border: "2px solid rgba(255,255,255,0.08)",
    borderTopColor: "#2563eb",
    animation: "spin 1s linear infinite",
  },
};
