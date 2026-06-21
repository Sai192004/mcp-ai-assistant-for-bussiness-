import { useState, useEffect, useRef } from "react";

// ── Design tokens ──────────────────────────────────────────────
// Palette: deep navy command-room feel + electric-cyan accent
// Signature: animated "signal pulse" on active tool connections
const COLORS = {
  bg: "#090E1A",
  surface: "#0F1729",
  panel: "#141E33",
  border: "#1E2E4A",
  cyan: "#00D4FF",
  cyanDim: "#0099BB",
  green: "#00FF88",
  amber: "#FFB340",
  red: "#FF4560",
  purple: "#9B59F5",
  textPrimary: "#E8EEF8",
  textSecondary: "#7A8BAA",
  textMuted: "#3D5070",
};

const TOOLS = [
  { id: "postgresql", name: "PostgreSQL", icon: "🗄️", color: "#336791", category: "Database" },
  { id: "crm", name: "CRM", icon: "👥", color: "#00A1E0", category: "Sales" },
  { id: "gsheets", name: "Google Sheets", icon: "📊", color: "#0F9D58", category: "Reporting" },
  { id: "slack", name: "Slack", icon: "💬", color: "#4A154B", category: "Comms" },
  { id: "stripe", name: "Stripe", icon: "💳", color: "#6772E5", category: "Payments" },
  { id: "hubspot", name: "HubSpot", icon: "🔶", color: "#FF7A59", category: "Marketing" },
  { id: "jira", name: "Jira", icon: "🎯", color: "#0052CC", category: "Project" },
  { id: "snowflake", name: "Snowflake", icon: "❄️", color: "#29B5E8", category: "Analytics" },
  { id: "bigquery", name: "BigQuery", icon: "🔬", color: "#4285F4", category: "Analytics" },
  { id: "salesforce", name: "Salesforce", icon: "☁️", color: "#00A1E0", category: "Sales" },
  { id: "notion", name: "Notion", icon: "📝", color: "#ffffff", category: "Docs" },
  { id: "github", name: "GitHub", icon: "🐙", color: "#333333", category: "Code" },
  { id: "zapier", name: "Zapier", icon: "⚡", color: "#FF4A00", category: "Automation" },
  { id: "twilio", name: "Twilio", icon: "📱", color: "#F22F46", category: "Comms" },
  { id: "tableau", name: "Tableau", icon: "📈", color: "#E97627", category: "BI" },
];

const WORKFLOW_STEPS = [
  {
    id: "understand",
    label: "Query Understanding",
    desc: "Parsing intent, entities, and required actions from natural language",
    icon: "🧠",
    tools: [],
    duration: 800,
  },
  {
    id: "discover",
    label: "Tool Discovery",
    desc: "MCP scans registry — 15 enterprise tools available",
    icon: "🔍",
    tools: [],
    duration: 600,
  },
  {
    id: "fetch",
    label: "Data Retrieval",
    desc: "Fetching last 30 days of transactions, leads, and pipeline data",
    icon: "📡",
    tools: ["postgresql", "crm", "salesforce"],
    duration: 1200,
  },
  {
    id: "analyze",
    label: "Analysis & Reasoning",
    desc: "Computing KPIs, trends, anomalies, and segment breakdowns",
    icon: "⚙️",
    tools: ["snowflake", "bigquery"],
    duration: 1400,
  },
  {
    id: "synthesize",
    label: "Insight Generation",
    desc: "Correlating CRM signals with revenue patterns",
    icon: "✨",
    tools: ["hubspot", "stripe"],
    duration: 900,
  },
  {
    id: "report",
    label: "Report Creation",
    desc: "Assembling structured report with charts and recommendations",
    icon: "📋",
    tools: ["gsheets", "notion", "tableau"],
    duration: 1000,
  },
  {
    id: "deliver",
    label: "Delivery",
    desc: "Sending report to stakeholders via Slack and email",
    icon: "🚀",
    tools: ["slack", "twilio"],
    duration: 500,
  },
];

const SAMPLE_QUERIES = [
  "Analyze last month's sales and create a report",
  "Find top 10 churned customers and draft win-back emails",
  "Summarize open Jira tickets blocking Q3 revenue",
  "Pull pipeline forecast and alert sales team on Slack",
];

