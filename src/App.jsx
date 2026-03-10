import { useCallback, useEffect, useRef, useState } from "react";
import AgentScreen from "./components/screens/AgentScreen";
import BackOfficeScreen from "./components/screens/BackOfficeScreen";
import HubScreen from "./components/screens/HubScreen";
import KioskScreen from "./components/screens/KioskScreen";
import OverviewScreen from "./components/screens/OverviewScreen";
import SectionBoard from "./components/screens/SectionBoard";
import { AGENTS, INIT_COUNTERS, INIT_TICKETS } from "./constants";

const ROUTE_MAP = {
  hub: "/",
  kiosk: "/customer-kiosk",
  overview: "/overview",
  backoffice: "/backoffice",
};

function pathToScreen() {
  const p = window.location.pathname.replace(/\/+$/, "") || "/";
  for (const [scr, route] of Object.entries(ROUTE_MAP)) {
    if (p === route) return scr;
  }
  const bm = p.match(/^\/board\/(.+)$/);
  if (bm) return `board-${bm[1]}`;
  const am = p.match(/^\/agent\/(.+)$/);
  if (am) return `agent-${am[1]}`;
  return "hub";
}

function screenToPath(s) {
  if (ROUTE_MAP[s]) return ROUTE_MAP[s];
  const bm = s.match(/^board-(.+)$/);
  if (bm) return `/board/${bm[1]}`;
  const am = s.match(/^agent-(.+)$/);
  if (am) return `/agent/${am[1]}`;
  return "/";
}

export default function App() {
  const [screen, _setScreen] = useState(pathToScreen);

  const setScreen = useCallback((s) => {
    _setScreen(s);
    window.history.pushState(null, "", screenToPath(s));
  }, []);

  useEffect(() => {
    const onPop = () => _setScreen(pathToScreen());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  const [tickets, setTickets] = useState(INIT_TICKETS);
  const [counters, setCounters] = useState(INIT_COUNTERS);
  const [agents, setAgents] = useState(AGENTS);
  const [toast, setToast] = useState(null);
  const toastRef = useRef();

  function showToast(msg, color = "#00ff88") {
    setToast({ msg, color });
    clearTimeout(toastRef.current);
    toastRef.current = setTimeout(() => setToast(null), 2800);
  }

  const ctx = {
    tickets,
    setTickets,
    counters,
    setCounters,
    agents,
    setAgents,
    showToast,
    setScreen,
  };
  const bm = screen.match(/^board-(.+)$/);
  const am = screen.match(/^agent-(.+)$/);

  return (
    <>
      {screen === "hub" && <HubScreen {...ctx} />}
      {screen === "kiosk" && <KioskScreen {...ctx} />}
      {screen === "overview" && <OverviewScreen {...ctx} />}
      {screen === "backoffice" && <BackOfficeScreen {...ctx} />}
      {bm && <SectionBoard sectionId={bm[1]} {...ctx} />}
      {am && <AgentScreen sectionId={am[1]} {...ctx} />}
      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: 24,
            right: 24,
            padding: "14px 22px",
            borderRadius: 10,
            background: toast.color,
            color: "#000",
            fontWeight: 700,
            fontSize: 13,
            letterSpacing: ".3px",
            zIndex: 99999,
            animation: "slideUp .3s ease, fadeOut .3s ease 2.4s forwards",
            boxShadow: "0 4px 24px rgba(0,0,0,.5)",
          }}
        >
          ✓ {toast.msg}
        </div>
      )}
    </>
  );
}
