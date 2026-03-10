export default function Chip({ label, color }) {
  return (
    <span
      style={{
        padding: "2px 9px",
        borderRadius: 99,
        fontSize: 10,
        fontWeight: 700,
        letterSpacing: ".5px",
        textTransform: "uppercase",
        background: `${color}20`,
        color,
        border: `1px solid ${color}40`,
      }}
    >
      {label}
    </span>
  );
}
