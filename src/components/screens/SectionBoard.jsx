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
  const calling = tickets.filter(
    (x) => x.status === "calling",
  )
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
        {/* <span style={{ fontSize: 24 }}>{s.icon}</span>
        <div
          className="orb"
          style={{ fontWeight: 700, fontSize: 20, color: "var(--text)" }}
        >
          {s.label}
        </div> */}
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          {/* <div style={{ display: "flex", gap: 12 }}>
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
          </div> */}
          <div className="mono" style={{ fontSize: 18, color: s.color }}>
            {t.toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* main */}
      <div
        style={{ flex: 1, display: "grid", gridTemplateColumns: "340px 1fr 360px" }}
      >

        {/* LEFT - counter list */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            padding: "24px 18px",
            overflow: "hidden",
            borderRight: "1px solid var(--border)",
          }}
        >
          <div
            className="orb"
            style={{
              fontSize: 10,
              letterSpacing: "2px",
              color: "var(--muted)",
              marginBottom: 16,
              fontWeight: 700,
            }}
          >
            COUNTERS ( {secAgents.length} )
          </div>
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            {agents.length === 0 && (
              <div
                style={{
                  color: "var(--muted)",
                  fontSize: 13,
                  textAlign: "center",
                  marginTop: 40,
                }}
              >
                No counters available
              </div>
            )}
            {agents.map((agent, index) => {
              const agentTicket = tickets.find(
                (x) => x.agentId === agent.id && x.status === "handling",
              );
              const statusInfo = agentStatus(agent.status);

              return (
                <div
                  key={agent.id}
                  style={{
                    padding: "14px 14px",
                    borderRadius: 8,
                    background: "var(--s1)",
                    border: `1px solid ${
                      agent.status === "available" ? s.color : "var(--border)"
                    }`,
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                    cursor: "pointer",
                    transition: "border-color 0.2s",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                    }}
                  >
                    <div
                      className="mono"
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: "var(--text)",
                        letterSpacing: "0.5px",
                      }}
                    >
                      COUNTER
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        padding: "3px 8px",
                        borderRadius: 3,
                        background: statusInfo?.bg,
                        border: `1px solid ${statusInfo?.color}`,
                        flexShrink: 0,
                      }}
                    >
                      <div
                        style={{
                          width: 3,
                          height: 3,
                          borderRadius: "50%",
                          background: statusInfo?.color,
                          boxShadow: `0 0 4px ${statusInfo?.color}`,
                          animation:
                            agent.status === "handling"
                              ? "pulse 1.5s infinite"
                              : "none",
                        }}
                      />
                      <span
                        className="mono"
                        style={{
                          fontSize: 8,
                          color: statusInfo?.color,
                          fontWeight: 700,
                          letterSpacing: "0.5px",
                          textTransform: "uppercase",
                        }}
                      >
                        {agentStatus(agent.status)?.label}
                      </span>
                    </div>
                  </div>

                  {agentTicket ? (
                    <div style={{ display: "flex", flexDirection: "row", justifyContent:'space-between' }}>
                      <div
                        style={{
                          fontSize: 18,
                          fontWeight: 700,
                          marginBottom: 4,
                          letterSpacing: "-0.5px",
                        }}
                      >
                        C-0{index+1}
                      </div>
                      <div
                        className="mono"
                        style={{
                          fontSize: 22,
                          fontWeight: 700,
                          color: s.color,
                          marginBottom: 4,
                          letterSpacing: "-0.5px",
                        }}
                      >
                        {agentTicket.number}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div
                        style={{
                          fontSize: 18,
                          fontWeight: 700,
                          marginBottom: 4,
                          letterSpacing: "-0.5px",
                        }}
                      >
                        C-0{index+1}
                      </div>
                      <div
                        style={{
                          fontSize: 11,
                          color: "var(--muted)",
                          fontStyle: "italic",
                        }}
                      >
                        {agent.status === "available"
                          ? "- Awaiting next customer -"
                          : "- Not available -"}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* MIBBLE — Now Serving */}
        {/* <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "40px 32px",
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
        </div> */}

                <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            padding: "24px 16px",
            borderRight: "1px solid var(--border)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            className="orb"
            style={{
              fontSize: 9,
              letterSpacing: "3px",
              color: "var(--muted)",
              marginBottom: 16,
              position: "relative",
              fontWeight: 700,
            }}
          >
            NOW CALLING
          </div>

          <div
            style={{
              flex: 1,
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: 8,
              // width: "100%",
            }}
          >
            {calling.length === 0 && (
              <div
                style={{
                  color: "var(--muted)",
                  fontSize: 12,
                  textAlign: "center",
                  marginTop: 40,
                }}
              >
                No customers being called
              </div>
            )}
            {calling.length > 0 && calling.map(( ticket, index ) => (
                <div
                  key={index}
                  style={{
                    padding: "25px 30px",
                    borderRadius: '16px',
                    background: "var(--bg2)",
                    border: `1px solid`,
                    borderTop: '5px solid',
                    borderColor: '#ffd700',
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                  }}
                >
                <div
                className="orb mono"
                style={{
                  fontSize: "90px",
                  fontWeight: 700,
                  lineHeight: 1,
                  color: s.color,
                  textShadow: `0 0 100px ${s.glow}`,
                  // letterSpacing: "-4px",
                  position: "relative",
                }}
              >
                {ticket.number}
              </div>
              <div
                style={{
                  position: "relative",
                  marginTop: 24,
                  textAlign: "center",

                  fontSize: 10,
                  letterSpacing: ".1em",
                  display:'inline-flex',
                  alignItems:'center',
                  gap:'5px',
                  padding:'3px 10px',
                  borderRadius:'4px',
                  background:'var(--amber2)',
                  border:'1px solid rgba(255,193,48,.22)',
                }}
              >
                <div style={{ fontWeight: 600, fontSize: 18, marginBottom: 4 }}>
                  COUNTER - 0{ticket.counter}
                </div>
                <div style={{   
                  fontSize: 18,
                  marginBottom: 4,
                  animation:'blink 1.5s infinite', 
                  }}>
                  ▶️
                </div>

              </div>
            </div>
              ))}
          </div>
        </div>

        {/* RIGHT — Queue */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            padding: "24px 18px",
            overflow: "hidden",
          }}
        >
          <div
            className="orb"
            style={{
              fontSize: 9,
              letterSpacing: "5px",
              color: "var(--muted)",
              fontWeight: 700,
              marginBottom: 16,
            }}
          >
            QUEUE ( {queue.length} )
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
                  fontSize: 12,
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
                  padding: "12px 14px",
                  borderRadius: 8,
                  background: i === 0 ? s.dim : "var(--s1)",
                  border: `1px solid ${i === 0 ? s.color : "var(--border)"}`,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: "50%",
                    background: "var(--s2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 10,
                    color: "var(--muted)",
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {i + 1}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    className="mono"
                    style={{
                      fontSize: 15,
                      color: i === 0 ? s.color : "var(--text)",
                    }}
                  >
                    {ticket.number}
                  </div>
                  <div
                    style={{
                      fontSize: 10,
                      color: "var(--muted)",
                      marginTop: 2,
                    }}
                  >
                    {ticket.name}
                  </div>
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  {ticket.status === "assigned" && (
                    <Chip label="Assigned" color="var(--cyan)" />
                  )}
                  {i === 0 && ticket.status === "waiting" && (
                    <Chip label="Next" color={s.color} />
                  )}
                  <div
                    style={{
                      fontSize: 10,
                      color: "var(--muted)",
                      marginTop: 2,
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
      {/* <div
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
      </div> */}
    </div>
  );
}
