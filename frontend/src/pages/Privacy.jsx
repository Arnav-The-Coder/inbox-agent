export default function Privacy() {
  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <h1 style={styles.title}>Privacy Policy</h1>
        <p style={styles.date}>Last updated: March 2026</p>

        <Section title="Overview">
          InboxAI is an AI-powered email management tool that connects to your
          Gmail account to help you manage your inbox automatically. We take
          your privacy seriously and are committed to protecting your data.
        </Section>

        <Section title="What data we access">
          InboxAI accesses your Gmail inbox to read unread emails, create draft
          replies, and mark emails as read. We access Google Docs to save email
          summaries on your behalf. We do not access any other Google services.
        </Section>

        <Section title="What data we store">
          We store your email address, Google OAuth token (encrypted), and
          AI-generated summaries and activity logs in our database. We do not
          store the full content of your emails — only AI-generated summaries of
          important emails.
        </Section>

        <Section title="How we use your data">
          Your data is used solely to provide the InboxAI service. We do not
          sell, share, or use your data for advertising. Your Gmail data is
          never used to train AI models.
        </Section>

        <Section title="Data retention">
          You can delete your account and all associated data at any time by
          contacting us. OAuth tokens are stored securely and can be revoked at
          any time through your Google Account settings.
        </Section>

        <Section title="Third party services">
          InboxAI uses the following third party services: MongoDB Atlas for
          database storage, Groq for AI inference, and Render for hosting. Each
          service has its own privacy policy.
        </Section>

        <Section title="Contact">
          If you have any questions about this privacy policy please contact us
          at: your-email@gmail.com
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={styles.section}>
      <h2 style={styles.sectionTitle}>{title}</h2>
      <p style={styles.text}>{children}</p>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "var(--background)",
    padding: "80px 24px",
  },
  content: {
    maxWidth: "680px",
    margin: "0 auto",
  },
  title: {
    fontSize: "36px",
    fontWeight: "700",
    letterSpacing: "-1px",
    marginBottom: "8px",
  },
  date: {
    fontSize: "14px",
    color: "var(--text-secondary)",
    marginBottom: "48px",
  },
  section: {
    marginBottom: "36px",
  },
  sectionTitle: {
    fontSize: "16px",
    fontWeight: "600",
    marginBottom: "10px",
  },
  text: {
    fontSize: "15px",
    color: "var(--text-secondary)",
    lineHeight: "1.8",
  },
};
