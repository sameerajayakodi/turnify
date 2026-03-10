export default function StepBar({ steps, current }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: 8,
        padding: "20px 0 0",
      }}
    >
      {steps.map((l, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 11,
              fontWeight: 700,
              fontFamily: "Orbitron,monospace",
              background: i <= current ? "var(--cyan)" : "var(--s2)",
              color: i <= current ? "#000" : "var(--muted)",
              border: i <= current ? "none" : "1px solid var(--border2)",
              transition: "all .3s",
              boxShadow:
                i === current ? "0 0 12px rgba(0,212,255,0.5)" : "none",
            }}
          >
            {i + 1}
          </div>
          <span
            style={{
              fontSize: 12,
              color: i === current ? "var(--text)" : "var(--muted)",
              transition: "color .3s",
            }}
          >
            {l}
          </span>
          {i < steps.length - 1 && (
            <div
              style={{ width: 24, height: 1, background: "var(--border2)" }}
            />
          )}
        </div>
      ))}
    </div>
  );
}
