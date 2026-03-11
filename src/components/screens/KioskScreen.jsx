import { useState } from "react";
import { LANGUAGES, SECTIONS, VEHICLE_MODELS } from "../../constants";
import { sec } from "../../utils";
import Logo from "../shared/Logo";
import StepBar from "../shared/StepBar";

export default function KioskScreen({
  tickets,
  setTickets,
  counters,
  setCounters,
  agents,
  showToast,
  setScreen,
}) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    mobile: "",
    name: "",
    language: "English",
    section: "",
    model: "",
  });
  const [issued, setIssued] = useState(null);

  function set(k, v) {
    setForm((p) => ({ ...p, [k]: v }));
  }

  function issue() {
    const s = sec(form.section);
    const n = (counters[form.section] || 0) + 1;
    const number = `${s.prefix}-${String(n).padStart(3, "0")}`;
    const available = agents.find(
      (a) => a.section === form.section && a.status === "available",
    );
    const ticket = {
      id: Date.now(),
      number,
      name: form.name,
      mobile: form.mobile,
      section: form.section,
      model: form.model,
      language: form.language,
      status: available ? "assigned" : "waiting",
      lifecycle: available ? "assigned" : "open",
      agentId: available?.id || null,
      createdAt: new Date(),
      notes: [],
      closedAt: null,
    };
    setTickets((p) => [...p, ticket]);
    setCounters((p) => ({ ...p, [form.section]: n }));
    setIssued({ ...ticket, agentName: available?.name || null });
    setStep(3);
    showToast(`Token ${number} issued!`, s.color);
  }

  function reset() {
    setStep(0);
    setForm({
      mobile: "",
      name: "",
      language: "English",
      section: "",
      model: "",
    });
    setIssued(null);
  }

  const selectedSec = form.section ? sec(form.section) : null;
  const filteredModels =
    form.section === "service"
      ? VEHICLE_MODELS.filter((m) => m.category === "Service")
      : form.section === "testdrive"
        ? VEHICLE_MODELS.filter((m) => m.category === "Test Drive")
        : VEHICLE_MODELS.filter(
            (m) => m.category !== "Service" && m.category !== "Test Drive",
          );

  const waiting = form.section
    ? tickets.filter(
        (t) => t.section === form.section && t.status === "waiting",
      ).length
    : 0;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--bg)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* header with grid pattern */}
      <div
        style={{
          position: "relative",
          padding: "22px 32px",
          borderBottom: "1px solid var(--border)",
          background: "var(--s1)",
          display: "flex",
          alignItems: "center",
          gap: 16,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(var(--border) 1px,transparent 1px),linear-gradient(90deg,var(--border) 1px,transparent 1px)",
            backgroundSize: "40px 40px",
            opacity: 0.3,
            pointerEvents: "none",
          }}
        />
        <button
          className="btn btn-ghost"
          onClick={() => setScreen("hub")}
          style={{ fontSize: 12, position: "relative", zIndex: 1 }}
        >
          ← Hub
        </button>
        <Logo style={{ position: "relative", zIndex: 1 }} />
        <div style={{ marginLeft: "auto", position: "relative", zIndex: 1 }}>
          <div
            className="orb"
            style={{
              fontSize: 11,
              letterSpacing: "2px",
              color: "var(--muted)",
            }}
          >
            CUSTOMER SELF-SERVICE KIOSK
          </div>
        </div>
      </div>

      {/* Step bar */}
      {step < 3 && (
        <StepBar
          // steps={["Details", "Section & Vehicle", "Confirm"]}
          steps={["Details", "Confirm"]}
          current={step}
        />
      )}

      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "32px 20px",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 560,
            animation: "fadeUp .35s ease",
          }}
        >
          {/* STEP 0 — Details */}
          {step === 0 && (
            <div className="card" style={{ borderColor: "var(--border2)" }}>
              <div
                className="orb"
                style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}
              >
                Welcome
              </div>
              <div
                style={{
                  color: "var(--muted)",
                  fontSize: 14,
                  marginBottom: 28,
                }}
              >
                Please enter your details to get started
              </div>

              <div className="field">
                <label>Mobile Number *</label>
                <input
                  className="inp"
                  type="tel"
                  placeholder="07X XXX XXXX"
                  value={form.mobile}
                  onChange={(e) => set("mobile", e.target.value)}
                  maxLength={12}
                  autoFocus
                />
              </div>
              <div className="field">
                <label>Full Name *</label>
                <input
                  className="inp"
                  type="text"
                  placeholder="Your full name"
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                />
              </div>
              <div className="field" style={{ marginBottom: 28 }}>
                <label>Preferred Language</label>
                <div style={{ display: "flex", gap: 10 }}>
                  {LANGUAGES.map((l) => (
                    <button
                      key={l}
                      onClick={() => set("language", l)}
                      style={{
                        flex: 1,
                        padding: "10px 0",
                        borderRadius: 8,
                        fontSize: 13,
                        fontWeight: 500,
                        transition: "all .18s",
                        background:
                          form.language === l
                            ? "rgba(0,212,255,.12)"
                            : "var(--s2)",
                        color:
                          form.language === l ? "var(--cyan)" : "var(--muted)",
                        border: `1px solid ${form.language === l ? "rgba(0,212,255,.5)" : "var(--border2)"}`,
                      }}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              <button
                className="btn btn-cyan"
                style={{ width: "100%", padding: 15, fontSize: 14 }}
                disabled={!form.mobile.trim() || !form.name.trim()}
                onClick={() =>{ 
                  set("section", 'service');
                  set("model", "");
                  setStep(2)}}
              >
                Continue →
              </button>
            </div>
          )}

          {/* STEP 1 — Section & Vehicle */}
          {/* {step === 1 && ( */}
            {/* <div className="card" style={{ borderColor: "var(--border2)" }}>
              <div
                className="orb"
                style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}
              >
                Select Service
              </div>
              <div
                style={{
                  color: "var(--muted)",
                  fontSize: 14,
                  marginBottom: 22,
                }}
              >
                Choose a department and your purpose of visit
              </div>

              <div className="field">
                <label>Department</label>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 10,
                    marginBottom: 4,
                  }}
                >
                  {SECTIONS.map((s) => {
                    const w = tickets.filter(
                      (t) => t.section === s.id && t.status === "waiting",
                    ).length;
                    const active = form.section === s.id;
                    return (
                      <button
                        key={s.id}
                        onClick={() => {
                          set("section", s.id);
                          set("model", "");
                        }}
                        style={{
                          padding: "14px 16px",
                          borderRadius: 10,
                          border: `1px solid ${active ? s.color : "var(--border2)"}`,
                          background: active ? s.dim : "var(--s2)",
                          color: "var(--text)",
                          textAlign: "left",
                          transition: "all .18s",
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                        }}
                      >
                        <span style={{ fontSize: 20 }}>{s.icon}</span>
                        <div>
                          <div
                            style={{
                              fontSize: 13,
                              fontWeight: 600,
                              color: active ? s.color : "var(--text)",
                            }}
                          >
                            {s.short}
                          </div>
                          <div
                            style={{
                              fontSize: 10,
                              color: "var(--muted)",
                              marginTop: 1,
                            }}
                          >
                            {w} waiting
                          </div>
                        </div>
                        {active && (
                          <span
                            style={{
                              marginLeft: "auto",
                              color: s.color,
                              fontSize: 12,
                            }}
                          >
                            ✓
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* {form.section && (
                <div className="field" style={{ marginBottom: 24 }}>
                  <label>Product / Service</label>
                  <div
                    style={{ display: "flex", flexDirection: "column", gap: 8 }}
                  >
                    {filteredModels.map((m) => {
                      const active = form.model === m.id;
                      return (
                        <button
                          key={m.id}
                          onClick={() => set("model", m.id)}
                          style={{
                            padding: "12px 16px",
                            borderRadius: 8,
                            border: `1px solid ${active ? selectedSec.color : "var(--border2)"}`,
                            background: active ? selectedSec.dim : "var(--s2)",
                            color: active ? selectedSec.color : "var(--text)",
                            textAlign: "left",
                            fontSize: 14,
                            fontWeight: active ? 600 : 400,
                            transition: "all .18s",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          {m.label}
                          <span
                            style={{
                              fontSize: 10,
                              color: "var(--muted)",
                              background: "var(--s3)",
                              padding: "2px 8px",
                              borderRadius: 99,
                            }}
                          >
                            {m.category}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )} */}

              <div style={{ display: "flex", gap: 12 }}>
                <button
                  className="btn btn-ghost"
                  onClick={() => setStep(0)}
                  style={{ flex: 1, padding: 13 }}
                >
                  ← Back
                </button>
                <button
                  className="btn btn-cyan"
                  style={{ flex: 2, padding: 13, fontSize: 14 }}
                  disabled={!form.section}
                  onClick={() => setStep(2)}
                >
                  Review →
                </button>
              </div>
            {/* </div> */}
          {/* )} */}

          {/* STEP 2 — Confirm */}
          {step === 2 && selectedSec && (
            <div
              className="card"
              style={{ border: `1px solid ${selectedSec.color}60` }}
            >
              <div
                className="orb"
                style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}
              >
                Confirm Details
              </div>
              <div
                style={{
                  color: "var(--muted)",
                  fontSize: 14,
                  marginBottom: 24,
                }}
              >
                Please review before joining the queue
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                  marginBottom: 24,
                }}
              >
                {[
                  ["Name", form.name, false],
                  ["Mobile", form.mobile, true],
                  ["Language", form.language, false],
                  ["Date & Time", new Date().toLocaleString(), true],
                  ["Est. Waiting", `~${waiting} ahead`, false],
                ].map(([l, v, mono]) => (
                  <div key={l} className="card-sm">
                    <div
                      style={{
                        fontSize: 10,
                        textTransform: "uppercase",
                        letterSpacing: "1.5px",
                        color: "var(--muted)",
                        marginBottom: 4,
                      }}
                    >
                      {l}
                    </div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 500,
                        fontFamily: mono
                          ? "JetBrains Mono,monospace"
                          : "inherit",
                        color: "var(--text)",
                      }}
                    >
                      {v}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", gap: 12 }}>
                <button
                  className="btn btn-ghost"
                  onClick={() => setStep(0)}
                  style={{ flex: 1, padding: 13 }}
                >
                  ← Back
                </button>
                <button
                  className="btn btn-cyan"
                  style={{ flex: 2, padding: 13, fontSize: 14 }}
                  onClick={issue}
                >
                  Get My Token
                </button>
              </div>
            </div>
          )}

          {/* STEP 3 — Issued */}
          {step === 3 &&
            issued &&
            (() => {
              const s = sec(issued.section);
              const ahead = tickets.filter(
                (t) =>
                  t.section === issued.section &&
                  t.status === "waiting" &&
                  t.createdAt < issued.createdAt,
              ).length;
              return (
                <div
                  style={{
                    background: "var(--s1)",
                    border: `1px solid ${s.color}`,
                    borderRadius: 16,
                    padding: "36px 32px",
                    textAlign: "center",
                    animation: "fadeUp .4s ease",
                    boxShadow: `0 0 60px ${s.glow}`,
                  }}
                >
                  <div
                    style={{
                      fontSize: 11,
                      textTransform: "uppercase",
                      letterSpacing: "3px",
                      color: "var(--muted)",
                      marginBottom: 16,
                    }}
                    className="orb"
                  >
                    Your Token Number
                  </div>
                  <div
                    className="orb mono"
                    style={{
                      fontSize: "min(18vw,120px)",
                      fontWeight: 900,
                      color: s.color,
                      lineHeight: 1,
                      textShadow: `0 0 80px ${s.glow}`,
                      letterSpacing: "-2px",
                    }}
                  >
                    {issued.number}
                  </div>
                  {/* <div
                    className="orb"
                    style={{
                      fontSize: 14,
                      color: s.color,
                      marginTop: 8,
                      letterSpacing: "1px",
                    }}
                  >
                    {s.label}
                  </div> */}
                  <div
                    style={{
                      height: 1,
                      background: "var(--border)",
                      margin: "24px 0",
                    }}
                  />
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      gap: 40,
                      marginBottom: 20,
                    }}
                  >
                    {[
                      ["Name", issued.name],
                      ["Mobile", issued.mobile],
                      ["Language", issued.language],
                    ].map(([l, v]) => (
                      <div
                        key={l}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 4,
                          alignItems: "center",
                        }}
                      >
                        <div style={{ fontSize: 15, fontWeight: 500 }}>{v}</div>
                        <div
                          style={{
                            fontSize: 10,
                            color: "var(--muted)",
                            textTransform: "uppercase",
                            letterSpacing: "1.5px",
                          }}
                        >
                          {l}
                        </div>
                      </div>
                    ))}
                  </div>
                  {/* <div
                    style={{
                      padding: "12px 24px",
                      borderRadius: 99,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      background: s.dim,
                      border: `1px solid ${s.color}50`,
                      color: s.color,
                      fontSize: 14,
                      fontWeight: 600,
                      marginBottom: 20,
                    }}
                  >
                    {issued.agentName ? (
                      <>⚡ Auto-assigned to {issued.agentName}</>
                    ) : ahead === 0 ? (
                      "⚡ You're next!"
                    ) : (
                      `👥 ${ahead} customer${ahead > 1 ? "s" : ""} ahead`
                    )}
                  </div> */}
                  <div
                    style={{
                      fontSize: 12,
                      color: "var(--muted)",
                      marginBottom: 28,
                    }}
                  >
                    {issued.lifecycle === "assigned"
                      ? "An agent has been notified and will attend to you shortly."
                      : "Please wait — you'll be called when an agent is available."}
                  </div>
                  <button
                    className="btn btn-ghost"
                    style={{ width: "100%", padding: 13 }}
                    onClick={() => {
                      reset();
                      // setScreen("hub");
                    }}
                  >
                    ✕ Close
                  </button>
                </div>
              );
            })()}
        </div>
      </div>
    </div>
  );
}
