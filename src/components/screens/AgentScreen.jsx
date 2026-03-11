import { useState } from "react";
import { AGENT_STATUSES, LIFECYCLE, VEHICLE_MODELS } from "../../constants";
import { agentStatus, formatTime, lifecycle, sec, timeAgo } from "../../utils";
import LCChip from "../shared/LCChip";
import Tag from "../shared/Tag";

export default function AgentScreen({
  sectionId,
  tickets,
  setTickets,
  agents,
  setAgents,
  showToast,
  setScreen,
}) {
  const s = sec(sectionId);
  const [agentId, setAgentId] = useState(
    agents.find((a) => a.section === sectionId)?.id || null,
  );
  const [loggedIn, setLoggedIn] = useState(false);
  const [password, setPassword] = useState("");
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState({
    text: "",
    closeDate: "",
    customerType: "New",
    budget: "",
    model: "",
    competitor: "",
    probability: "",
  });
  const [filter, setFilter] = useState("active");

  const agent = agents.find((a) => a.id === agentId);
  const sectionTickets = tickets.filter((t) => t.section === sectionId);
  const filtered = sectionTickets
    .filter((t) => {
      if (filter === "active")
        return (
          t.status !== "closed" &&
          t.lifecycle !== "sold" &&
          t.lifecycle !== "dead"
        );
      if (filter === "closed")
        return t.lifecycle === "sold" || t.lifecycle === "dead";
      return true;
    })
    .sort((a, b) => a.createdAt - b.createdAt);

  const stats = {
    waiting: sectionTickets.filter((t) => t.status === "waiting").length,
    assigned: sectionTickets.filter((t) => t.status === "assigned").length,
    handling: sectionTickets.filter((t) => t.status === "handling").length,
    closed: sectionTickets.filter(
      (t) => t.lifecycle === "sold" || t.lifecycle === "dead",
    ).length,
  };

  function handleLogin() {
    if (!agentId || !password.trim()) {
      showToast("Please select agent and enter password", "var(--red)");
      return;
    }
    // Simple password check (in real app, would be more secure)
    if (password === "1234") {
      setLoggedIn(true);
      showToast(`Welcome ${agent?.name}!`, s.color);
      setPassword("");
    } else {
      showToast("Incorrect password", "var(--red)");
      setPassword("");
    }
  }

  function handleLogout() {
    setLoggedIn(false);
    setPassword("");
    setSelected(null);
    showToast("Logged out", "var(--muted)");
  }

  function setAgentStatusFn(status) {
    setAgents((prev) =>
      prev.map((a) => (a.id === agentId ? { ...a, status } : a)),
    );
    showToast(
      `Status updated: ${agentStatus(status)?.label}`,
      agentStatus(status)?.color,
    );
  }

  function updateTicket(id, patch) {
    setTickets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    );
    if (selected?.id === id) setSelected((p) => ({ ...p, ...patch }));
  }

  function addNote() {
    if (!notes.text.trim()) return;
    const note = {
      ...notes,
      by: agent?.name || "Agent",
      ts: new Date(),
      stage: selected.lifecycle,
    };
    updateTicket(selected.id, { notes: [...selected.notes, note] });
    setNotes({
      text: "",
      closeDate: "",
      customerType: "New",
      budget: "",
      model: "",
      competitor: "",
      probability: "",
    });
    showToast("Note saved");
  }

  function startHandling() {
    updateTicket(selected.id, { status: "handling", lifecycle: "assigned" });
    setAgentStatusFn("handling");
    showToast(`Started handling ${selected.number}`, s.color);
  }

  function setLifecycle(lc) {
    const isClosed = lc === "sold" || lc === "dead";
    updateTicket(selected.id, {
      lifecycle: lc,
      status: isClosed ? "closed" : "assigned",
      closedAt: isClosed ? new Date() : null,
    });
    showToast(`Status → ${lifecycle(lc)?.label}`, lifecycle(lc)?.color);
    if (isClosed) {
      setSelected(null);
    }
  }

  function callNextToken() {
    // Get next available token from queue (waiting or assigned status)
    const availableTokens = sectionTickets
      .filter((t) => t.status === "waiting" || t.status === "assigned")
      .sort((a, b) => a.createdAt - b.createdAt);

    if (availableTokens.length === 0) {
      showToast("No tokens in queue", "var(--muted)");
      return;
    }

    const nextToken = availableTokens[0];
    setSelected(nextToken);
    updateTicket(nextToken.id, { status: "assigned" });
    showToast(`Called token ${nextToken.number}`, s.color);
  }

  // Check if agent can call next token
  const canCallNextToken = !selected || selected.lifecycle === "sold" || selected.lifecycle === "dead";

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--bg)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {!loggedIn ? (
        // LOGIN SCREEN
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "400px",
              padding: "40px 32px",
              borderRadius: 12,
              background: "var(--s1)",
              border: "1px solid var(--border)",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 12,
                marginBottom: 32,
              }}
            >
              <div
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: "50%",
                  background: `linear-gradient(135deg,${s.color}33,${s.color}11)`,
                  border: `2px solid ${s.color}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 32,
                }}
              >
                {s.icon}
              </div>
              <div style={{ textAlign: "center" }}>
                <h2
                  style={{
                    fontSize: 24,
                    fontWeight: 700,
                    marginBottom: 4,
                    color: "var(--text)",
                  }}
                >
                  Agent Login
                </h2>
                <p style={{ fontSize: 13, color: "var(--muted)" }}>
                  {s.label} Section
                </p>
              </div>
            </div>

            <div className="field" style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 12 }}>Select Agent *</label>
              <select
                value={agentId || ""}
                onChange={(e) => {
                  setAgentId(e.target.value);
                  setPassword("");
                }}
                style={{
                  width: "100%",
                  background: "var(--s2)",
                  border: "1px solid var(--border)",
                  color: "var(--text)",
                  padding: "10px 12px",
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 500,
                }}
              >
                <option value="">Choose an agent...</option>
                {agents
                  .filter((a) => a.section === sectionId)
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
              </select>
            </div>

            <div className="field" style={{ marginBottom: 28 }}>
              <label style={{ fontSize: 12 }}>Password *</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                placeholder="Enter password"
                style={{
                  width: "100%",
                  background: "var(--s2)",
                  border: "1px solid var(--border)",
                  color: "var(--text)",
                  padding: "10px 12px",
                  borderRadius: 8,
                  fontSize: 13,
                  boxSizing: "border-box",
                }}
              />
              <div
                style={{
                  fontSize: 10,
                  color: "var(--muted)",
                  marginTop: 6,
                }}
              >
                Demo password: <span style={{ fontWeight: 600 }}>1234</span>
              </div>
            </div>

            <button
              onClick={handleLogin}
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: 8,
                background: s.color,
                color: "#000",
                border: "none",
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              Sign In
            </button>

            <button
              onClick={() => setScreen("hub")}
              style={{
                width: "100%",
                padding: "10px",
                marginTop: 12,
                borderRadius: 8,
                background: "transparent",
                color: "var(--muted)",
                border: "1px solid var(--border)",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              Back to Hub
            </button>
          </div>
        </div>
      ) : (
        // MAIN AGENT SCREEN
        <>
          {/* header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "14px 24px",
          borderBottom: "1px solid var(--border)",
          background: "var(--s1)",
        }}
      >
        <button
          className="btn btn-ghost"
          onClick={handleLogout}
          style={{ fontSize: 12 }}
        >
          ← Logout
        </button>
        {/* <div
          style={{
            width: 4,
            height: 32,
            borderRadius: 99,
            background: s.color,
            boxShadow: `0 0 8px ${s.color}`,
          }}
        />
        <span style={{ fontSize: 20 }}>{s.icon}</span>
        <div>
          <div className="orb" style={{ fontWeight: 700, fontSize: 16 }}>
            {s.label}
          </div>
          <div style={{ fontSize: 11, color: "var(--muted)" }}>Agent Panel</div>
        </div> */}
        {/* Stats */}
        <div style={{ marginLeft: "auto", display: "flex", gap: 20 }}>
          {[
            ["Waiting", stats.waiting, "var(--gold)"],
            ["Handling", stats.handling, s.color],
            ["Assigned", stats.assigned, "var(--cyan)"],
            ["Closed", stats.closed, "var(--green)"],
          ].map(([l, v, c]) => (
            <div key={l} style={{ textAlign: "center" }}>
              <div
                className="orb mono"
                style={{ fontSize: 20, color: c, fontWeight: 700 }}
              >
                {v}
              </div>
              <div
                style={{
                  fontSize: 10,
                  color: "var(--muted)",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                }}
              >
                {l}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Agent switcher + status */}
      <div
        style={{
          padding: "12px 24px",
          borderBottom: "1px solid var(--border)",
          background: "var(--s2)",
          display: "flex",
          alignItems: "center",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: `linear-gradient(135deg,${s.color}33,${s.color}11)`,
              border: `1px solid ${s.color}40`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 16,
            }}
          >
            {agent ? agent.name[0] : "?"}
          </div>
          <select
            value={agentId || ""}
            disabled
            onChange={(e) => setAgentId(e.target.value)}
            style={{
              background: "var(--s3)",
              border: "1px solid var(--border2)",
              color: "var(--text)",
              padding: "6px 12px",
              borderRadius: 8,
              fontSize: 13,
            }}
          >
            {agents
              .filter((a) => a.section === sectionId)
              .map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
          </select>
        </div>
        {agent && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span
              style={{
                fontSize: 11,
                color: "var(--muted)",
                alignSelf: "center",
              }}
            >
              Status:
            </span>
            {AGENT_STATUSES.filter((a) => a.id !== "offline").map((as) => (
              <button
                key={as.id}
                onClick={() => setAgentStatusFn(as.id)}
                style={{
                  padding: "5px 12px",
                  borderRadius: 99,
                  fontSize: 11,
                  fontWeight: 600,
                  transition: "all .15s",
                  background:
                    agent.status === as.id ? `${as.color}20` : "transparent",
                  color: agent.status === as.id ? as.color : "var(--muted)",
                  border: `1px solid ${agent.status === as.id ? as.color + "60" : "var(--border2)"}`,
                }}
              >
                {as.id === "handling" && (
                  <span
                    style={{
                      display: "inline-block",
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      background: as.color,
                      marginRight: 4,
                      animation:
                        agent.status === as.id ? "pulse 1.2s infinite" : "none",
                    }}
                  />
                )}
                {as.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main three-col */}
      <div
        style={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: "290px 1fr 340px",
          overflow: "hidden",
        }}
      >
        {/* LEFT list */}
        <div
          style={{
            borderRight: "1px solid var(--border)",
            display: "flex",
            flexDirection: "column",
            background: "var(--s1)",
          }}
        >
          <div
            style={{
              padding: "12px",
              borderBottom: "1px solid var(--border)",
              display: "flex",
              gap: 6,
            }}
          >
            {[
              ["active", "Handling"],
              ["closed", "Closed"],
              ["all", "All"],
            ].map(([v, l]) => (
              <button
                key={v}
                onClick={() => setFilter(v)}
                style={{
                  flex: 1,
                  padding: "7px 0",
                  fontSize: 11,
                  borderRadius: 7,
                  fontWeight: 600,
                  transition: "all .15s",
                  background: filter === v ? s.dim : "transparent",
                  color: filter === v ? s.color : "var(--muted)",
                  border: `1px solid ${filter === v ? s.color + "50" : "transparent"}`,
                }}
              >
                {l}
              </button>
            ))}
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: "10px" }}>
            {filtered.length === 0 && (
              <div
                style={{
                  color: "var(--muted)",
                  fontSize: 12,
                  textAlign: "center",
                  padding: 32,
                }}
              >
                No tickets
              </div>
            )}
            {filtered.map((t) => (
              <div
                key={t.id}
                onClick={() => setSelected(t)}
                style={{
                  padding: "12px 14px",
                  borderRadius: 10,
                  marginBottom: 7,
                  cursor: "pointer",
                  background: selected?.id === t.id ? s.dim : "var(--s2)",
                  border: `1px solid ${selected?.id === t.id ? s.color : "var(--border)"}`,
                  transition: "all .15s",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 4,
                  }}
                >
                  <span
                    className="mono"
                    style={{
                      fontSize: 16,
                      color: selected?.id === t.id ? s.color : "var(--text)",
                    }}
                  >
                    {t.number}
                  </span>
                  <LCChip lc={t.lifecycle} />
                </div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{t.name}</div>
                <div
                  style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}
                >
                  {VEHICLE_MODELS.find((m) => m.id === t.model)?.label} ·{" "}
                  {timeAgo(t.createdAt)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* MIDDLE - Form */}
        <div style={{ padding: "24px", overflowY: "auto", borderRight: "1px solid var(--border)" }}>
          {!selected ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                color: "var(--muted)",
                gap: 12,
              }}
            >
              <span style={{ fontSize: 48, opacity: 0.2 }}>{s.icon}</span>
              <span style={{ fontSize: 14 }}>Select a ticket to manage</span>
            </div>
          ) : (
            <div style={{ animation: "fadeUp .3s ease" }}>
              {/* Notes section */}
              <div>
                <div
                  style={{
                    fontSize: 10,
                    textTransform: "uppercase",
                    letterSpacing: "1.5px",
                    color: "var(--muted)",
                    marginBottom: 14,
                  }}
                  className="orb"
                >
                  Discussion Notes
                </div>

                {selected.notes.length > 0 && (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                      marginBottom: 16,
                    }}
                  >
                    {selected.notes.map((n, i) => (
                      <div
                        key={i}
                        className="card-sm"
                        style={{ background: "var(--s1)" }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            marginBottom: 8,
                          }}
                        >
                          <span style={{ fontSize: 11, color: "var(--cyan)" }}>
                            {n.by}
                          </span>
                          <span style={{ fontSize: 11, color: "var(--muted)" }}>
                            {n.ts.toLocaleString()}
                          </span>
                        </div>
                        <div
                          style={{
                            fontSize: 12,
                            lineHeight: 1.6,
                            color: "var(--text)",
                            marginBottom: 8,
                          }}
                        >
                          {n.text}
                        </div>
                        <div
                          style={{ display: "flex", gap: 6, flexWrap: "wrap" }}
                        >
                          {n.customerType && (
                            <Tag label={`Type: ${n.customerType}`} />
                          )}
                          {n.budget && (
                            <Tag label={`Budget: LKR ${n.budget}`} />
                          )}
                          {n.model && <Tag label={`Model: ${n.model}`} />}
                          {n.competitor && (
                            <Tag
                              label={`vs ${n.competitor}`}
                              color="var(--orange)"
                            />
                          )}
                          {n.probability && (
                            <Tag
                              label={`${n.probability}% likely`}
                              color="var(--green)"
                            />
                          )}
                          {n.closeDate && (
                            <Tag
                              label={`Close by: ${n.closeDate}`}
                              color="var(--gold)"
                            />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {selected.lifecycle !== "sold" &&
                  selected.lifecycle !== "dead" && (
                    <div
                      className="card-sm"
                      style={{ background: "var(--s1)" }}
                    >
                      <div
                        style={{
                          fontSize: 10,
                          textTransform: "uppercase",
                          letterSpacing: "1px",
                          color: "var(--muted)",
                          marginBottom: 12,
                        }}
                      >
                        Add Note
                      </div>
                      <div className="field" style={{ marginBottom: 12 }}>
                        <label>Discussion Summary *</label>
                        <textarea
                          className="inp"
                          value={notes.text}
                          onChange={(e) =>
                            setNotes((p) => ({ ...p, text: e.target.value }))
                          }
                          placeholder="Summarize what was discussed..."
                          style={{ minHeight: "80px" }}
                        />
                      </div>
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr",
                          gap: 8,
                          marginBottom: 12,
                        }}
                      >
                        <div className="field" style={{ marginBottom: 0 }}>
                          <label>Customer Type</label>
                          <select
                            className="inp"
                            value={notes.customerType}
                            onChange={(e) =>
                              setNotes((p) => ({
                                ...p,
                                customerType: e.target.value,
                              }))
                            }
                          >
                            <option>New</option>
                            <option>Existing</option>
                          </select>
                        </div>
                        <div className="field" style={{ marginBottom: 0 }}>
                          <label>Probability (%)</label>
                          <input
                            className="inp"
                            type="number"
                            min={0}
                            max={100}
                            placeholder="e.g. 70"
                            value={notes.probability}
                            onChange={(e) =>
                              setNotes((p) => ({
                                ...p,
                                probability: e.target.value,
                              }))
                            }
                          />
                        </div>
                        <div className="field" style={{ marginBottom: 0 }}>
                          <label>Expected Close Date</label>
                          <input
                            className="inp"
                            type="date"
                            value={notes.closeDate}
                            onChange={(e) =>
                              setNotes((p) => ({
                                ...p,
                                closeDate: e.target.value,
                              }))
                            }
                          />
                        </div>
                        <div className="field" style={{ marginBottom: 0 }}>
                          <label>Budget (LKR)</label>
                          <input
                            className="inp"
                            placeholder="e.g. 6,500,000"
                            value={notes.budget}
                            onChange={(e) =>
                              setNotes((p) => ({
                                ...p,
                                budget: e.target.value,
                              }))
                            }
                          />
                        </div>
                        <div className="field" style={{ marginBottom: 0 }}>
                          <label>Interested Model</label>
                          <input
                            className="inp"
                            placeholder="e.g. SUV Ranger"
                            value={notes.model}
                            onChange={(e) =>
                              setNotes((p) => ({ ...p, model: e.target.value }))
                            }
                          />
                        </div>
                        <div className="field" style={{ marginBottom: 0 }}>
                          <label>Competitor Reference</label>
                          <input
                            className="inp"
                            placeholder="e.g. Toyota Prius"
                            value={notes.competitor}
                            onChange={(e) =>
                              setNotes((p) => ({
                                ...p,
                                competitor: e.target.value,
                              }))
                            }
                          />
                        </div>
                      </div>
                      <button
                        className="btn btn-cyan"
                        style={{ width: "100%", padding: 11, fontSize: 12 }}
                        disabled={!notes.text.trim()}
                        onClick={addNote}
                      >
                        + Save Note
                      </button>
                    </div>
                  )}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT - Token Details */}
        <div style={{ padding: "24px", overflowY: "auto", background: "var(--s1)" }}>
          {canCallNextToken ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                color: "var(--muted)",
                gap: 20,
              }}
            >
              <div style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: 48,
                    opacity: 0.2,
                    marginBottom: 12,
                  }}
                >
                  {s.icon}
                </div>
                <div style={{ fontSize: 13, marginBottom: 8 }}>
                  {selected ? "Token completed" : "No token selected"}
                </div>
                <div
                  style={{ fontSize: 11, color: "var(--muted)", marginBottom: 20 }}
                >
                  {sectionTickets.filter((t) => t.status === "waiting" || t.status === "assigned").length} in queue
                </div>
              </div>
              <button
                onClick={callNextToken}
                style={{
                  width: "100%",
                  padding: "14px 16px",
                  borderRadius: 8,
                  background: s.color,
                  color: "#000",
                  border: "none",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                📞 Call Next Token
              </button>
            </div>
          ) : (
            <div style={{ animation: "fadeUp .3s ease" }}>
              {/* Ticket header */}
              <div style={{ marginBottom: 20 }}>
                <div
                  style={{
                    fontSize: 9,
                    textTransform: "uppercase",
                    letterSpacing: "2px",
                    color: "var(--muted)",
                    marginBottom: 6,
                  }}
                  className="orb"
                >
                  Token
                </div>
                <div
                  className="orb mono"
                  style={{
                    fontSize: 44,
                    fontWeight: 900,
                    color: s.color,
                    lineHeight: 1,
                    textShadow: `0 0 30px ${s.glow}`,
                    marginBottom: 10,
                  }}
                >
                  {selected.number}
                </div>
                <LCChip lc={selected.lifecycle} large />
              </div>

              {/* Info grid */}
              <div style={{ marginBottom: 20 }}>
                {[
                  ["Customer", selected.name, false],
                  ["Mobile", selected.mobile, true],
                  ["Language", selected.language, false],
                  ["Joined", formatTime(selected.createdAt), false],
                  ["Wait", timeAgo(selected.createdAt), false],
                ].map(([l, v, mono]) => (
                  <div key={l} style={{ marginBottom: 12 }}>
                    <div
                      style={{
                        fontSize: 8,
                        textTransform: "uppercase",
                        letterSpacing: "1px",
                        color: "var(--muted)",
                        marginBottom: 3,
                      }}
                    >
                      {l}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 500,
                        fontFamily: mono
                          ? "JetBrains Mono,monospace"
                          : "inherit",
                        color: "var(--text)",
                      }}
                    >
                      {v || "—"}
                    </div>
                  </div>
                ))}
              </div>

              {/* Lifecycle stepper */}
              {selected.lifecycle !== "sold" &&
                selected.lifecycle !== "dead" && (
                  <div style={{ marginBottom: 20 }}>
                    <div
                      style={{
                        fontSize: 8,
                        textTransform: "uppercase",
                        letterSpacing: "1px",
                        color: "var(--muted)",
                        marginBottom: 10,
                      }}
                      className="orb"
                    >
                      Sales Lifecycle
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      {LIFECYCLE.map((lc, i) => {
                        const currentIdx = LIFECYCLE.findIndex(
                          (l) => l.id === selected.lifecycle,
                        );
                        const isPast = i <= currentIdx;
                        return (
                          <button
                            key={lc.id}
                            onClick={() => setLifecycle(lc.id)}
                            style={{
                              padding: "7px 10px",
                              borderRadius: 6,
                              fontSize: 11,
                              fontWeight: 600,
                              transition: "all .15s",
                              background: isPast
                                ? `${lc.color}20`
                                : "var(--s2)",
                              color: isPast ? lc.color : "var(--muted)",
                              border: `1px solid ${isPast ? lc.color + "50" : "var(--border2)"}`,
                              cursor: "pointer",
                            }}
                          >
                            {lc.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

              {/* Action buttons */}
              {selected.lifecycle !== "sold" &&
                selected.lifecycle !== "dead" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {selected.status === "assigned" && (
                      <button
                        className="btn btn-cyan"
                        style={{ padding: 10, fontSize: 12 }}
                        onClick={startHandling}
                      >
                        ▶ Start Handling
                      </button>
                    )}
                    <button
                      className="btn btn-green"
                      style={{ padding: 10, fontSize: 12 }}
                      onClick={() => setLifecycle("sold")}
                    >
                      ✓ Mark as Sold
                    </button>
                    <button
                      className="btn btn-red"
                      style={{ padding: 10, fontSize: 12 }}
                      onClick={() => setLifecycle("dead")}
                    >
                      ✗ Dead Lead
                    </button>
                  </div>
                )}
            </div>
          )}
        </div>
      </div>
        </>
      )}
    </div>
  );
}
