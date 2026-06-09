// ─────────────────────────────────────────────────────────────
//  KAVACH++ — AI Co-Pilot HUD for Loco Pilots
//  FAR AWAY 2026 · Railways Theme
//  Team AgniBytes · JECRC Foundation, Jaipur
// ─────────────────────────────────────────────────────────────

import { useState, useEffect, useRef, useCallback } from "react";

// ── Constants ────────────────────────────────────────────────
const TRAIN_ID   = "14502";
const ROUTE      = "MUMBAI–AHMEDABAD";
const MAX_SPEED  = 110;

// ── Helpers ──────────────────────────────────────────────────
function pad(n) { return String(n).padStart(2, "0"); }

function nowStr() {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

// ─────────────────────────────────────────────────────────────
//  SUB-COMPONENTS
// ─────────────────────────────────────────────────────────────

/** Animated SVG speed gauge */
function SpeedGauge({ speed }) {
  const pct     = speed / MAX_SPEED;
  const dashLen = pct * 240;
  const color   = speed > 100 ? "#FF4C4C" : speed > 88 ? "#FFAA00" : "#0BBDA8";

  return (
    <div className="speed-panel">
      <div className="panel-label">Speed</div>
      <svg width="110" height="110" viewBox="0 0 110 110">
        {/* Track */}
        <circle cx="55" cy="55" r="46" fill="none" stroke="#131e2e" strokeWidth="8" />
        <circle cx="55" cy="55" r="46" fill="none" stroke="#1a2840" strokeWidth="8"
          strokeDasharray="240 50" strokeLinecap="round"
          transform="rotate(-200 55 55)" />
        {/* Fill arc */}
        <circle cx="55" cy="55" r="46" fill="none"
          stroke={color} strokeWidth="8"
          strokeDasharray={`${dashLen} ${290 - dashLen}`}
          strokeLinecap="round"
          transform="rotate(-200 55 55)"
          style={{ transition: "stroke-dasharray 0.5s ease, stroke 0.4s ease" }}
        />
        <text x="55" y="52" textAnchor="middle"
          fontFamily="'Rajdhani', sans-serif" fontSize="22" fontWeight="700" fill="#E8EDF5">
          {Math.round(speed)}
        </text>
        <text x="55" y="66" textAnchor="middle"
          fontFamily="'DM Sans', sans-serif" fontSize="9" fill="#3d5a7a" letterSpacing="2">
          KM/H
        </text>
      </svg>
      <div className="mini-bar">
        <div className="mini-bar-fill" style={{ width: `${pct * 100}%`, background: color }} />
      </div>
      <div className="speed-max-label">MAX {MAX_SPEED} KM/H</div>
    </div>
  );
}

/** Traffic-light style signal display */
function SignalDisplay({ state }) {
  // state: "clear" | "caution" | "stop"
  const configs = {
    clear:   { red: false, yellow: false, green: true,  label: "CLEAR",   color: "#2CD69B", dist: "2.4 KM AHEAD" },
    caution: { red: false, yellow: true,  green: false, label: "CAUTION", color: "#FFAA00", dist: "1.1 KM AHEAD" },
    stop:    { red: true,  yellow: false, green: false, label: "STOP",    color: "#FF4C4C", dist: "0.6 KM AHEAD" },
  };
  const cfg = configs[state] || configs.clear;

  return (
    <div className="signal-area">
      <div>
        <div className="signal-lights">
          <div className={`signal-light sig-red   ${cfg.red    ? "active" : ""}`} />
          <div className={`signal-light sig-yellow ${cfg.yellow ? "active" : ""}`} />
          <div className={`signal-light sig-green  ${cfg.green  ? "active" : ""}`} />
        </div>
        <div className="panel-label" style={{ textAlign: "center", marginTop: 6 }}>
          Next signal
        </div>
      </div>
      <div>
        <div className="signal-label" style={{ color: cfg.color }}>{cfg.label}</div>
        <div className="signal-sub">
          {state === "clear"   && "Signal at 2.4 km"}
          {state === "caution" && "Reduce to 60 km/h"}
          {state === "stop"    && "Halt immediately"}
        </div>
      </div>
      <div className="dist-badge">{cfg.dist}</div>
    </div>
  );
}

/** Pilot fatigue bar visualiser */
function FatigueBar({ level }) {
  // level 0–100
  const color = level > 60 ? "#FF4C4C" : level > 35 ? "#FFAA00" : "#0BBDA8";
  const isAlert = level > 60;

  const barHeights = isAlert
    ? [8, 4, 6, 3, 5, 4, 6, 3]
    : [22, 18, 22, 14, 20, 16, 22, 10];
  const barColors = Array(8).fill(color);

  const face = level > 60 ? "😴" : level > 35 ? "😐" : "😀";

  return (
    <div className="fatigue-row">
      <div className={`face-icon ${isAlert ? "face-alert" : ""}`}>
        {face}
      </div>
      <div style={{ flex: 1 }}>
        <div className="fatigue-label">PILOT FATIGUE — VIGI MODULE</div>
        <div className="eye-bars">
          {barHeights.map((h, i) => (
            <div
              key={i}
              className="eye-bar"
              style={{
                height: h,
                background: barColors[i],
                transition: "height 0.5s ease, background 0.5s ease",
              }}
            />
          ))}
        </div>
      </div>
      <div style={{ textAlign: "right" }}>
        <div style={{
          fontFamily: "'Rajdhani', sans-serif",
          fontSize: 24, fontWeight: 700, color,
          transition: "color 0.4s",
        }}>
          {Math.round(level)}%
        </div>
        <div style={{ fontSize: 10, color: "#3d5a7a" }}>FATIGUE INDEX</div>
      </div>
    </div>
  );
}

/** Single module card */
function ModuleCard({ name, tag, value, sub, barPct, badgeText, badgeType, color }) {
  const badgeClass = `module-badge badge-${badgeType}`;
  return (
    <div className="module-card">
      <div className="module-top">
        <div className="module-name">{name} · {tag}</div>
        <div className={badgeClass}>{badgeText}</div>
      </div>
      <div className="module-value" style={{ color: color || "#E8EDF5" }}>{value}</div>
      <div className="module-sub">{sub}</div>
      <div className="mini-bar">
        <div className="mini-bar-fill" style={{ width: `${barPct}%`, background: color }} />
      </div>
    </div>
  );
}

/** NCC cascade log */
function CascadeLog({ entries }) {
  const endRef = useRef(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [entries]);

  return (
    <div className="cascade-panel">
      <div className="panel-label">NCC Cascade Log</div>
      <div className="cascade-scroll">
        {entries.map((e, i) => (
          <div key={i} className={`cascade-item ci-${e.type}`}>
            <div>{e.msg}</div>
            <div className="ci-time">{e.time}</div>
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
//  MAIN HUD COMPONENT
// ─────────────────────────────────────────────────────────────

export default function KavachHUD() {
  // ── State ─────────────────────────────────────────────────
  const [clock, setClock]           = useState(nowStr());
  const [speed, setSpeed]           = useState(82);
  const [fatigueLevel, setFatigue]  = useState(12);
  const [signalState, setSignal]    = useState("clear"); // clear | caution | stop
  const [fogVis, setFogVis]         = useState(4.2);     // km
  const [simFog, setSimFog]         = useState(false);
  const [simFatigue, setSimFatigue] = useState(false);
  const [simSignal, setSimSignal]   = useState(false);
  const [log, setLog]               = useState([
    { type: "ok",   msg: "Track nominal · Section 4A",      time: nowStr() },
    { type: "ok",   msg: "Signal ack · Khandala Pass",       time: nowStr() },
    { type: "ok",   msg: "Weather: Clear · 28°C",           time: nowStr() },
  ]);

  const speedRef = useRef(82);

  // ── Clock tick ────────────────────────────────────────────
  useEffect(() => {
    const id = setInterval(() => setClock(nowStr()), 1000);
    return () => clearInterval(id);
  }, []);

  // ── Speed oscillation ─────────────────────────────────────
  useEffect(() => {
    const id = setInterval(() => {
      speedRef.current += (Math.random() - 0.48) * 2;
      speedRef.current = Math.max(74, Math.min(94, speedRef.current));
      setSpeed(speedRef.current);
    }, 1200);
    return () => clearInterval(id);
  }, []);

  // ── Log helper ────────────────────────────────────────────
  const addLog = useCallback((msg, type) => {
    setLog(prev => [...prev.slice(-6), { type, msg, time: nowStr() }]);
  }, []);

  // ── Simulation handlers ───────────────────────────────────
  const toggleFog = useCallback(() => {
    setSimFog(prev => {
      const next = !prev;
      if (next) {
        setFogVis(0.4);
        addLog("⚠ Fog alert · Vis < 500m ahead", "warn");
      } else {
        setFogVis(4.2);
        addLog("✓ Fog cleared · Visibility restored", "ok");
      }
      return next;
    });
  }, [addLog]);

  const toggleFatigue = useCallback(() => {
    setSimFatigue(prev => {
      const next = !prev;
      if (next) {
        setFatigue(74);
        addLog("🚨 Pilot fatigue detected · Buzzer active", "alert");
      } else {
        setFatigue(12);
        addLog("✓ Pilot alert · Fatigue cleared", "ok");
      }
      return next;
    });
  }, [addLog]);

  const toggleSignal = useCallback(() => {
    setSimSignal(prev => {
      const next = !prev;
      if (next) {
        setSignal("caution");
        addLog("⚠ Signal caution · Section 5B · Slow", "warn");
      } else {
        setSignal("clear");
        addLog("✓ Signal clear · Section 5B", "ok");
      }
      return next;
    });
  }, [addLog]);

  const triggerAll = useCallback(() => {
    if (!simFog)     toggleFog();
    if (!simFatigue) toggleFatigue();
    setSignal("stop");
    setSimSignal(true);
    addLog("🚨 EMERGENCY: All modules critical", "alert");
  }, [simFog, simFatigue, toggleFog, toggleFatigue, addLog]);

  const reset = useCallback(() => {
    setSimFog(false);     setFogVis(4.2);
    setSimFatigue(false); setFatigue(12);
    setSimSignal(false);  setSignal("clear");
    addLog("✓ All alerts acknowledged · System nominal", "ok");
  }, [addLog]);

  const acknowledge = useCallback(() => {
    reset();
  }, [reset]);

  // ── Derived module data ───────────────────────────────────
  const alertCount = [simFog, simFatigue, simSignal].filter(Boolean).length;
  const overallStatus =
    alertCount === 0 ? "NOMINAL" :
    alertCount === 1 ? "CAUTION" : "ALERT";
  const overallClass =
    alertCount === 0 ? "status-ok" :
    alertCount === 1 ? "status-warn" : "status-alert";

  const vigiColor    = simFatigue ? "#FF4C4C" : "#2CD69B";
  const fogColor     = simFog     ? "#FFAA00" : "#2CD69B";
  const sigColor     = simSignal  ? (signalState === "stop" ? "#FF4C4C" : "#FFAA00") : "#2CD69B";
  const cascadeColor = alertCount > 1 ? "#FF4C4C" : alertCount === 1 ? "#FFAA00" : "#0BBDA8";

  // ── Render ────────────────────────────────────────────────
  return (
    <>
      {/* Google Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&family=DM+Sans:wght@300;400;500&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        body { background: #060a10; display: flex; align-items: center; justify-content: center; min-height: 100vh; }

        .hud-root {
          font-family: 'DM Sans', sans-serif;
          background: #0a0e16;
          color: #e8edf5;
          width: 900px;
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid #1e2a3a;
          box-shadow: 0 24px 80px rgba(0,0,0,0.7);
        }

        /* ── Top bar ── */
        .top-bar {
          background: #0d1220;
          border-bottom: 1px solid #1e2a3a;
          display: flex; align-items: center; justify-content: space-between;
          padding: 10px 18px;
        }
        .brand {
          font-family: 'Rajdhani', sans-serif;
          font-size: 18px; font-weight: 700;
          letter-spacing: 3px; color: #0BBDA8;
        }
        .brand span { color: #e8edf5; opacity: 0.5; }
        .status-pill {
          font-size: 10px; font-weight: 600;
          letter-spacing: 1.5px; padding: 4px 12px;
          border-radius: 20px; border: 1px solid;
          transition: all 0.3s;
        }
        .status-ok   { background: rgba(11,189,168,.08); color:#0BBDA8; border-color:rgba(11,189,168,.3); }
        .status-warn { background: rgba(255,170,0,.1); color:#FFAA00; border-color:rgba(255,170,0,.35);
                       animation: blink-warn 1.2s ease-in-out infinite; }
        .status-alert{ background: rgba(255,76,76,.12); color:#FF4C4C; border-color:rgba(255,76,76,.4);
                       animation: blink-warn 0.7s ease-in-out infinite; }
        .time-display { font-family:'Rajdhani',sans-serif; font-size:12px; color:#5a7a9e; letter-spacing:1px; }

        @keyframes blink-warn { 0%,100%{opacity:1} 50%{opacity:.35} }

        /* ── Main grid ── */
        .main-grid {
          display: grid;
          grid-template-columns: 190px 1fr 210px;
          gap: 1px;
          background: #111927;
        }
        .panel { background: #0d1220; padding: 14px 16px; }
        .panel-label {
          font-size: 9px; letter-spacing: 2px; font-weight: 600;
          color: #3d5a7a; text-transform: uppercase; margin-bottom: 10px;
        }

        /* ── Speed ── */
        .speed-panel {
          display: flex; flex-direction: column; align-items: center;
          justify-content: center; gap: 6px; padding: 20px 16px 14px;
        }
        .speed-max-label { font-size: 10px; color: #3d5a7a; letter-spacing: 1.5px; margin-top: 2px; }

        /* ── Signal ── */
        .signal-area {
          background: #0d1220;
          display: flex; align-items: center; justify-content: center;
          gap: 28px; padding: 18px 20px;
        }
        .signal-lights { display: flex; gap: 8px; justify-content: center; }
        .signal-light {
          width: 20px; height: 20px; border-radius: 50%;
          border: 1px solid rgba(255,255,255,.12);
          transition: all 0.4s ease;
        }
        .sig-red    { background: #2a1010; }
        .sig-red.active    { background: #ff3030; box-shadow: 0 0 14px #ff303088;
                             animation: pulse-ring 1s ease-in-out infinite; }
        .sig-yellow { background: #2a1f00; }
        .sig-yellow.active { background: #ffc200; box-shadow: 0 0 14px #ffc20088;
                             animation: pulse-ring 1.4s ease-in-out infinite; }
        .sig-green  { background: #0a2010; }
        .sig-green.active  { background: #2ecc71; box-shadow: 0 0 14px #2ecc7188; }
        @keyframes pulse-ring { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(1.1);opacity:.7} }

        .signal-label { font-family:'Rajdhani',sans-serif; font-size:26px; font-weight:700; letter-spacing:2px; }
        .signal-sub   { font-size:10px; color:#5a7a9e; margin-top:3px; text-align:center; }
        .dist-badge   {
          font-size:10px; color:#5a7a9e; letter-spacing:1px;
          background:#131e2e; border:1px solid #1e2a3a;
          border-radius:6px; padding:4px 10px;
        }

        /* ── Fatigue ── */
        .fatigue-row {
          background: #0d1220;
          display: flex; align-items: center; gap: 14px; padding: 10px 18px;
          border-top: 1px solid #111927;
        }
        .face-icon {
          width: 38px; height: 38px; border-radius: 50%;
          border: 2px solid #1e2a3a; background: #131e2e;
          display: flex; align-items: center; justify-content: center;
          font-size: 18px; transition: all 0.4s;
        }
        .face-alert { border-color: #ff5555; background: rgba(255,85,85,.1); }
        .fatigue-label { font-size: 10px; color: #5a7a9e; letter-spacing: 1px; margin-bottom: 4px; }
        .eye-bars { display: flex; gap: 3px; align-items: flex-end; }
        .eye-bar  { width: 6px; border-radius: 2px; }

        /* ── Modules row ── */
        .modules-row {
          background: #0a0e16;
          display: grid; grid-template-columns: repeat(4, 1fr);
          gap: 1px; grid-column: 1 / -1;
        }
        .module-card {
          background: #0d1220; padding: 12px 14px;
          display: flex; flex-direction: column; gap: 6px;
          cursor: default;
        }
        .module-top { display: flex; align-items: center; justify-content: space-between; }
        .module-name { font-size: 9px; letter-spacing:1.5px; font-weight:600; color:#3d5a7a; text-transform:uppercase; }
        .module-badge { font-size:9px; letter-spacing:1px; font-weight:600; padding:2px 7px; border-radius:10px; }
        .badge-ok    { background:rgba(44,214,155,.12); color:#2CD69B; }
        .badge-warn  { background:rgba(255,170,0,.12);  color:#FFAA00; }
        .badge-alert { background:rgba(255,80,80,.14);  color:#FF5050; }
        .badge-off   { background:rgba(90,122,158,.1);  color:#3d5a7a; }
        .module-value { font-family:'Rajdhani',sans-serif; font-size:20px; font-weight:700; line-height:1; transition:color 0.4s; }
        .module-sub   { font-size:10px; color:#3d5a7a; }

        /* ── Cascade ── */
        .cascade-panel {
          display: flex; flex-direction: column; gap: 8px;
          grid-row: 1; padding: 14px 14px;
        }
        .cascade-scroll { display: flex; flex-direction: column; gap: 6px; overflow-y: auto; max-height: 200px; }
        .cascade-item {
          background: #131e2e; border-radius: 6px;
          padding: 8px 10px; border-left: 2px solid #1e2a3a;
          font-size: 10px; line-height: 1.5;
          animation: fadein 0.3s ease;
        }
        .ci-ok    { border-left-color: #2CD69B; }
        .ci-warn  { border-left-color: #FFAA00; }
        .ci-alert { border-left-color: #FF5050; }
        .ci-time  { font-size: 9px; color: #3d5a7a; margin-top: 2px; }
        @keyframes fadein { from{opacity:0;transform:translateY(4px)} to{opacity:1;transform:translateY(0)} }

        /* ── Controls ── */
        .controls-bar {
          background: #080c12; border-top: 1px solid #1e2a3a;
          padding: 10px 18px;
          display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
        }
        .ctrl-label { font-size: 9px; color: #3d5a7a; letter-spacing: 1.5px; }
        .ctrl-btn {
          font-family: 'DM Sans', sans-serif;
          font-size: 11px; font-weight: 500;
          background: #131e2e; color: #7a9abb;
          border: 1px solid #1e2a3a; border-radius: 6px;
          padding: 6px 13px; cursor: pointer; letter-spacing: .5px;
          transition: all .2s;
        }
        .ctrl-btn:hover { background: #1a2840; color: #e8edf5; border-color: #2a3e5a; }
        .ctrl-btn.active  { background:rgba(11,189,168,.1); color:#0BBDA8; border-color:rgba(11,189,168,.35); }
        .ctrl-btn.danger  { background:rgba(255,70,70,.1); color:#ff5555; border-color:rgba(255,70,70,.3); }
        .ctrl-btn.danger:hover { background:rgba(255,70,70,.2); }
        .btn-spacer { flex: 1; }
        .ack-btn {
          font-family: 'Rajdhani', sans-serif;
          font-size: 12px; font-weight: 700; letter-spacing: 2px;
          background: rgba(11,189,168,.08); color: #0BBDA8;
          border: 1px solid rgba(11,189,168,.3); border-radius: 8px;
          padding: 7px 18px; cursor: pointer; transition: all .2s;
        }
        .ack-btn:hover:not(:disabled) { background: rgba(11,189,168,.18); }
        .ack-btn:disabled { opacity: .3; cursor: default; }

        /* ── Mini bar ── */
        .mini-bar      { height: 3px; border-radius: 2px; background: #1e2a3a; overflow: hidden; margin-top: 4px; }
        .mini-bar-fill { height: 100%; border-radius: 2px; transition: width .6s ease, background .4s; }

        /* ── Center col layout ── */
        .center-col { display: flex; flex-direction: column; gap: 0; }
      `}</style>

      <div className="hud-root">

        {/* Top bar */}
        <div className="top-bar">
          <div className="brand">KAVACH<span>++</span></div>
          <div className={`status-pill ${overallClass}`}>{overallStatus}</div>
          <div className="time-display">
            {clock} · TRAIN {TRAIN_ID} · {ROUTE}
          </div>
        </div>

        {/* Main grid */}
        <div className="main-grid">

          {/* Speed gauge */}
          <SpeedGauge speed={speed} />

          {/* Center column */}
          <div className="center-col">
            <SignalDisplay state={signalState} />
            <FatigueBar level={fatigueLevel} />
          </div>

          {/* Cascade log */}
          <CascadeLog entries={log} />

          {/* Module cards row */}
          <div className="modules-row">
            <ModuleCard
              name="VIGI" tag="Fatigue"
              value={simFatigue ? "DROWSY" : "ALERT"}
              sub={simFatigue ? "Eyes closing · Alert pilot!" : "Eyes open · Blink normal"}
              barPct={simFatigue ? 74 : 12}
              badgeText={simFatigue ? "FATIGUE" : "OK"}
              badgeType={simFatigue ? "alert" : "ok"}
              color={vigiColor}
            />
            <ModuleCard
              name="FOGWATCH" tag="Visibility"
              value={`${fogVis.toFixed(1)} KM`}
              sub={simFog ? "Dense fog detected ahead" : "Visibility ahead · No haze"}
              barPct={simFog ? 8 : 84}
              badgeText={simFog ? "LOW VIS" : "CLEAR"}
              badgeType={simFog ? "warn" : "ok"}
              color={fogColor}
            />
            <ModuleCard
              name="SIGNALINK" tag="Prediction"
              value={signalState === "stop" ? "RED" : signalState === "caution" ? "YELLOW" : "GREEN"}
              sub={simSignal ? "Reduce speed · Section 5B" : "Next 3 signals · All clear"}
              barPct={signalState === "stop" ? 100 : signalState === "caution" ? 45 : 100}
              badgeText={signalState === "stop" ? "STOP" : signalState === "caution" ? "CAUTION" : "CLEAR"}
              badgeType={signalState === "stop" ? "alert" : signalState === "caution" ? "warn" : "ok"}
              color={sigColor}
            />
            <ModuleCard
              name="CASCADESAFE" tag="NCC Link"
              value={alertCount === 0 ? "0 ALERTS" : `${alertCount} ALERT${alertCount > 1 ? "S" : ""}`}
              sub="Network Control Centre · Active"
              barPct={100}
              badgeText="LIVE"
              badgeType={alertCount > 0 ? (alertCount > 1 ? "alert" : "warn") : "ok"}
              color={cascadeColor}
            />
          </div>

        </div>

        {/* Controls bar */}
        <div className="controls-bar">
          <span className="ctrl-label">SIMULATE:</span>
          <button className={`ctrl-btn ${simFog ? "active" : ""}`}     onClick={toggleFog}>Low Visibility</button>
          <button className={`ctrl-btn ${simFatigue ? "active" : ""}`} onClick={toggleFatigue}>Pilot Fatigue</button>
          <button className={`ctrl-btn ${simSignal ? "active" : ""}`}  onClick={toggleSignal}>Signal Caution</button>
          <button className="ctrl-btn danger"                           onClick={triggerAll}>ALL ALERTS</button>
          <button className="ctrl-btn"                                  onClick={reset}>Reset</button>
          <div className="btn-spacer" />
          <button className="ack-btn" disabled={alertCount === 0}      onClick={acknowledge}>
            ACK ALERT
          </button>
        </div>

      </div>
    </>
  );
}
