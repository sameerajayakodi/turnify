import { useEffect, useState } from "react";
import { VEHICLE_MODELS } from "../../constants";
import { agentStatus, formatTime, sec, timeAgo } from "../../utils";
import Chip from "../shared/Chip";

const DUMMY_NOW_SERVING = {
  sales: {
    number: "S-001",
    name: "Kasun Wijesinghe",
    model: "sedan_x",
    language: "English",
    createdAt: new Date(Date.now() - 22 * 60000),
  },
  testdrive: {
    number: "T-001",
    name: "Ishara Fernando",
    model: "testdrive",
    language: "Sinhala",
    createdAt: new Date(Date.now() - 12 * 60000),
  },
};

export default function SectionBoard({
  sectionId,
  tickets,
  agents,
  setScreen,
}) {
  const s = sec(sectionId);
  const [t, setT] = useState(new Date());
  useEffect(() => {
    const i = setInterval(() => setT(new Date()), 1000);
    return () => clearInterval(i);
  }, []);

  const handling = tickets.find(
    (x) => x.section === sectionId && x.status === "handling",
  );
  const nowServing = handling || DUMMY_NOW_SERVING[sectionId] || null;
  const assigned = tickets
    .filter((x) => x.section === sectionId && x.status === "assigned")
    .sort((a, b) => a.createdAt - b.createdAt);
  const waiting = tickets
    .filter((x) => x.section === sectionId && x.status === "waiting")
    .sort((a, b) => a.createdAt - b.createdAt);
  const queue = [...assigned, ...waiting];
  const tickerItems = queue.length > 0 ? queue : nowServing ? [nowServing] : [];
  const secAgents = agents.filter(
    (a) => a.section === sectionId && a.status !== "offline",
  );

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--bg)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          padding: "18px 32px",
          borderBottom: "1px solid var(--border)",
          gap: 16,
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
        <span style={{ fontSize: 24 }}>{s.icon}</span>
        <div
          className="orb"
          style={{ fontWeight: 700, fontSize: 20, color: "var(--text)" }}
        >
          {s.label}
        </div>
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", gap: 12 }}>
            {secAgents.map((a) => (
              <div
                key={a.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "4px 10px",
                  borderRadius: 99,
                  background: "var(--s2)",
                  border: "1px solid var(--border2)",
                }}
              >
                <div
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: agentStatus(a.status)?.color,
                    boxShadow: `0 0 6px ${agentStatus(a.status)?.color}`,
                    animation:
                      a.status === "handling" ? "pulse 1.5s infinite" : "none",
                  }}
                />
                <span style={{ fontSize: 11, color: "var(--muted)" }}>
                  {a.name.split(" ")[0]}
                </span>
              </div>
            ))}
          </div>
          <div className="mono" style={{ fontSize: 18, color: s.color }}>
            {t.toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* main */}
      <div
        style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 360px" }}
      >
        {/* LEFT — Now Serving */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "60px 40px",
            borderRight: "1px solid var(--border)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: `linear-gradient(${s.color}08 1px,transparent 1px),linear-gradient(90deg,${s.color}08 1px,transparent 1px)`,
              backgroundSize: "60px 60px",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 500,
              height: 500,
              borderRadius: "50%",
              background: `radial-gradient(${s.glow},transparent 70%)`,
              opacity: 0.4,
              pointerEvents: "none",
            }}
          />

          <div
            className="orb"
            style={{
              fontSize: 10,
              letterSpacing: "4px",
              color: "var(--muted)",
              marginBottom: 28,
              position: "relative",
            }}
          >
            NOW SERVING
          </div>
          {nowServing ? (
            <>
              <div
                className="orb mono"
                style={{
                  fontSize: "min(20vw,160px)",
                  fontWeight: 900,
                  lineHeight: 1,
                  color: s.color,
                  textShadow: `0 0 100px ${s.glow}`,
                  letterSpacing: "-4px",
                  position: "relative",
                  animation: "glow-pulse 2s ease infinite",
                }}
              >
                {nowServing.number}
              </div>
              <div
                style={{
                  position: "relative",
                  marginTop: 24,
                  textAlign: "center",
                }}
              >
                <div style={{ fontWeight: 700, fontSize: 28, marginBottom: 4 }}>
                  {nowServing.name}
                </div>
                <div style={{ fontSize: 14, color: "var(--muted)" }}>
                  {VEHICLE_MODELS.find((m) => m.id === nowServing.model)?.label}{" "}
                  · {nowServing.language}
                </div>
                <div
                  style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}
                >
                  Waiting since {formatTime(nowServing.createdAt)}
                </div>
              </div>
            </>
          ) : (
            <div style={{ position: "relative", textAlign: "center" }}>
              <div
                className="orb"
                style={{
                  fontSize: 80,
                  opacity: 0.1,
                  color: s.color,
                  fontWeight: 900,
                }}
              >
                ---
              </div>
              <div
                style={{ color: "var(--muted)", fontSize: 18, marginTop: 12 }}
              >
                No customer being served
              </div>
            </div>
          )}
        </div>

        {/* RIGHT — Queue */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            padding: "28px 22px",
            overflow: "hidden",
          }}
        >
          <div
            className="orb"
            style={{
              fontSize: 10,
              letterSpacing: "2px",
              color: "var(--muted)",
              marginBottom: 18,
            }}
          >
            QUEUE ({queue.length})
          </div>
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            {queue.length === 0 && (
              <div
                style={{
                  color: "var(--muted)",
                  fontSize: 13,
                  textAlign: "center",
                  marginTop: 40,
                }}
              >
                Queue is empty
              </div>
            )}
            {queue.map((ticket, i) => (
              <div
                key={ticket.id}
                style={{
                  padding: "14px 16px",
                  borderRadius: 10,
                  background: i === 0 ? s.dim : "var(--s1)",
                  border: `1px solid ${i === 0 ? s.color : "var(--border)"}`,
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: "50%",
                    background: "var(--s2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 11,
                    color: "var(--muted)",
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {i + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <div
                    className="mono"
                    style={{
                      fontSize: 17,
                      color: i === 0 ? s.color : "var(--text)",
                    }}
                  >
                    {ticket.number}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: "var(--muted)",
                      marginTop: 2,
                    }}
                  >
                    {ticket.name} · {ticket.language}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  {ticket.status === "assigned" && (
                    <Chip label="Assigned" color="var(--cyan)" />
                  )}
                  {i === 0 && ticket.status === "waiting" && (
                    <Chip label="Next" color={s.color} />
                  )}
                  <div
                    style={{
                      fontSize: 11,
                      color: "var(--muted)",
                      marginTop: 4,
                    }}
                  >
                    {timeAgo(ticket.createdAt)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ticker */}
      <div
        style={{
          borderTop: "1px solid var(--border)",
          padding: "10px 0",
          overflow: "hidden",
          background: "var(--s1)",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: "100px",
            animation: "ticker 25s linear infinite",
            whiteSpace: "nowrap",
            fontSize: 12,
            color: "var(--muted)",
          }}
        >
          {tickerItems.length === 0 ? (
            <span style={{ flexShrink: 0 }}>
              &nbsp;&nbsp;&nbsp;&nbsp;{s.icon} {s.label}: queue is
              empty&nbsp;&nbsp;&nbsp;&nbsp;
            </span>
          ) : (
            [...Array(4)].flatMap((_, ri) =>
              tickerItems.map((ticket, index) => (
                <span
                  key={`${ri}-${ticket.id ?? ticket.number}-${index}`}
                  style={{ flexShrink: 0 }}
                >
                  &nbsp;&nbsp;&nbsp;&nbsp;{s.icon} {ticket.number} -{" "}
                  {ticket.name}
                  {ticket.status === "assigned"
                    ? " (Assigned)"
                    : ticket.status === "waiting"
                      ? " (Waiting)"
                      : ""}
                  &nbsp;&nbsp;&nbsp;&nbsp;
                </span>
              )),
            )
          )}
        </div>
      </div>
    </div>
  );
}
