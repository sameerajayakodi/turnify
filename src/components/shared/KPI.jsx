export default function KPI({ label, val, color }) {
  return (
    <div style={{ textAlign: "center" }}>
      <div
        className="orb mono"
        style={{ fontSize: 18, fontWeight: 700, color }}
      >
        {val}
      </div>
      <div
        style={{
          fontSize: 9,
          color: "var(--muted)",
          textTransform: "uppercase",
          letterSpacing: "1px",
        }}
      >
        {label}
      </div>
    </div>
  );
}
