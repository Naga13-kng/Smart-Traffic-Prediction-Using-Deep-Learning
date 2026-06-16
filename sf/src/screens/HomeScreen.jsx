// ─────────────────────────────────────────────────────────
//  HOME SCREEN  (Dashboard)
//  Features: Live status hero, AI insight card, stats grid,
//            quick routes, recent alerts preview, nav drawer
// ─────────────────────────────────────────────────────────

import { useState } from "react";
import { C, ATC, glass } from "../constants/theme";
import Dot   from "../components/ui/Dot";
import Bar   from "../components/ui/Bar";
import Chip  from "../components/ui/Chip";
import Toast from "../components/ui/Toast";

export default function HomeScreen({ data, onNavigate, alerts }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast,      setToast]      = useState(null);
  const unread = alerts.filter(a => !a.read).length;
  const sc = data.statusPct > 80 ? C.secondary : data.statusPct > 50 ? C.tertiary : C.error;

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
      {toast && <Toast msg={toast} onClose={() => setToast(null)}/>}

      {/* ── Nav Drawer ── */}
      {drawerOpen && (
        <div style={{ position:"fixed", inset:0, zIndex:200, display:"flex" }}>
          <div onClick={() => setDrawerOpen(false)} style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.6)", backdropFilter:"blur(4px)" }}/>
          <div style={{ position:"relative", width:280, background:C.sc, borderRight:`1px solid ${C.outlineVar}30`, padding:"28px 16px", zIndex:201, animation:"kSlideRight 0.25s ease", display:"flex", flexDirection:"column", gap:4 }}>
            <div style={{ display:"flex", alignItems:"center", gap:12, padding:"0 8px 20px", borderBottom:`1px solid ${C.outlineVar}30`, marginBottom:8 }}>
              <div style={{ width:44, height:44, borderRadius:"50%", background:`linear-gradient(135deg,${C.primaryCont},${C.secondaryCont})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>👤</div>
              <div>
                <div style={{ fontSize:15, fontWeight:700, color:C.onSurface }}>Infrastructure Lead</div>
                <div style={{ fontSize:12, color:C.onSurfaceVar }}>Central Hub Admin</div>
              </div>
            </div>
            {[
              { icon:"🏠", label:"Home",       tab:"home"      },
              { icon:"🗺️", label:"Live Map",   tab:"map"       },
              { icon:"🧠", label:"AI Predict", tab:"predict"   },
              { icon:"📊", label:"Analytics",  tab:"analytics" },
              { icon:"🔔", label:"Alerts",     tab:"alerts",   badge:unread },
              { icon:"⚙️", label:"Settings",   tab:null        },
            ].map((item, i) => (
              <button key={i} onClick={() => { setDrawerOpen(false); if (item.tab) onNavigate(item.tab); else setToast("⚙️ Settings coming soon"); }}
                style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 16px", borderRadius:12, border:"none", cursor:"pointer", width:"100%", textAlign:"left", background:item.tab==="home" ? `${C.primary}18` : "transparent" }}>
                <span style={{ fontSize:20 }}>{item.icon}</span>
                <span style={{ fontSize:14, fontWeight:600, color:item.tab==="home" ? C.primary : C.onSurface }}>{item.label}</span>
                {item.badge > 0 && <span style={{ marginLeft:"auto", fontSize:11, fontWeight:800, color:C.error }}>{item.badge}</span>}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Top row */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <button onClick={() => setDrawerOpen(true)} style={{ background:"none", border:"none", cursor:"pointer", fontSize:24, padding:4, color:C.onSurface }}>☰</button>
        <div style={{ display:"flex", alignItems:"center", gap:6, fontSize:13, color:C.onSurfaceVar }}><Dot size={6}/> Live</div>
      </div>

      {/* ── Hero Status ── */}
      <div style={{ ...glass(), padding:20, position:"relative", overflow:"hidden", minHeight:170 }}>
        <div style={{ position:"absolute", top:-40, right:-40, width:180, height:180, borderRadius:"50%", background:`${sc}12`, filter:"blur(60px)" }}/>
        <div style={{ position:"relative", zIndex:1 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:8 }}><Dot color={sc}/><span style={{ fontSize:11, fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase", color:sc }}>System Live</span></div>
          <div style={{ fontSize:13, color:C.onSurfaceVar, marginBottom:4 }}>Overall Traffic Status</div>
          <div style={{ fontSize:38, fontWeight:900, color:sc, lineHeight:1, marginBottom:4 }}>{data.status}</div>
          <div style={{ fontSize:13, color:C.onSurfaceVar, marginBottom:14 }}>Optimal flow across {data.statusPct}% of sectors</div>
          <div style={{ display:"flex", alignItems:"flex-end", gap:3, height:44 }}>
            {data.sparkline.map((h, i) => (
              <div key={i} style={{ flex:1, background:i===data.sparkline.length-1 ? sc : `${sc}50`, borderRadius:"3px 3px 0 0", height:`${h}%`, transition:"height 1.5s ease-in-out" }}/>
            ))}
          </div>
        </div>
      </div>

      {/* ── AI Insight ── */}
      <div style={{ ...glass(), padding:20, borderLeft:`4px solid ${C.tertiary}` }}>
        <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:10 }}><span style={{ fontSize:20 }}>🧠</span><span style={{ fontSize:13, fontWeight:700, color:C.tertiary }}>AI Predictive Insight</span></div>
        <div style={{ fontSize:16, fontWeight:600, color:C.onSurface, lineHeight:1.5, marginBottom:12 }}>
          Expect heavy congestion on <span style={{ color:C.primary }}>{data.aiInsight.route}</span> in {data.aiInsight.minutes} mins.
        </div>
        <div style={{ fontSize:11, color:C.onSurfaceVar, marginBottom:5 }}>Confidence Level: {data.aiInsight.confidence}%</div>
        <Bar value={data.aiInsight.confidence} color={C.tertiary}/>
        <div style={{ display:"flex", gap:8, marginTop:14 }}>
          <button onClick={() => onNavigate("predict")} style={{ flex:1, background:`${C.primary}20`, border:`1px solid ${C.primary}40`, color:C.primary, borderRadius:999, padding:"8px", fontSize:12, fontWeight:700, cursor:"pointer" }}>View Prediction →</button>
          <button onClick={() => onNavigate("alerts")} style={{ flex:1, background:`${C.error}18`, border:`1px solid ${C.error}40`, color:C.error, borderRadius:999, padding:"8px", fontSize:12, fontWeight:700, cursor:"pointer", position:"relative" }}>
            🔔 Alerts {unread > 0 && <span style={{ position:"absolute", top:-6, right:-4, width:18, height:18, borderRadius:"50%", background:C.error, color:C.onError, fontSize:9, fontWeight:800, display:"flex", alignItems:"center", justifyContent:"center" }}>{unread > 9 ? "9+" : unread}</span>}
          </button>
        </div>
      </div>

      {/* ── Stats Grid ── */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
        {[
          { label:"Active Sensors", value:data.sensors.toLocaleString(), icon:"📡", c:C.primary   },
          { label:"Sectors",        value:data.sectors,                   icon:"🗺️", c:C.secondary },
          { label:"Avg Speed",      value:`${Math.round(data.avgSpeed)} mph`, icon:"⚡", c:C.tertiary },
          { label:"CO₂ Saved",      value:`${data.co2Saved}t`,           icon:"🌱", c:C.secondary },
        ].map((s, i) => (
          <div key={i} style={{ ...glass(), padding:14 }}>
            <div style={{ fontSize:18 }}>{s.icon}</div>
            <div style={{ fontSize:22, fontWeight:800, color:s.c, marginTop:6 }}>{s.value}</div>
            <div style={{ fontSize:11, color:C.onSurfaceVar, marginTop:2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* ── Quick Routes ── */}
      <div>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
          <span style={{ fontSize:16, fontWeight:700, color:C.onSurface }}>Quick Routes</span>
          <button onClick={() => setToast("✏️ Route editor opened")} style={{ fontSize:12, color:C.primary, background:"none", border:`1px solid ${C.primary}30`, borderRadius:999, padding:"5px 12px", cursor:"pointer" }}>✏️ Edit</button>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {data.routes.map((r, i) => (
            <button key={i} onClick={() => onNavigate("map")}
              style={{ ...glass(), padding:14, display:"flex", alignItems:"center", justifyContent:"space-between", cursor:"pointer", width:"100%", textAlign:"left", border:"1px solid transparent", transition:"border 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.border=`1px solid ${r.c}45`}
              onMouseLeave={e => e.currentTarget.style.border="1px solid transparent"}>
              <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                <div style={{ width:44, height:44, borderRadius:14, background:`${r.c}20`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>{r.icon}</div>
                <div><div style={{ fontSize:15, fontWeight:600, color:C.onSurface }}>{r.label}</div><div style={{ fontSize:12, color:C.onSurfaceVar }}>{r.sub}</div></div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontSize:24, fontWeight:800, color:r.c }}>{r.eta}m</div>
                <div style={{ fontSize:11, color:C.onSurfaceVar }}>✨ AI: {r.aiEta}m</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ── Recent Alerts Preview ── */}
      <div>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
          <span style={{ fontSize:16, fontWeight:700, color:C.onSurface }}>Recent Alerts</span>
          <button onClick={() => onNavigate("alerts")} style={{ fontSize:12, color:C.primary, background:"none", border:`1px solid ${C.primary}30`, borderRadius:999, padding:"5px 12px", cursor:"pointer" }}>See all →</button>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {alerts.slice(0, 3).map((a, i) => {
            const tc = ATC[a.type] || ATC.info;
            return (
              <div key={i} onClick={() => onNavigate("alerts")} style={{ ...glass(), padding:14, display:"flex", alignItems:"center", gap:12, cursor:"pointer", border:`1px solid ${!a.read ? tc.border : "transparent"}` }}>
                <div style={{ width:38, height:38, borderRadius:12, background:tc.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0 }}>{a.icon}</div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:13, fontWeight:a.read ? 600 : 700, color:a.read ? C.onSurfaceVar : C.onSurface }}>{a.title}</div>
                  <div style={{ fontSize:11, color:C.onSurfaceVar, marginTop:2, overflow:"hidden", whiteSpace:"nowrap", textOverflow:"ellipsis" }}>{a.body}</div>
                </div>
                <div style={{ fontSize:10, color:C.onSurfaceVar, flexShrink:0 }}>{a.time}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