const INSIGHTS = [
  { label: "Total Revenue", value: "$2.84M", delta: "+18.3%", positive: true },
  { label: "New Deals Closed", value: "142", delta: "+24 vs prior", positive: true },
  { label: "Avg Deal Size", value: "$19,972", delta: "-3.1%", positive: false },
  { label: "Win Rate", value: "38.6%", delta: "+4.2pp", positive: true },
];

function PulseRing({ active, color = COLORS.cyan }) {
  return (
    <span
      style={{
        display: "inline-block",
        width: 8,
        height: 8,
        borderRadius: "50%",
        background: active ? color : COLORS.border,
        boxShadow: active ? `0 0 0 3px ${color}33, 0 0 12px ${color}66` : "none",
        transition: "all 0.3s ease",
        flexShrink: 0,
      }}
    />
  );
}

function ToolChip({ tool, active, pulsing }) {
  const t = TOOLS.find((x) => x.id === tool);
  if (!t) return null;
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "4px 10px",
        borderRadius: 20,
        background: active ? `${t.color}22` : `${COLORS.surface}`,
        border: `1px solid ${active ? t.color + "66" : COLORS.border}`,
        fontSize: 11,
        color: active ? COLORS.textPrimary : COLORS.textSecondary,
        transition: "all 0.35s ease",
        boxShadow: active && pulsing ? `0 0 8px ${t.color}44` : "none",
      }}
    >
      <span style={{ fontSize: 13 }}>{t.icon}</span>
      {t.name}
    </div>
  );
}

