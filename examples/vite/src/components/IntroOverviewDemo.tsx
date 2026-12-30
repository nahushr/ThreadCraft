export function IntroOverviewDemo() {
  const pillStyle = {
    display: "inline-flex",
    alignItems: "center",
    padding: "4px 10px",
    borderRadius: 999,
    border: "1px solid #c6e2d5",
    background: "#eef8f3",
    color: "#087d70",
    fontSize: 11.5,
    fontWeight: 700,
  } as const;

  const features = [
    {
      title: "SupportIssueThread",
      body: "GitHub-style issue and ticket threads with deep nested replies, emoji reactions, downloadable attachments, pinned composer, and paginated loading.",
    },
    {
      title: "ReviewThread",
      body: "Customer product reviews with star ratings, verified badges, photo previews, threaded store replies, most-recent-first sorting, and Load more pagination.",
    },
    {
      title: "AIBotChat",
      body: "Multi-session AI workspace with chat history, inline rename/delete, PolyForm provider & model dropdowns (Groq, Gemini, OpenAI), context meter, and usage modal.",
    },
    {
      title: "ChatThread",
      body: "Focused support chat component with custom tinted backgrounds, file attachments, emoji picker, and live typing indicators.",
    },
    {
      title: "WhatsAppChat",
      body: "Two-pane messenger built for scale (100 contacts × 1,000 messages), All/Unread tabs, full-history message search, reply quoting, reactions, Giphy GIFs, attachments, and mobile back navigation.",
    },
    {
      title: "GroupChat",
      body: "Team room with toggleable members drawer, role badges, @mention member tagging with pill highlights, reply quoting, emoji reactions, and paginated Load more history.",
    },
  ];

  const highlights = [
    {
      eyebrow: "WHAT IT IS",
      title: "One toolkit for every conversation UI",
      body: "ThreadCraft packages production-ready threads, reviews, AI assistants, team rooms, and messengers behind clean, TypeScript-typed React props.",
    },
    {
      eyebrow: "WHY WE BUILT IT",
      title: "Stop rebuilding chat chrome from scratch",
      body: "Teams repeatedly rewrite reply trees, scroll locking, emoji pickers, attachment previews, pagination, and mobile drawers. ThreadCraft gives you all of it out of the box.",
    },
    {
      eyebrow: "KEY ADVANTAGES",
      title: "Zero bloat & data-agnostic",
      body: "Built purely on React, scoped SCSS, CSS container queries, and @simplishelf/polyform—no Material UI dependency required in ThreadCraft itself, and all data is passed via your props.",
    },
  ];

  return (
    <div style={{ padding: "22px 24px 24px", display: "grid", gap: 20, color: "#173e2c" }}>
      <div style={{ display: "grid", gap: 10 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <span style={pillStyle}>React 18+</span>
          <span style={pillStyle}>TypeScript</span>
          <span style={pillStyle}>Powered by PolyForm</span>
          <span style={pillStyle}>Container-Query Responsive</span>
          <span style={pillStyle}>Data-Agnostic</span>
        </div>
        <p style={{ margin: 0, fontSize: 14.5, color: "#365245", lineHeight: 1.65 }}>
          <strong>@simplishelf/threadcraft</strong> is a composable React conversation library for
          nested discussions, customer reviews, AI chat workspaces, group rooms, and WhatsApp-style
          messaging. Every component ships with an emerald-first theme, isolated inner scrolling,
          pinned composers, and full control via caller-owned props and callbacks.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
        {highlights.map((item) => (
          <div
            key={item.title}
            style={{
              padding: 16,
              borderRadius: 12,
              border: "1px solid #dce9df",
              background: "#f8fbf9",
            }}
          >
            <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.08em", color: "#087d70", marginBottom: 6 }}>
              {item.eyebrow}
            </div>
            <div style={{ fontSize: 14, fontWeight: 750, color: "#173e2c", marginBottom: 5 }}>
              {item.title}
            </div>
            <div style={{ fontSize: 12.5, color: "#5c7268", lineHeight: 1.5 }}>{item.body}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.07em", textTransform: "uppercase", color: "#087d70" }}>
          Included Components
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12 }}>
          {features.map((card) => (
            <div
              key={card.title}
              style={{
                padding: 15,
                borderRadius: 12,
                border: "1px solid #dce9df",
                background: "#ffffff",
              }}
            >
              <div style={{ fontSize: 13.5, fontWeight: 750, color: "#087d70", marginBottom: 5 }}>
                {card.title}
              </div>
              <div style={{ fontSize: 12.5, color: "#5c7268", lineHeight: 1.5 }}>{card.body}</div>
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          padding: "14px 16px",
          borderRadius: 12,
          border: "1px solid #c6e2d5",
          background: "#0f241d",
          color: "#e6f5ee",
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          fontSize: 12.5,
          lineHeight: 1.6,
          overflowX: "auto",
        }}
      >
        <div style={{ color: "#7cc9a8", marginBottom: 4 }}># Install &amp; import styles</div>
        <div>npm install @simplishelf/threadcraft @simplishelf/polyform</div>
        <div>import "@simplishelf/polyform/style.css";</div>
        <div>import "@simplishelf/threadcraft/styles.css";</div>
      </div>
    </div>
  );
}
