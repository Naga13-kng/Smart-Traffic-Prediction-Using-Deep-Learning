// ─────────────────────────────────────────────────────────
//  PREDICT SCREEN  (AI Prediction Dashboard)
//  Features: Model selector (CNN-LSTM / GRU / Standard LSTM),
//            animated live chart with breathing effect,
//            area forecasts, confidence card, AI recommendation,
//            model input weights, run prediction button
// ─────────────────────────────────────────────────────────

import { useState, useEffect, useRef } from "react";
import { C, glass } from "../constants/theme";
import Dot  from "../components/ui/Dot";
import Bar  from "../components/ui/Bar";
import Chip from "../components/ui/Chip";

export default function PredictScreen({ data }) {
  const [model,      setModel]      = useState("CNN-LSTM");
  const [activeArea, setActiveArea] = useState(0);
  const [fading,     setFading]     = useState(false);
  const [running,    setRunning]    = useState(false);
  const pathRef   = useRef(null);
  const offsetRef = useRef(0);
  const MODELS    = ["CNN-LSTM","GRU","Standard LSTM"];
  const pred      = data.prediction[model];
  const cH = 118, cW = 280;
  const pts = pred.data.map((v,i) => `${(i/(pred.data.length-1))*cW},${cH-(v/100)*cH}`).join(" ");

  useEffect(() => {
    let rafId;
    const animate = () => {
      offsetRef.current += 0.5;
      if (pathRef.current) pathRef.current.style.transform = `translateY(${Math.sin(offsetRef.current*0.04)*3}px)`;
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const switchModel = m => { setFading(true); setTimeout(() => { setModel(m); setFading(false); }, 280); };

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
      <div>
        <div style={{ fontSize:22, fontWeight:800, color:C.onSurface, marginBottom:4 }}>Predictive Analysis</div>
        <div style={{ fontSize:13, color:C.onSurfaceVar }}>Congestion forecast · next 6 hours · {model}</div>
      </div>

      {/* Model selector */}
      <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
        {MODELS.map(m => (
          <button key={m} onClick={() => switchModel(m)}
            style={{ padding:"7px 14px", borderRadius:999, fontSize:12, fontWeight:600,
              cursor:"pointer", transition:"all 0.2s",
              background: model===m ? `${C.secondaryCont}30` : "transparent",
              color:       model===m ? C.secondaryCont        : C.onSurfaceVar,
              border:`1px solid ${model===m ? C.secondaryCont : C.outlineVar}` }}>{m}</button>
        ))}
      </div>

      {/* Chart */}
      <div style={{ ...glass(), padding:20, opacity: fading ? 0.35 : 1, transition:"opacity 0.28s" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16 }}>
          <div>
            <div style={{ fontSize:15, fontWeight:700, color:C.onSurface }}>Vehicle Density Trends</div>
            <div style={{ fontSize:12, color:C.onSurfaceVar, marginTop:2 }}>Real-time AI Projection · Units/km</div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:6 }}>
            <Dot size={8}/>
            <span style={{ fontSize:10, fontWeight:700, letterSpacing:"0.1em",
              color:C.secondary, textTransform:"uppercase" }}>Live</span>
          </div>
        </div>
        <svg viewBox={`0 0 ${cW} ${cH}`} style={{ width:"100%", height:cH, overflow:"visible" }}>
          <defs>
            <linearGradient id="pcg" x1="0%" x2="100%">
              <stop offset="0%" stopColor={C.primary} stopOpacity="0.9"/>
              <stop offset="50%" stopColor={C.secondary} stopOpacity="0.9"/>
              <stop offset="100%" stopColor={C.primary} stopOpacity="0.9"/>
            </linearGradient>
            <linearGradient id="pag" x1="0%" x2="0%" y1="0%" y2="100%">
              <stop offset="0%" stopColor={C.secondary} stopOpacity="0.18"/>
              <stop offset="100%" stopColor={C.secondary} stopOpacity="0"/>
            </linearGradient>
          </defs>
          {[25,50,75].map(y => (
            <line key={y} x1="0" y1={cH-(y/100)*cH} x2={cW} y2={cH-(y/100)*cH}
              stroke={C.outlineVar} strokeWidth="0.5" opacity="0.4"/>
          ))}
          <polyline points={pts+` ${cW},${cH} 0,${cH}`} fill="url(#pag)" stroke="none"/>
          <polyline ref={pathRef} points={pts} fill="none" stroke="url(#pcg)"
            strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          <line x1={cW/(pred.data.length-1)} y1="0" x2={cW/(pred.data.length-1)} y2={cH}
            stroke={C.primary} strokeDasharray="5 3" strokeWidth="1.5" opacity="0.5"/>
          {pred.data.map((v,i) => (
            <circle key={i} cx={(i/(pred.data.length-1))*cW} cy={cH-(v/100)*cH}
              r="4" fill={C.secondary} stroke={C.scLow} strokeWidth="1.5"/>
          ))}
        </svg>
        <div style={{ display:"flex", justifyContent:"space-between", marginTop:8 }}>
          {["Now","+1h","+2h","+3h","+4h","+5h","+6h"].map((l,i) => (
            <span key={i} style={{ fontSize:10, fontWeight: i===0?700:400,
              color: i===0 ? C.primary : C.onSurfaceVar }}>{l}</span>
          ))}
        </div>
      </div>

      {/* Confidence + Recommendation */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
        <div style={{ ...glass(), padding:16, textAlign:"center", position:"relative", overflow:"hidden" }}>
          <div style={{ position:"absolute", top:-20, right:-20, width:80, height:80,
            borderRadius:"50%", background:`${C.secondary}10`, filter:"blur(28px)" }}/>
          <div style={{ fontSize:11, color:C.onSurfaceVar, textTransform:"uppercase",
            letterSpacing:"0.08em", marginBottom:8 }}>Confidence</div>
          <div style={{ fontSize:44, fontWeight:900, color:C.secondary, lineHeight:1 }}>
            {pred.confidence}<span style={{ fontSize:18 }}>%</span>
          </div>
          <div style={{ fontSize:11, color:C.secondary, marginTop:6 }}>High Reliability</div>
        </div>
        <div style={{ ...glass({ background:`${C.primaryCont}18` }), padding:16,
          border:`1px solid ${C.primary}28` }}>
          <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:10 }}>
            <span style={{ fontSize:18 }}>💡</span>
            <span style={{ fontSize:12, fontWeight:700, color:C.primary }}>AI Recommendation</span>
          </div>
          <div style={{ fontSize:13, color:C.onSurface, lineHeight:1.6 }}>{pred.recommendation}</div>
        </div>
      </div>

      {/* Area forecasts */}
      <div>
        <div style={{ fontSize:15, fontWeight:700, color:C.onSurface, marginBottom:12 }}>Area Forecasts</div>
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {data.areas.map((a,i) => (
            <button key={i} onClick={() => setActiveArea(i)}
              style={{ ...glass(), padding:14, cursor:"pointer", width:"100%", textAlign:"left",
                border:`1px solid ${activeArea===i ? `${a.c}55` : `${C.outlineVar}25`}`,
                transition:"border 0.2s" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
                <div style={{ fontSize:14, fontWeight:600, color:C.onSurface }}>{a.name}</div>
                <Chip label={a.forecast} color={a.c}/>
              </div>
              <div style={{ fontSize:12, color:C.onSurfaceVar, marginBottom:5 }}>
                Density: <span style={{ color:a.c, fontWeight:600 }}>{a.density}%</span>
                {" · "}Confidence: <span style={{ color:C.primary, fontWeight:600 }}>{a.confidence}%</span>
              </div>
              <Bar value={a.density} color={a.c} animated={activeArea===i}/>
            </button>
          ))}
        </div>
      </div>

      {/* Model weights */}
      <div style={{ ...glass(), padding:20 }}>
        <div style={{ fontSize:15, fontWeight:700, color:C.onSurface, marginBottom:16 }}>Model Input Weights</div>
        {[
          { label:"Historical Traffic", w:85, c:C.primary   },
          { label:"Weather Impact",     w:62, c:C.secondary },
          { label:"Calendar Events",    w:45, c:C.tertiary  },
          { label:"Incident Reports",   w:71, c:C.error     },
        ].map((f,i) => (
          <div key={i} style={{ marginBottom:14 }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
              <span style={{ fontSize:13, color:C.onSurfaceVar }}>{f.label}</span>
              <span style={{ fontSize:13, fontWeight:700, color:f.c }}>{f.w}%</span>
            </div>
            <Bar value={f.w} color={f.c} animated/>
          </div>
        ))}
      </div>

      {/* Run button */}
      <button onClick={() => { setRunning(true); setTimeout(() => setRunning(false), 1600); }}
        style={{ padding:"14px", borderRadius:16, fontSize:15, fontWeight:700, cursor:"pointer",
          background: running ? `${C.secondaryCont}28` : `${C.secondary}1e`,
          border:`1px solid ${C.secondary}55`, color:C.secondary, transition:"all 0.3s",
          display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
        {running && <span style={{ animation:"kSpin 1s linear infinite", display:"inline-block" }}>⟳</span>}
        {running ? "Running CNN-LSTM Model…" : "▶ Run Prediction Now"}
      </button>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
//  ANALYTICS SCREEN
// ══════════════════════════════════════════════════════════════════════