function StepRow({ step, status, activeTools }) {
  const isActive = status === "active";
  const isDone = status === "done";
  const isPending = status === "pending";

  return (
    <div
      style={{
        display: "flex",
        gap: 14,
        padding: "14px 16px",
        borderRadius: 10,
        background: isActive ? `${COLORS.cyan}08` : "transparent",
        border: `1px solid ${isActive ? COLORS.cyan + "33" : "transparent"}`,
        transition: "all 0.3s ease",
        opacity: isPending ? 0.4 : 1,
      }}
    >
      {/* Icon + status */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, minWidth: 36 }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: isDone
              ? `${COLORS.green}22`
              : isActive
              ? `${COLORS.cyan}22`
              : `${COLORS.surface}`,
            border: `1px solid ${isDone ? COLORS.green + "55" : isActive ? COLORS.cyan + "55" : COLORS.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
            transition: "all 0.3s ease",
          }}
        >
          {isDone ? "✓" : step.icon}
        </div>
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: isDone ? COLORS.green : isActive ? COLORS.cyan : COLORS.textSecondary }}>
            {step.label}
          </span>
          {isActive && (
            <span
              style={{
                fontSize: 10,
                padding: "1px 7px",
                borderRadius: 10,
                background: `${COLORS.cyan}22`,
                color: COLORS.cyan,
                border: `1px solid ${COLORS.cyan}44`,
                letterSpacing: "0.05em",
              }}
            >
              RUNNING
            </span>
          )}
        </div>
        <div style={{ fontSize: 11.5, color: COLORS.textSecondary, lineHeight: 1.4 }}>{step.desc}</div>
        {step.tools.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 8 }}>
            {step.tools.map((t) => (
              <ToolChip key={t} tool={t} active={isActive || isDone} pulsing={isActive} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function InsightCard({ item, visible }) {
  return (
    <div
      style={{
        padding: "14px 16px",
        borderRadius: 10,
        background: COLORS.panel,
        border: `1px solid ${COLORS.border}`,
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(8px)",
        transition: "all 0.4s ease",
      }}
    >
      <div style={{ fontSize: 11, color: COLORS.textMuted, marginBottom: 4, letterSpacing: "0.08em", textTransform: "uppercase" }}>
        {item.label}
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.textPrimary, marginBottom: 4 }}>{item.value}</div>
      <div style={{ fontSize: 12, color: item.positive ? COLORS.green : COLORS.red }}>{item.delta}</div>
    </div>
  );
}

function ToolRegistry({ activeToolIds }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
      {TOOLS.map((t) => {
        const active = activeToolIds.includes(t.id);
        return (
          <div
            key={t.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "6px 8px",
              borderRadius: 7,
              background: active ? `${t.color}18` : COLORS.surface,
              border: `1px solid ${active ? t.color + "55" : COLORS.border}`,
              transition: "all 0.3s ease",
            }}
          >
            <PulseRing active={active} color={t.color} />
            <span style={{ fontSize: 10, color: active ? COLORS.textPrimary : COLORS.textSecondary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {t.name}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function MCPAssistant() {
  const [query, setQuery] = useState("");
  const [phase, setPhase] = useState("idle"); // idle | running | done
  const [currentStep, setCurrentStep] = useState(-1);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [insightsVisible, setInsightsVisible] = useState([false, false, false, false]);
  const [messages, setMessages] = useState([]);
  const [streaming, setStreaming] = useState(false);
  const [streamedText, setStreamedText] = useState("");
  const [activeToolIds, setActiveToolIds] = useState([]);
  const chatRef = useRef(null);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages, streamedText]);

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const runWorkflow = async (q) => {
    setPhase("running");
    setCurrentStep(-1);
    setCompletedSteps([]);
    setActiveToolIds([]);
    setInsightsVisible([false, false, false, false]);
    setMessages([{ role: "user", text: q }]);
    setStreamedText("");

    for (let i = 0; i < WORKFLOW_STEPS.length; i++) {
      const step = WORKFLOW_STEPS[i];
      setCurrentStep(i);
      setActiveToolIds(step.tools);
      await sleep(step.duration);
      setCompletedSteps((prev) => [...prev, i]);
    }

    setCurrentStep(-1);
    setActiveToolIds([]);

    // Reveal insights
    for (let i = 0; i < INSIGHTS.length; i++) {
      await sleep(180);
      setInsightsVisible((prev) => {
        const next = [...prev];
        next[i] = true;
        return next;
      });
    }

    // Stream final response
    setStreaming(true);
    const finalMsg = `**Sales Analysis — May 2026**\n\nRevenue came in at **$2.84M**, up 18.3% month-over-month, driven primarily by Enterprise expansion deals in APAC (+34%). The team closed 142 deals, 24 more than April, though average deal size dipped slightly to $19,972 — worth watching.\n\nWin rate improved to 38.6% (+4.2pp), suggesting the new discovery framework is working. Top performing rep: Sarah Chen at $412K.\n\n⚠️ **Attention needed:** SMB segment showed a 9% decline. Recommend a targeted retention campaign for accounts under $5K ARR.\n\nFull report sent to #sales-leadership on Slack and exported to Google Sheets. ✅`;

    let idx = 0;
    const words = finalMsg.split("");
    const interval = setInterval(() => {
      if (idx < words.length) {
        setStreamedText((prev) => prev + words[idx]);
        idx++;
      } else {
        clearInterval(interval);
        setStreaming(false);
        setMessages((prev) => [...prev, { role: "assistant", text: finalMsg }]);
        setStreamedText("");
        setPhase("done");
      }
    }, 12);
  };

  const handleSubmit = (q) => {
    const text = (q || query).trim();
    if (!text || phase === "running") return;
    setQuery("");
    runWorkflow(text);
  };

  const getStepStatus = (i) => {
    if (completedSteps.includes(i)) return "done";
    if (currentStep === i) return "active";
    return "pending";
  };

  const isRunning = phase === "running";

  // Format assistant message with basic markdown
  const renderText = (text) => {
    return text.split("\n").map((line, i) => {
      let el = line
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/⚠️/g, '<span style="color:#FFB340">⚠️</span>');
      return <p key={i} style={{ margin: "3px 0" }} dangerouslySetInnerHTML={{ __html: el || "&nbsp;" }} />;
    });
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: COLORS.bg,
        color: COLORS.textPrimary,
        fontFamily: "'Inter', system-ui, sans-serif",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <div
        style={{
          borderBottom: `1px solid ${COLORS.border}`,
          padding: "16px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: `${COLORS.surface}cc`,
          backdropFilter: "blur(12px)",
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: `linear-gradient(135deg, ${COLORS.cyan}33, ${COLORS.purple}33)`,
              border: `1px solid ${COLORS.cyan}55`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
            }}
          >
            ⚡
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, letterSpacing: "-0.01em" }}>MCP AI Assistant</div>
            <div style={{ fontSize: 11, color: COLORS.textSecondary }}>15 enterprise tools connected</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <PulseRing active={true} color={COLORS.green} />
          <span style={{ fontSize: 11, color: COLORS.green }}>MCP Runtime Active</span>
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, display: "flex", gap: 0, overflow: "hidden", maxHeight: "calc(100vh - 65px)" }}>

        {/* Left: Tool Registry */}
        <div
          style={{
            width: 220,
            borderRight: `1px solid ${COLORS.border}`,
            padding: "16px 12px",
            overflowY: "auto",
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div style={{ fontSize: 10, color: COLORS.textMuted, letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 600 }}>
            Tool Registry
          </div>
          <ToolRegistry activeToolIds={activeToolIds} />
          <div style={{ marginTop: "auto", padding: "10px", borderRadius: 8, background: COLORS.surface, border: `1px solid ${COLORS.border}` }}>
            <div style={{ fontSize: 10, color: COLORS.textMuted, marginBottom: 6 }}>CATEGORIES</div>
            {["Database", "Sales", "Analytics", "Reporting", "Comms", "BI", "Automation"].map((c) => (
              <div key={c} style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: COLORS.textSecondary, padding: "2px 0" }}>
                <span>{c}</span>
                <span style={{ color: COLORS.textMuted }}>{TOOLS.filter((t) => t.category === c).length}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Center: Chat + Insights */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {/* Chat area */}
          <div ref={chatRef} style={{ flex: 1, overflowY: "auto", padding: "20px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Welcome */}
            {phase === "idle" && (
              <div style={{ textAlign: "center", paddingTop: 40 }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>⚡</div>
                <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>MCP-Powered AI Assistant</div>
                <div style={{ fontSize: 13, color: COLORS.textSecondary, marginBottom: 32, maxWidth: 420, margin: "0 auto 32px" }}>
                  Connect your query to 15+ enterprise tools through dynamic MCP orchestration. Try a sample below.
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
                  {SAMPLE_QUERIES.map((q) => (
                    <button
                      key={q}
                      onClick={() => { setQuery(q); handleSubmit(q); }}
                      style={{
                        padding: "8px 14px",
                        borderRadius: 20,
                        background: COLORS.surface,
                        border: `1px solid ${COLORS.border}`,
                        color: COLORS.textSecondary,
                        fontSize: 12,
                        cursor: "pointer",
                        textAlign: "left",
                        transition: "all 0.2s",
                      }}
                      onMouseEnter={(e) => { e.target.style.borderColor = COLORS.cyan + "66"; e.target.style.color = COLORS.textPrimary; }}
                      onMouseLeave={(e) => { e.target.style.borderColor = COLORS.border; e.target.style.color = COLORS.textSecondary; }}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Messages */}
            {messages.filter(m => m.role === "user").map((m, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "flex-end" }}>
                <div
                  style={{
                    maxWidth: "70%",
                    padding: "10px 14px",
                    borderRadius: "14px 14px 4px 14px",
                    background: `linear-gradient(135deg, ${COLORS.cyan}22, ${COLORS.purple}22)`,
                    border: `1px solid ${COLORS.cyan}33`,
                    fontSize: 13,
                    lineHeight: 1.5,
                    color: COLORS.textPrimary,
                  }}
                >
                  {m.text}
                </div>
              </div>
            ))}

            {/* Streaming response */}
            {(streaming || streamedText) && (
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <div style={{ width: 28, height: 28, borderRadius: 8, background: `${COLORS.cyan}22`, border: `1px solid ${COLORS.cyan}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>⚡</div>
                <div style={{ maxWidth: "75%", padding: "10px 14px", borderRadius: "4px 14px 14px 14px", background: COLORS.panel, border: `1px solid ${COLORS.border}`, fontSize: 13, lineHeight: 1.6, color: COLORS.textPrimary }}>
                  {renderText(streamedText)}
                  {streaming && <span style={{ display: "inline-block", width: 2, height: 13, background: COLORS.cyan, marginLeft: 2, animation: "blink 1s infinite" }} />}
                </div>
              </div>
            )}

            {/* Insights grid */}
            {(phase === "done" || insightsVisible.some(Boolean)) && (
              <div style={{ marginTop: 4 }}>
                <div style={{ fontSize: 10, color: COLORS.textMuted, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10 }}>Key Metrics Extracted</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10 }}>
                  {INSIGHTS.map((item, i) => (
                    <InsightCard key={i} item={item} visible={insightsVisible[i]} />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div style={{ padding: "12px 24px 20px", borderTop: `1px solid ${COLORS.border}` }}>
            <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit(); } }}
                placeholder="Ask anything — MCP routes it to the right tools..."
                disabled={isRunning}
                rows={2}
                style={{
                  flex: 1,
                  background: COLORS.panel,
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 10,
                  padding: "10px 14px",
                  color: COLORS.textPrimary,
                  fontSize: 13,
                  resize: "none",
                  outline: "none",
                  fontFamily: "inherit",
                  lineHeight: 1.5,
                  transition: "border-color 0.2s",
                }}
                onFocus={(e) => (e.target.style.borderColor = COLORS.cyan + "66")}
                onBlur={(e) => (e.target.style.borderColor = COLORS.border)}
              />
              <button
                onClick={() => handleSubmit()}
                disabled={isRunning || !query.trim()}
                style={{
                  padding: "10px 18px",
                  borderRadius: 10,
                  background: isRunning ? COLORS.panel : `linear-gradient(135deg, ${COLORS.cyan}, ${COLORS.cyanDim})`,
                  border: `1px solid ${isRunning ? COLORS.border : COLORS.cyan}`,
                  color: isRunning ? COLORS.textMuted : COLORS.bg,
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: isRunning ? "not-allowed" : "pointer",
                  height: 66,
                  minWidth: 70,
                  transition: "all 0.2s",
                }}
              >
                {isRunning ? "⏳" : "Run"}
              </button>
            </div>
            <div style={{ fontSize: 11, color: COLORS.textMuted, marginTop: 6, paddingLeft: 2 }}>
              Enter to send · Shift+Enter for new line
            </div>
          </div>
        </div>

        {/* Right: Workflow Steps */}
        <div
          style={{
            width: 310,
            borderLeft: `1px solid ${COLORS.border}`,
            padding: "16px 12px",
            overflowY: "auto",
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            gap: 6,
          }}
        >
          <div style={{ fontSize: 10, color: COLORS.textMuted, letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 600, marginBottom: 4 }}>
            Orchestration Pipeline
          </div>

          {/* Progress bar */}
          <div style={{ height: 3, background: COLORS.border, borderRadius: 2, marginBottom: 10, overflow: "hidden" }}>
            <div
              style={{
                height: "100%",
                width: `${(completedSteps.length / WORKFLOW_STEPS.length) * 100}%`,
                background: `linear-gradient(90deg, ${COLORS.cyan}, ${COLORS.purple})`,
                borderRadius: 2,
                transition: "width 0.4s ease",
              }}
            />
          </div>

          {WORKFLOW_STEPS.map((step, i) => (
            <StepRow key={step.id} step={step} status={getStepStatus(i)} activeTools={activeToolIds} />
          ))}

          {phase === "done" && (
            <div
              style={{
                marginTop: 8,
                padding: "12px 14px",
                borderRadius: 10,
                background: `${COLORS.green}11`,
                border: `1px solid ${COLORS.green}33`,
                fontSize: 12,
                color: COLORS.green,
                textAlign: "center",
              }}
            >
              ✓ Workflow complete · 7 steps · {TOOLS.filter(t => WORKFLOW_STEPS.flatMap(s=>s.tools).includes(t.id)).length} tools used
            </div>
          )}

          {/* Architecture note */}
          <div style={{ marginTop: "auto", padding: "12px", borderRadius: 8, background: COLORS.surface, border: `1px solid ${COLORS.border}`, fontSize: 11, color: COLORS.textSecondary, lineHeight: 1.6 }}>
            <div style={{ color: COLORS.cyan, fontWeight: 600, marginBottom: 4, fontSize: 10, letterSpacing: "0.05em" }}>HOW MCP WORKS</div>
            <div>Model Context Protocol provides a <span style={{ color: COLORS.textPrimary }}>standardized interface</span> between the LLM and external tools — enabling dynamic discovery, auth, and invocation without hardcoded integrations.</div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes blink { 0%, 100% { opacity: 1 } 50% { opacity: 0 } }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #1E2E4A; border-radius: 2px; }
      `}</style>
    </div>
  );
}
