import { LIFECYCLE, VEHICLE_MODELS } from "../../constants";
import { formatTime, sec } from "../../utils";
import LCChip from "../shared/LCChip";
import Tag from "../shared/Tag";

export default function BackOfficeDetail({
  selected,
  followup,
  setFollowup,
  reminder,
  setReminder,
  changeLifecycle,
  closeTicket,
  addFollowup,
}) {
  const s = sec(selected.section);
  return (
    <div style={{ maxWidth: 680, animation: "fadeUp .3s ease" }}>
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: 22,
        }}
      >
        <div>
          <div
            style={{
              fontSize: 10,
              textTransform: "uppercase",
              letterSpacing: "2px",
              color: "var(--muted)",
              marginBottom: 6,
            }}
            className="orb"
          >
            Lead
          </div>
          <div
            className="orb mono"
            style={{
              fontSize: 52,
              fontWeight: 900,
              color: s.color,
              lineHeight: 1,
              textShadow: `0 0 30px ${s.glow}`,
            }}
          >
            {selected.number}
          </div>
        </div>
        <LCChip lc={selected.lifecycle} large />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3,1fr)",
          gap: 10,
          marginBottom: 22,
        }}
      >
        {[
          ["Customer", selected.name],
          ["Mobile", selected.mobile],
          ["Section", s.label],
          ["Language", selected.language],
          ["Model", VEHICLE_MODELS.find((m) => m.id === selected.model)?.label],
          ["Created", formatTime(selected.createdAt)],
        ].map(([l, v]) => (
          <div key={l} className="card-sm">
            <div
              style={{
                fontSize: 9,
                textTransform: "uppercase",
                letterSpacing: "1.5px",
                color: "var(--muted)",
                marginBottom: 4,
              }}
            >
              {l}
            </div>
            <div style={{ fontSize: 13, fontWeight: 500 }}>{v || "—"}</div>
          </div>
        ))}
      </div>

      <div style={{ marginBottom: 22 }}>
        <div
          style={{
            fontSize: 10,
            textTransform: "uppercase",
            letterSpacing: "1.5px",
            color: "var(--muted)",
            marginBottom: 10,
          }}
          className="orb"
        >
          Update Status
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {LIFECYCLE.map((lc) => (
            <button
              key={lc.id}
              onClick={() => changeLifecycle(lc.id)}
              style={{
                padding: "7px 14px",
                borderRadius: 8,
                fontSize: 11,
                fontWeight: 600,
                transition: "all .15s",
                background:
                  selected.lifecycle === lc.id ? `${lc.color}25` : "var(--s2)",
                color: selected.lifecycle === lc.id ? lc.color : "var(--muted)",
                border: `1px solid ${selected.lifecycle === lc.id ? lc.color + "60" : "var(--border2)"}`,
              }}
            >
              {lc.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 24 }}>
        <button
          className="btn btn-green"
          style={{ flex: 1, padding: 13, fontSize: 13 }}
          onClick={() => closeTicket("sold")}
        >
          ✓ Close as Sold
        </button>
        <button
          className="btn btn-red"
          style={{ flex: 1, padding: 13, fontSize: 13 }}
          onClick={() => closeTicket("dead")}
        >
          ✗ Mark as Dead
        </button>
      </div>

      {selected.notes.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <div
            style={{
              fontSize: 10,
              textTransform: "uppercase",
              letterSpacing: "1.5px",
              color: "var(--muted)",
              marginBottom: 12,
            }}
            className="orb"
          >
            History
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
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
                    marginBottom: 6,
                  }}
                >
                  <span style={{ fontSize: 11, color: "var(--purple)" }}>
                    {n.by}
                  </span>
                  <span style={{ fontSize: 11, color: "var(--muted)" }}>
                    {n.ts.toLocaleString()}
                  </span>
                </div>
                <div
                  style={{
                    fontSize: 13,
                    lineHeight: 1.6,
                    color: "var(--text)",
                    marginBottom: 8,
                  }}
                >
                  {n.text}
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {n.budget && <Tag label={`LKR ${n.budget}`} />}
                  {n.model && <Tag label={n.model} />}
                  {n.closeDate && (
                    <Tag label={`Close: ${n.closeDate}`} color="var(--gold)" />
                  )}
                  {n.probability && (
                    <Tag label={`${n.probability}%`} color="var(--green)" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card-sm" style={{ background: "var(--s1)" }}>
        <div
          style={{
            fontSize: 10,
            textTransform: "uppercase",
            letterSpacing: "1px",
            color: "var(--muted)",
            marginBottom: 12,
          }}
        >
          Add Follow-up Note
        </div>
        <div className="field" style={{ marginBottom: 12 }}>
          <label>Note *</label>
          <textarea
            className="inp"
            value={followup}
            onChange={(e) => setFollowup(e.target.value)}
            placeholder="Follow-up details, next action, customer response..."
          />
        </div>
        <div className="field" style={{ marginBottom: 16 }}>
          <label>Reminder / Target Date</label>
          <input
            className="inp"
            type="date"
            value={reminder}
            onChange={(e) => setReminder(e.target.value)}
          />
        </div>
        <button
          className="btn btn-purple"
          style={{ width: "100%", padding: 12, fontSize: 13 }}
          disabled={!followup.trim()}
          onClick={addFollowup}
        >
          + Save Follow-up
        </button>
      </div>
    </div>
  );
}
