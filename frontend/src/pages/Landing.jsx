import { useState } from "react";

export default function Landing() {
  const [loading, setLoading] = useState(false);
  const [hovered, setHovered] = useState(false);

  const handleLogin = () => {
    setLoading(true);
    window.location.href = `${import.meta.env.VITE_API_URL}/auth/login`;
  };

  return (
    <div style={styles.container}>
      {/* Animated background orbs */}
      <div style={styles.orb1} />
      <div style={styles.orb2} />
      <div style={styles.orb3} />

      <nav style={styles.nav}>
        <div style={styles.logo}>
          <div style={styles.logoDot} />
          Inbox Agent
        </div>
      </nav>

      <main style={styles.main}>
        <div style={styles.badge}>
          <span style={styles.badgeDot} />
          AI-Powered Email Management
        </div>

        <h1 style={styles.title}>
          Your inbox,
          <br />
          <span style={styles.gradient}>on autopilot.</span>
        </h1>

        <p style={styles.subtitle}>
          Inbox Agent reads your emails, drafts replies, summarizes what
          matters, and ignores the noise — automatically, every 5 minutes.
        </p>

        <button
          style={{
            ...styles.button,
            ...(hovered ? styles.buttonHovered : {}),
            opacity: loading ? 0.7 : 1,
          }}
          onClick={handleLogin}
          disabled={loading}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <span style={styles.buttonGlow} />
          {loading ? "Connecting..." : "Connect your Gmail"}
        </button>

        <div style={styles.features}>
          <Feature
            title="Smart drafts"
            desc="Replies written and saved to your drafts. You just hit send."
            color="#2563eb"
          />
          <Feature
            title="Auto summaries"
            desc="Important emails summarized to a Google Doc. Nothing slips through."
            color="#0ea5e9"
          />
          <Feature
            title="Zero noise"
            desc="Promotions and junk marked read automatically."
            color="#6325eb"
          />
        </div>
        <p
          style={{
            fontSize: "12px",
            color: "var(--text-secondary)",
            marginTop: "40px",
          }}
        >
          <a href="/privacy" style={{ color: "var(--text-secondary)" }}>
            Privacy Policy
          </a>
        </p>
      </main>
    </div>
  );
}

function Feature({ title, desc, color }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      style={{
        ...styles.feature,
        background: hovered
          ? "rgba(255,255,255,0.07)"
          : "rgba(255,255,255,0.04)",
        borderColor: hovered
          ? "rgba(255,255,255,0.15)"
          : "rgba(255,255,255,0.08)",
        transform: hovered ? "translateY(-2px)" : "translateY(0)",
        transition: "all 0.2s ease",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        style={{
          ...styles.featureIcon,
          background: `${color}22`,
          border: `1px solid ${color}44`,
        }}
      >
        <div style={{ ...styles.featureIconDot, background: color }} />
      </div>
      <div>
        <p style={styles.featureTitle}>{title}</p>
        <p style={styles.featureDesc}>{desc}</p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "transparent",
    position: "relative",
    overflow: "hidden",
  },
  orb1: {
    position: "fixed",
    top: "-20%",
    left: "-10%",
    width: "600px",
    height: "600px",
    borderRadius: "50%",
    background:
      "radial-gradient(circle, rgba(37,99,235,0.12) 0%, transparent 70%)",
    pointerEvents: "none",
    zIndex: 0,
  },
  orb2: {
    position: "fixed",
    top: "30%",
    right: "-15%",
    width: "500px",
    height: "500px",
    borderRadius: "50%",
    background:
      "radial-gradient(circle, rgba(14,165,233,0.08) 0%, transparent 70%)",
    pointerEvents: "none",
    zIndex: 0,
  },
  orb3: {
    position: "fixed",
    bottom: "-10%",
    left: "40%",
    width: "400px",
    height: "400px",
    borderRadius: "50%",
    background:
      "radial-gradient(circle, rgba(99,37,235,0.08) 0%, transparent 70%)",
    pointerEvents: "none",
    zIndex: 0,
  },
  nav: {
    padding: "24px 48px",
    display: "flex",
    alignItems: "center",
    borderBottom: "1px solid rgba(255,255,255,0.06)",
    backdropFilter: "blur(20px)",
    position: "relative",
    zIndex: 10,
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
  main: {
    maxWidth: "680px",
    margin: "0 auto",
    padding: "100px 24px 80px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    position: "relative",
    zIndex: 10,
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "6px 14px",
    borderRadius: "100px",
    background: "rgba(37,99,235,0.1)",
    border: "1px solid rgba(37,99,235,0.3)",
    fontSize: "12px",
    color: "#60a5fa",
    marginBottom: "32px",
    letterSpacing: "0.05em",
  },
  badgeDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    background: "#2563eb",
    boxShadow: "0 0 6px rgba(37,99,235,1)",
    display: "inline-block",
  },
  title: {
    fontSize: "64px",
    fontWeight: "700",
    lineHeight: "1.1",
    letterSpacing: "-2px",
    marginBottom: "24px",
  },
  gradient: {
    background: "linear-gradient(135deg, #2563eb, #0ea5e9, #6325eb)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundSize: "200%",
  },
  subtitle: {
    fontSize: "18px",
    color: "var(--text-secondary)",
    lineHeight: "1.7",
    marginBottom: "48px",
    maxWidth: "520px",
  },
  button: {
    position: "relative",
    overflow: "hidden",
    background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
    color: "#fff",
    padding: "14px 36px",
    borderRadius: "12px",
    fontSize: "16px",
    fontWeight: "600",
    marginBottom: "80px",
    boxShadow: "0 0 30px rgba(37,99,235,0.3)",
    transition: "all 0.2s ease",
  },
  buttonHovered: {
    transform: "translateY(-2px)",
    boxShadow: "0 0 50px rgba(37,99,235,0.5)",
  },
  buttonGlow: {
    position: "absolute",
    inset: 0,
    background: "linear-gradient(135deg, rgba(255,255,255,0.1), transparent)",
    pointerEvents: "none",
  },
  features: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    width: "100%",
    textAlign: "left",
  },
  feature: {
    display: "flex",
    gap: "16px",
    alignItems: "flex-start",
    padding: "20px 24px",
    backdropFilter: "blur(20px)",
    borderRadius: "16px",
    cursor: "default",
  },
  featureIcon: {
    width: "36px",
    height: "36px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  featureIconDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
  },
  featureTitle: { fontWeight: "600", marginBottom: "4px", fontSize: "15px" },
  featureDesc: {
    fontSize: "14px",
    color: "var(--text-secondary)",
    lineHeight: "1.6",
  },
};
