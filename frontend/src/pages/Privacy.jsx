import { useState } from "react";

export default function Privacy() {
  return (
    <div style={styles.container}>
      <div style={styles.orb1} />
      <div style={styles.orb2} />

      <nav style={styles.nav}>
        <a href="/" style={styles.logo}>
          <div style={styles.logoDot} />
          Inbox Agent
        </a>
      </nav>

      <main style={styles.main}>
        <div style={styles.header}>
          <div style={styles.badge}>Legal</div>
          <h1 style={styles.title}>Privacy Policy</h1>
          <p style={styles.date}>Last updated: March 2026</p>
        </div>

        <div style={styles.grid}>
          <Section number="01" title="Overview" color="#2563eb">
            Inbox Agent is an AI-powered email management tool that connects to
            your Gmail account to help you manage your inbox automatically. We
            take your privacy seriously and are committed to protecting your
            data.
          </Section>

          <Section number="02" title="What data we access" color="#0ea5e9">
            Inbox Agent accesses your Gmail inbox to read unread emails, create
            draft replies, and mark emails as read. We access Google Docs to
            save email summaries on your behalf. We do not access any other
            Google services.
          </Section>

          <Section number="03" title="What data we store" color="#2563eb">
            We store your email address, Google OAuth token, and AI-generated
            summaries and activity logs in our database. We do not store the
            full content of your emails — only AI-generated summaries of
            important ones.
          </Section>

          <Section number="04" title="How we use your data" color="#0ea5e9">
            Your data is used solely to provide the Inbox Agent service. We do
            not sell, share, or use your data for advertising. Your Gmail data
            is never used to train AI models.
          </Section>

          <Section number="05" title="Data retention" color="#2563eb">
            You can revoke access at any time through your Google Account
            settings at myaccount.google.com. This immediately stops Inbox Agent
            from accessing your Gmail and all stored tokens become invalid.
          </Section>

          <Section number="06" title="Third party services" color="#0ea5e9">
            Inbox Agent uses MongoDB Atlas for database storage, Groq for AI
            inference, and Render for hosting. Each service has its own privacy
            policy and security standards.
          </Section>
        </div>

        <div style={styles.contact}>
          <p style={styles.contactText}>Questions about this privacy policy?</p>
          <p style={styles.contactEmail}>arnavbaksu@gmail.com</p>
        </div>
      </main>
    </div>
  );
}

function Section({ number, title, color, children }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      style={{
        ...styles.section,
        borderColor: hovered
          ? "rgba(255,255,255,0.15)"
          : "rgba(255,255,255,0.06)",
        transform: hovered ? "translateY(-2px)" : "translateY(0)",
        transition: "all 0.2s ease",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={styles.sectionTop}>
        <span style={{ ...styles.number, color }}>{number}</span>
        <h2 style={styles.sectionTitle}>{title}</h2>
      </div>
      <div style={styles.divider} />
      <p style={styles.text}>{children}</p>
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
    top: "-10%",
    left: "-10%",
    width: "500px",
    height: "500px",
    borderRadius: "50%",
    background:
      "radial-gradient(circle, rgba(37,99,235,0.1) 0%, transparent 70%)",
    pointerEvents: "none",
    zIndex: 0,
  },
  orb2: {
    position: "fixed",
    bottom: "0%",
    right: "-5%",
    width: "400px",
    height: "400px",
    borderRadius: "50%",
    background:
      "radial-gradient(circle, rgba(14,165,233,0.08) 0%, transparent 70%)",
    pointerEvents: "none",
    zIndex: 0,
  },
  nav: {
    padding: "24px 48px",
    borderBottom: "1px solid rgba(255,255,255,0.06)",
    backdropFilter: "blur(20px)",
    position: "relative",
    zIndex: 10,
  },
  logo: {
    fontSize: "20px",
    fontWeight: "700",
    letterSpacing: "-0.5px",
    textDecoration: "none",
    color: "var(--text-primary)",
    display: "inline-flex",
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
    maxWidth: "900px",
    margin: "0 auto",
    padding: "80px 24px",
    position: "relative",
    zIndex: 10,
  },
  header: {
    marginBottom: "64px",
    textAlign: "center",
  },
  badge: {
    display: "inline-block",
    padding: "5px 14px",
    borderRadius: "100px",
    fontSize: "11px",
    color: "#60a5fa",
    letterSpacing: "0.1em",
    background: "rgba(37,99,235,0.1)",
    border: "1px solid rgba(37,99,235,0.3)",
    marginBottom: "20px",
    textTransform: "uppercase",
  },
  title: {
    fontSize: "48px",
    fontWeight: "700",
    letterSpacing: "-1.5px",
    marginBottom: "12px",
  },
  date: {
    fontSize: "14px",
    color: "var(--text-secondary)",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
    marginBottom: "48px",
  },
  section: {
    background: "rgba(255,255,255,0.04)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255,255,255,0.06)",
    borderRadius: "16px",
    padding: "28px",
    cursor: "default",
  },
  sectionTop: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "16px",
  },
  number: {
    fontSize: "12px",
    fontWeight: "700",
    letterSpacing: "0.1em",
    fontFamily: "monospace",
  },
  sectionTitle: {
    fontSize: "15px",
    fontWeight: "600",
  },
  divider: {
    height: "1px",
    marginBottom: "16px",
    background: "linear-gradient(90deg, rgba(37,99,235,0.4), transparent)",
  },
  text: {
    fontSize: "14px",
    color: "var(--text-secondary)",
    lineHeight: "1.8",
  },
  contact: {
    textAlign: "center",
    padding: "40px",
    background: "rgba(255,255,255,0.04)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255,255,255,0.06)",
    borderRadius: "16px",
  },
  contactText: {
    fontSize: "15px",
    color: "var(--text-secondary)",
    marginBottom: "8px",
  },
  contactEmail: {
    fontSize: "16px",
    fontWeight: "600",
    color: "#60a5fa",
  },
};
