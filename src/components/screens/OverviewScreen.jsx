import { LIFECYCLE, SECTIONS } from "../../constants";
import { agentStatus, sec } from "../../utils";

export default function OverviewScreen({ tickets, agents, setScreen }) {
  const total = tickets.length;
  const sold = tickets.filter((t) => t.lifecycle === "sold").length;
  const dead = tickets.filter((t) => t.lifecycle === "dead").length;
  const waiting = tickets.filter((t) => t.status === "waiting").length;
  const conversion = total > 0 ? Math.round((sold / total) * 100) : 0;
  const activeAgents = agents.filter((a) => a.status !== "offline").length;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "16px 28px",
          borderBottom: "1px solid var(--border)",
          background: "var(--s1)",
        }}
      >
        <button
          className="btn btn-ghost"
          onClick={() => setScreen("hub")}
          style={{ fontSize: 12 }}
        >
          ← Hub
        </button>
        <div>
          <div className="orb" style={{ fontWeight: 700, fontSize: 18 }}>
            Admin Dashboard
          </div>
          <div style={{ fontSize: 11, color: "var(--muted)" }}>
            Real-time system overview
          </div>
        </div>
      </div>

      <div style={{ padding: "32px", maxWidth: 1200, margin: "0 auto" }}>
        {/* KPI row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))",
            gap: 16,
            marginBottom: 28,
          }}
        >
          {[
            {
              label: "Total Walk-ins",
              val: total,
              color: "var(--cyan)",
              icon: "👤",
            },
            {
              label: "In Queue",
              val: waiting,
              color: "var(--gold)",
              icon: "⏳",
            },
            { label: "Sold", val: sold, color: "var(--green)", icon: "🏆" },
            { label: "Dead Leads", val: dead, color: "var(--red)", icon: "💀" },
            {
              label: "Conversion %",
              val: `${conversion}%`,
              color: "var(--purple)",
              icon: "📈",
            },
            {
              label: "Active Agents",
              val: `${activeAgents}/${agents.length}`,
              color: "var(--cyan)",
              icon: "🖥",
            },
          ].map((k) => (
            <div
              key={k.label}
              style={{
                background: "var(--s1)",
                border: "1px solid var(--border)",
                borderRadius: 12,
                padding: "20px",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: -10,
                  right: -10,
                  fontSize: 40,
                  opacity: 0.08,
                }}
              >
                {k.icon}
              </div>
              <div
                className="orb"
                style={{
                  fontSize: 30,
                  fontWeight: 800,
                  color: k.color,
                  marginBottom: 4,
                }}
              >
                {k.val}
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: "var(--muted)",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                }}
              >
                {k.label}
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 24,
            marginBottom: 24,
          }}
        >
          {/* Section breakdown */}
          <div className="card">
            <div
              className="orb"
              style={{
                fontSize: 12,
                letterSpacing: "1.5px",
                color: "var(--muted)",
                marginBottom: 16,
              }}
            >
              SECTION BREAKDOWN
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {SECTIONS.map((s) => {
                const st = tickets.filter((t) => t.section === s.id);
                const w = st.filter((t) => t.status === "waiting").length;
                const closed = st.filter((t) => t.lifecycle === "sold").length;
                const pct =
                  st.length > 0 ? Math.round((closed / st.length) * 100) : 0;
                return (
                  <div
                    key={s.id}
                    style={{ display: "flex", alignItems: "center", gap: 12 }}
                  >
                    <span style={{ width: 20, textAlign: "center" }}>
                      {s.icon}
                    </span>
                    <span
                      style={{ fontSize: 13, flex: 1, color: "var(--text)" }}
                    >
                      {s.label}
                    </span>
                    <div
                      style={{ display: "flex", gap: 6, alignItems: "center" }}
                    >
                      <span style={{ fontSize: 11, color: "var(--muted)" }}>
                        Q:{w}
                      </span>
                      <span style={{ fontSize: 11, color: "var(--green)" }}>
                        {" "}
                        Sold:{closed}
                      </span>
                    </div>
                    <div
                      style={{
                        width: 80,
                        height: 5,
                        background: "var(--s3)",
                        borderRadius: 99,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: "100%",
                          background: s.color,
                          borderRadius: 99,
                        }}
                      />
                    </div>
                    <span
                      className="mono"
                      style={{
                        fontSize: 11,
                        color: s.color,
                        width: 32,
                        textAlign: "right",
                      }}
                    >
                      {pct}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Agent performance */}
          <div className="card">
            <div
              className="orb"
              style={{
                fontSize: 12,
                letterSpacing: "1.5px",
                color: "var(--muted)",
                marginBottom: 16,
              }}
            >
              AGENT PERFORMANCE
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {agents.map((a) => {
                const s = sec(a.section);
                const handled = tickets.filter(
                  (t) => t.agentId === a.id,
                ).length;
                const closed = tickets.filter(
                  (t) =>
                    t.agentId === a.id &&
                    (t.lifecycle === "sold" || t.lifecycle === "dead"),
                ).length;
                const as = agentStatus(a.status);
                return (
                  <div
                    key={a.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "10px 12px",
                      background: "var(--s2)",
                      borderRadius: 8,
                    }}
                  >
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: "50%",
                        background: `${s.color}20`,
                        border: `1px solid ${s.color}40`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 13,
                        fontWeight: 600,
                        color: s.color,
                        flexShrink: 0,
                      }}
                    >
                      {a.name[0]}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>
                        {a.name}
                      </div>
                      <div style={{ fontSize: 11, color: "var(--muted)" }}>
                        {s.short}
                      </div>
                    </div>
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 6 }}
                    >
                      <span style={{ fontSize: 11, color: "var(--muted)" }}>
                        Handled: {handled}
                      </span>
                      <span style={{ fontSize: 11, color: "var(--green)" }}>
                        Closed: {closed}
                      </span>
                    </div>
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 5 }}
                    >
                      <div
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          background: as.color,
                          flexShrink: 0,
                        }}
                      />
                      <span style={{ fontSize: 10, color: as.color }}>
                        {as.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sales lifecycle funnel */}
        <div className="card">
          <div
            className="orb"
            style={{
              fontSize: 12,
              letterSpacing: "1.5px",
              color: "var(--muted)",
              marginBottom: 20,
            }}
          >
            SALES LIFECYCLE FUNNEL
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(6,1fr)",
              gap: 8,
            }}
          >
            {LIFECYCLE.map((lc) => {
              const count = tickets.filter((t) => t.lifecycle === lc.id).length;
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div
                  key={lc.id}
                  style={{
                    textAlign: "center",
                    padding: "16px 8px",
                    background: "var(--s2)",
                    borderRadius: 10,
                    border: `1px solid ${lc.color}30`,
                  }}
                >
                  <div
                    className="orb"
                    style={{
                      fontSize: 28,
                      fontWeight: 800,
                      color: lc.color,
                      marginBottom: 4,
                    }}
                  >
                    {count}
                  </div>
                  <div
                    style={{
                      fontSize: 10,
                      color: "var(--muted)",
                      marginBottom: 8,
                      lineHeight: 1.3,
                    }}
                  >
                    {lc.label}
                  </div>
                  <div
                    style={{
                      height: 3,
                      background: "var(--s3)",
                      borderRadius: 99,
                    }}
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        height: "100%",
                        background: lc.color,
                        borderRadius: 99,
                      }}
                    />
                  </div>
                  <div style={{ fontSize: 10, color: lc.color, marginTop: 4 }}>
                    {pct}%
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
