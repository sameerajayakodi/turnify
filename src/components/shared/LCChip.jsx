import { LIFECYCLE } from "../../constants";
import { lifecycle as getLifecycle } from "../../utils";

export default function LCChip({ lc: lcId, large }) {
  const lc = getLifecycle(lcId) || LIFECYCLE[0];
  return (
    <span
      style={{
        padding: large ? "6px 14px" : "3px 10px",
        borderRadius: 99,
        fontSize: large ? 12 : 10,
        fontWeight: 700,
        letterSpacing: ".5px",
        textTransform: "uppercase",
        background: `${lc.color}20`,
        color: lc.color,
        border: `1px solid ${lc.color}40`,
      }}
    >
      {lc.label}
    </span>
  );
}
