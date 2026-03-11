import { useEffect, useState } from "react";
import { SECTIONS } from "../../constants";
import KPI from "../shared/KPI";
import Logo from "../shared/Logo";

export default function HubScreen({ tickets, agents, setScreen }) {
  const [t, setT] = useState(new Date());
  useEffect(() => {
    const i = setInterval(() => setT(new Date()), 1000);
    return () => clearInterval(i);
  }, []);

  const totalWaiting = tickets.filter((x) => x.status === "waiting").length;
  const activeAgents = agents.filter((a) => a.status !== "offline").length;
  const todaySales = tickets.filter((t) => t.lifecycle === "sold").length;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--bg)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* NAV */}
      <nav
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "16px 32px",
          borderBottom: "1px solid var(--border)",
          background: "var(--s1)",
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        <Logo />
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: 20,
          }}
        >
          <KPI label="Queue" val={totalWaiting} color="var(--gold)" />
          <KPI
            label="Agents"
            val={`${activeAgents}/${agents.length}`}
            color="var(--cyan)"
          />
          <KPI label="Closed" val={todaySales} color="var(--green)" />
          <div
            className="mono"
            style={{ fontSize: 16, color: "var(--cyan)", marginLeft: 8 }}
          >
            {t.toLocaleTimeString()}
          </div>
        </div>
      </nav>

      <div
        style={{
          flex: 1,
          padding: "32px",
          maxWidth: 1200,
          margin: "0 auto",
          width: "100%",
        }}
      >
        {/* Title row */}
        <div
          style={{
            marginBottom: 28,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div
              className="orb"
              style={{
                fontSize: 11,
                letterSpacing: "3px",
                color: "var(--muted)",
                marginBottom: 6,
              }}
            >
              SCREEN SELECTOR
            </div>
            <div
              className="orb"
              style={{ fontSize: 24, fontWeight: 700, color: "var(--text)" }}
            >
              Control Hub
            </div>
          </div>
          <div style={{ fontSize: 12, color: "var(--muted)" }}>
            Motor Vehicle Queue Management System
          </div>
        </div>

        {/* Top row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3,1fr)",
            gap: 16,
            marginBottom: 24,
          }}
        >
          {[
            {
              icon: "🪪",
              title: "Customer Kiosk",
              desc: "Self-service token registration",
              color: "var(--cyan)",
              screen: "kiosk",
            },
            {
              icon: "📁",
              title: "Back Office",
              desc: "Follow-up & lead management",
              color: "var(--purple)",
              screen: "backoffice",
            },
            {
              icon: "📊",
              title: "Admin Dashboard",
              desc: "Live KPIs & performance overview",
              color: "var(--green)",
              screen: "overview",
            },
            {
              icon: "🖥️",
              title: "Agent Dashboard",
              desc: "Find agent workspace and performance",
              color: "var(--green)",
              screen: "agent-sales",
            },
            {
              icon: "👥",
              title: "Queue Dashboard",
              desc: "Find section queue status",
              color: "var(--green)",
              screen: "board-sales",
            },
          ].map((c) => (
            <button
              key={c.screen}
              onClick={() => setScreen(c.screen)}
              style={{
                background: "var(--s1)",
                border: `1px solid var(--border)`,
                borderRadius: 14,
                padding: "24px",
                textAlign: "left",
                transition: "all .2s",
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = c.color;
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = `0 8px 32px ${c.color}20`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--border)";
                e.currentTarget.style.transform = "none";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <span style={{ fontSize: 28 }}>{c.icon}</span>
              <div
                className="orb"
                style={{ fontWeight: 700, fontSize: 15, color: "var(--text)" }}
              >
                {c.title}
              </div>
              <div
                style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.5 }}
              >
                {c.desc}
              </div>
            </button>
          ))}
        </div>

        {/* Sections */}
        {/* <div
          className="orb"
          style={{
            fontSize: 10,
            letterSpacing: "2.5px",
            color: "var(--muted)",
            marginBottom: 16,
          }}
        >
          SECTION SCREENS
        </div> */}
        {/* <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))",
            gap: 16,
          }}
        >
          {SECTIONS.map((s) => {
            const waiting = tickets.filter(
              (t) => t.section === s.id && t.status === "waiting",
            ).length;
            const serving = tickets.find(
              (t) => t.section === s.id && t.status === "handling",
            );
            const secAgents = agents.filter(
              (a) => a.section === s.id && a.status !== "offline",
            );
            return (
              <div
                key={s.id}
                style={{
                  background: "var(--s1)",
                  border: "1px solid var(--border)",
                  borderRadius: 14,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: 3,
                    background: `linear-gradient(90deg,${s.color},transparent)`,
                  }}
                />
                <div style={{ padding: "20px 22px" }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      marginBottom: 16,
                    }}
                  >
                    <span style={{ fontSize: 24 }}>{s.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div
                        className="orb"
                        style={{
                          fontWeight: 600,
                          fontSize: 14,
                          color: "var(--text)",
                        }}
                      >
                        {s.label}
                      </div>
                      <div
                        style={{
                          fontSize: 11,
                          color: "var(--muted)",
                          marginTop: 2,
                        }}
                      >
                        {secAgents.length} agent
                        {secAgents.length !== 1 ? "s" : ""} · {waiting} waiting
                      </div>
                    </div>
                    {serving && (
                      <div
                        className="mono"
                        style={{ fontSize: 12, color: s.color }}
                      >
                        {serving.number}
                      </div>
                    )}
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 8,
                    }}
                  >
                    <button
                      className="btn"
                      onClick={() => setScreen(`board-${s.id}`)}
                      style={{
                        padding: "10px 0",
                        fontSize: 12,
                        background: s.dim,
                        color: s.color,
                        border: `1px solid ${s.color}40`,
                        borderRadius: 8,
                      }}
                    >
                      📺 Display Board
                    </button>
                    <button
                      className="btn"
                      onClick={() => setScreen(`agent-${s.id}`)}
                      style={{
                        padding: "10px 0",
                        fontSize: 12,
                        background: "var(--s2)",
                        color: "var(--text)",
                        border: "1px solid var(--border2)",
                        borderRadius: 8,
                      }}
                    >
                      🖥 Agent Panel
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div> */}
      </div>
    </div>
  );
}
