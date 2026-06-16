// ─────────────────────────────────────────────────────────
//  ANALYTICS SCREEN  (Infrastructure Analytics)
//  Features: 7-day/30-day period toggle, bar/line chart
//            switcher with animated bars, 4 KPI cards,
//            CO2 environmental impact, top congestion routes
//            expandable with speed/delay/camera details,
//            export button with 3-state animation
// ─────────────────────────────────────────────────────────

import { useState, useEffect } from "react";
import { C, glass } from "../constants/theme";
import Bar  from "../components/ui/Bar";
import Chip from "../components/ui/Chip";

export default function AnalyticsScreen({ data }) {
  const [period,      setPeriod]      = useState("7 Days");
  const [barsLoaded,  setBarsLoaded]  = useState(false);
  const [expState,    setExpState]    = useState("idle");
  const [chartView,   setChartView]   = useState("bar");
  const [activeRoute, setActiveRoute] = useState(null);

  const A       = data.analytics[period] || data.analytics["7 Days"];
  const DAYS    = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  const BAR_CLR = [C.primary,C.primary,C.secondary,C.primary,C.error,C.primary,C.primary];
  const h       = 94;
  const linePts = A.bars.map((v,i) => `${(i/6)*258},${h-(v/100)*h}`).join(" ");

  useEffect(() => { setBarsLoaded(false); setActiveRoute(null); const t=setTimeout(()=>setBarsLoaded(true),350); return()=>clearTimeout(t); }, [period, chartView]);

  const topRoutes = [
    { route:"I-95 South",     congestion:88, incidents:4, speed:"32 mph", delay:"+18 min", cams:"24", c:C.error     },
    { route:"Central Ave",    congestion:72, incidents:3, speed:"41 mph", delay:"+11 min", cams:"18", c:C.tertiary  },
    { route:"Midtown Tunnel", congestion:54, incidents:2, speed:"52 mph", delay:"+6 min",  cams:"12", c:C.secondary },
    { route:"Ring Road 4A",   congestion:38, incidents:1, speed:"61 mph", delay:"+2 min",  cams:"9",  c:C.primary   },
  ];
  const metrics = [
    { label:"Avg Daily Flow",  value:A.avgFlow,          sub:"vehicles/hr",   delta:"+3.2%",    up:true,  c:C.primary   },
    { label:"Peak Congestion", value:A.peak,             sub:"daily average",  delta:"Fri worst", up:false, c:C.error     },
    { label:"Incidents",       value:String(A.incidents), sub:`last ${period}`, delta:"-2 vs prior",up:true, c:C.secondary },
    { label:"AI Accuracy",     value:A.accuracy,         sub:"CNN-LSTM",       delta:"+1.1%",    up:true,  c:C.tertiary  },
  ];

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <div style={{ fontSize:22, fontWeight:800, color:C.onSurface, marginBottom:4 }}>Infrastructure Analytics</div>
          <div style={{ fontSize:13, color:C.onSurfaceVar }}>Real-time congestion & environmental overview</div>
        </div>
        <button onClick={() => { setExpState("loading"); setTimeout(()=>setExpState("done"),1800); setTimeout(()=>setExpState("idle"),4200); }}
          style={{ padding:"8px 14px", borderRadius:999, fontSize:12, fontWeight:700, minWidth:96,
            background:`${C.primaryCont}22`, border:`1px solid ${expState==="done"?C.secondary:C.primary}40`,
            color: expState==="done" ? C.secondary : C.primary, cursor:"pointer", transition:"all 0.3s",
            display:"flex", alignItems:"center", gap:6, justifyContent:"center" }}>
          {expState==="loading" && <span style={{ animation:"kSpin 1s linear infinite" }}>⟳</span>}
          {expState==="idle"?"↗ Export":expState==="loading"?"Generating…":"✅ Exported!"}
        </button>
      </div>

      <div style={{ display:"flex", background:C.scHigh, borderRadius:999, padding:4, border:`1px solid ${C.outlineVar}30` }}>
        {["7 Days","30 Days"].map(p => (
          <button key={p} onClick={() => setPeriod(p)}
            style={{ flex:1, padding:"7px", borderRadius:999, fontSize:12, fontWeight:600,
              cursor:"pointer", border:"none", transition:"all 0.25s",
              background: period===p ? C.primaryCont : "transparent",
              color:       period===p ? C.onPrimary  : C.onSurfaceVar }}>{p}</button>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
        {metrics.map((m,i) => (
          <div key={i} style={{ ...glass(), padding:14 }}>
            <div style={{ fontSize:11, color:C.onSurfaceVar, textTransform:"uppercase",
              letterSpacing:"0.07em", marginBottom:7 }}>{m.label}</div>
            <div style={{ fontSize:24, fontWeight:900, color:m.c, lineHeight:1, marginBottom:4 }}>{m.value}</div>
            <div style={{ fontSize:11, color:C.onSurfaceVar }}>{m.sub}</div>
            <div style={{ fontSize:11, color: m.up?C.secondary:C.error, marginTop:5, fontWeight:700 }}>
              {m.up?"▲":"▼"} {m.delta}
            </div>
          </div>
        ))}
      </div>

      <div style={{ ...glass(), padding:20 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
          <div style={{ fontSize:15, fontWeight:700, color:C.onSurface }}>📈 Weekly Trends</div>
          <div style={{ display:"flex", gap:7 }}>
            {["bar","line"].map(v => (
              <button key={v} onClick={() => setChartView(v)}
                style={{ padding:"5px 11px", borderRadius:9, fontSize:11, fontWeight:600,
                  cursor:"pointer", transition:"all 0.2s",
                  background: chartView===v ? `${C.primary}22` : "transparent",
                  color:       chartView===v ? C.primary : C.onSurfaceVar,
                  border:`1px solid ${chartView===v ? C.primary : C.outlineVar}` }}>
                {v==="bar"?"▦ Bar":"╌ Line"}
              </button>
            ))}
          </div>
        </div>
        <Chip label="Peak: 17:00–19:00" color={C.onSurfaceVar} bg={`${C.scHighest}90`}/>
        <div style={{ marginTop:16, height:112 }}>
          {chartView==="bar" ? (
            <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between", gap:5, height:100 }}>
              {A.bars.map((v,i) => (
                <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center" }}>
                  <div style={{ position:"relative", width:"100%",
                    height: barsLoaded ? `${v}%` : "0%", borderRadius:"5px 5px 0 0",
                    background: BAR_CLR[i]===C.error?`${C.error}72`:BAR_CLR[i]===C.secondary?`${C.secondary}72`:`${C.primary}38`,
                    transition:"height 0.7s cubic-bezier(0.4,0,0.2,1)" }}>
                    <span style={{ position:"absolute", top:-17, left:"50%", transform:"translateX(-50%)",
                      fontSize:9, color:C.onSurfaceVar, whiteSpace:"nowrap",
                      opacity: barsLoaded?1:0, transition:"opacity 0.5s 0.5s" }}>{v}%</span>
                  </div>
                  <span style={{ fontSize:10, color:C.onSurfaceVar, marginTop:6 }}>{DAYS[i]}</span>
                </div>
              ))}
            </div>
          ) : (
            <svg viewBox={`0 0 258 ${h}`} style={{ width:"100%", height:h }}>
              <defs>
                <linearGradient id="alg" x1="0%" x2="100%">
                  <stop offset="0%" stopColor={C.primary} stopOpacity="0.9"/>
                  <stop offset="50%" stopColor={C.secondary} stopOpacity="0.9"/>
                  <stop offset="100%" stopColor={C.primary} stopOpacity="0.9"/>
                </linearGradient>
              </defs>
              {[h*0.25,h*0.5,h*0.75].map((y,i) => (
                <line key={i} x1="0" y1={y} x2="258" y2={y} stroke={C.outlineVar} strokeWidth="0.5" opacity="0.35"/>
              ))}
              <polyline points={linePts} fill="none" stroke="url(#alg)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              {A.bars.map((v,i) => (
                <circle key={i} cx={(i/6)*258} cy={h-(v/100)*h} r="4" fill={BAR_CLR[i]} stroke={C.scLow} strokeWidth="1.5"/>
              ))}
            </svg>
          )}
        </div>
      </div>

      <div style={{ ...glass({ background:`${C.secondaryCont}0e` }), padding:20, border:`1px solid ${C.secondary}28` }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
          <span style={{ fontSize:24 }}>🌱</span>
          <div>
            <div style={{ fontSize:14, fontWeight:700, color:C.secondary }}>Environmental Impact</div>
            <div style={{ fontSize:11, color:C.onSurfaceVar, textTransform:"uppercase", letterSpacing:"0.07em" }}>CO₂ Emissions Saved</div>
          </div>
        </div>
        <div style={{ fontSize:46, fontWeight:900, color:C.secondary, lineHeight:1 }}>
          {A.co2}<span style={{ fontSize:22 }}> tons</span>
        </div>
        <div style={{ fontSize:13, color:C.onSurfaceVar, marginTop:8, marginBottom:10, lineHeight:1.6 }}>
          Via AI route optimization across {data.sectors} monitored sectors
        </div>
        <Bar value={74} color={C.secondary} animated/>
        <div style={{ fontSize:11, color:C.onSurfaceVar, marginTop:7 }}>74% of monthly target achieved</div>
      </div>

      <div>
        <div style={{ fontSize:15, fontWeight:700, color:C.onSurface, marginBottom:12 }}>Top Congestion Routes</div>
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {topRoutes.map((r,i) => (
            <div key={i} onClick={() => setActiveRoute(activeRoute===i ? null : i)}
              style={{ ...glass(), padding:14, cursor:"pointer",
                border:`1px solid ${activeRoute===i ? `${r.c}55` : "transparent"}`, transition:"border 0.2s" }}>
              <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                <div style={{ width:36, height:36, borderRadius:10, background:`${r.c}20`,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  fontSize:15, fontWeight:800, color:r.c, flexShrink:0 }}>{i+1}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:14, fontWeight:600, color:C.onSurface, marginBottom:4 }}>{r.route}</div>
                  <Bar value={r.congestion} color={r.c} animated={activeRoute===i}/>
                </div>
                <div style={{ textAlign:"right", flexShrink:0 }}>
                  <div style={{ fontSize:18, fontWeight:800, color:r.c }}>{r.congestion}%</div>
                  <div style={{ fontSize:11, color:C.onSurfaceVar }}>{r.incidents} incidents</div>
                </div>
              </div>
              {activeRoute===i && (
                <div style={{ marginTop:12, display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8 }}>
                  {[{label:"Speed",value:r.speed},{label:"Delay",value:r.delay},{label:"Cameras",value:`${r.cams} live`}].map((s,j) => (
                    <div key={j} style={{ background:C.sc, borderRadius:10, padding:"9px 10px" }}>
                      <div style={{ fontSize:10, color:C.onSurfaceVar, marginBottom:4 }}>{s.label}</div>
                      <div style={{ fontSize:14, fontWeight:700, color:r.c }}>{s.value}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
//  ROOT APP
// ══════════════════════════════════════════════════════════════════════
