import { AGENT_STATUSES, LIFECYCLE, SECTIONS } from "../constants";

const FALLBACK_SECTIONS = {
  service: {
    id: "service",
    label: "Service Center",
    short: "Service",
    icon: "🔧",
    prefix: "SV",
    color: "#7b2fff",
    glow: "rgba(123,47,255,0.3)",
    dim: "rgba(123,47,255,0.08)",
  },
  finance: {
    id: "finance",
    label: "Finance & Insurance",
    short: "Finance",
    icon: "💰",
    prefix: "F",
    color: "#00ff88",
    glow: "rgba(0,255,136,0.3)",
    dim: "rgba(0,255,136,0.08)",
  },
  parts: {
    id: "parts",
    label: "Spare Parts",
    short: "Parts",
    icon: "⚙️",
    prefix: "P",
    color: "#ff6b35",
    glow: "rgba(255,107,53,0.3)",
    dim: "rgba(255,107,53,0.08)",
  },
};

function humanizeSection(id) {
  if (!id) return "Unknown Section";
  return id
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function timeAgo(d) {
  const m = Math.floor((Date.now() - d) / 60000);
  if (m < 1) return "Just now";
  if (m === 1) return "1 min ago";
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h === 1) return "1 hr ago";
  return `${h} hrs ago`;
}

export function formatTime(d) {
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function sec(id) {
  return (
    SECTIONS.find((s) => s.id === id) ||
    FALLBACK_SECTIONS[id] || {
      id: id || "unknown",
      label: humanizeSection(id),
      short: humanizeSection(id),
      icon: "•",
      prefix: "GEN",
      color: "#8a8aa3",
      glow: "rgba(138,138,163,0.25)",
      dim: "rgba(138,138,163,0.08)",
    }
  );
}

export function lifecycle(id) {
  return LIFECYCLE.find((l) => l.id === id);
}

export function agentStatus(id) {
  return AGENT_STATUSES.find((a) => a.id === id);
}
