// ─────────────────────────────────────────────────────────
//  APP.JSX  —  Root Application Shell
//
//  Responsibilities:
//    • Auth gate: shows LoginScreen until user signs in
//    • Global state: alerts, active tab, sign-out dialog
//    • Top app bar with live clock, bell badge, user avatar
//    • Bottom navigation (Home/Map/Predict/Analytics/Alerts)
//    • Auto-pushes a live alert every 45s after login
//    • Injects global CSS keyframes once
// ─────────────────────────────────────────────────────────

import { useState, useEffect } from "react";

import { C, glass, GLOBAL_CSS } from "./constants/theme";
import { ALERT_SEED, NAV_TABS, LIVE_ALERT_POOL } from "./constants/data";
import useLiveData from "./hooks/useLiveData";

import LoginScreen    from "./screens/LoginScreen";
import HomeScreen     from "./screens/HomeScreen";
import MapScreen      from "./screens/MapScreen";
import PredictScreen  from "./screens/PredictScreen";
import AnalyticsScreen from "./screens/AnalyticsScreen";
import AlertsScreen   from "./screens/AlertsScreen";

import Dot           from "./components/ui/Dot";
import ConfirmDialog from "./components/ui/ConfirmDialog";

export default function App() {
  const [user,       setUser]      = useState(null);
  const [tab,        setTab]       = useState("home");
  const [time,       setTime]      = useState(new Date());
  const [alerts,     setAlerts]    = useState(ALERT_SEED);
  const [signOutDlg, setSignOutDlg]= useState(false);

  const data   = useLiveData();
  const unread = alerts.filter(a => !a.read).length;

  // Live clock
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Auto push live alert every 45s after login
  useEffect(() => {
    if (!user) return;
    let idx = 0;
    const id = setInterval(() => {
      const a = LIVE_ALERT_POOL[idx % LIVE_ALERT_POOL.length];
      setAlerts(p => [{ id: Date.now(), ...a, time:"Just now", read:false }, ...p]);
      idx++;
    }, 45000);
    return () => clearInterval(id);
  }, [user]);

  // ── Auth gate ──
  if (!user) return <LoginScreen onLogin={setUser}/>;

  return (
    <div style={{ width:"100%", minHeight:"100vh", background:C.bg, fontFamily:"'Inter',-apple-system,sans-serif", display:"flex", justifyContent:"center" }}>
      {/* Global styles */}
      <style>{GLOBAL_CSS}</style>

      {/* Sign-out confirm dialog */}
      {signOutDlg && (
        <ConfirmDialog
          title="Sign Out"
          body="Are you sure you want to sign out of UrbanAI Traffic?"
          confirmLabel="Sign Out" cancelLabel="Stay" confirmColor={C.error}
          onConfirm={() => { setUser(null); setTab("home"); setSignOutDlg(false); }}
          onCancel={() => setSignOutDlg(false)}
        />
      )}

      <div style={{ width:"100%", maxWidth:430, minHeight:"100vh", background:C.bg, display:"flex", flexDirection:"column", position:"relative" }}>

        {/* ── Top App Bar ── */}
        <div style={{ position:"sticky", top:0, zIndex:50, background:`${C.surface}d0`, backdropFilter:"blur(22px)", borderBottom:`1px solid ${C.outlineVar}22`, padding:"12px 18px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <span style={{ fontSize:22 }}>📡</span>
            <div>
              <div style={{ fontSize:15, fontWeight:900, color:C.primary, letterSpacing:"-0.02em" }}>UrbanAI Traffic</div>
              <div style={{ fontSize:10, color:C.onSurfaceVar }}>Welcome, {user.name}</div>
            </div>
          </div>

          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            {/* Alert bell */}
            <button onClick={() => setTab("alerts")} style={{ position:"relative", background:"none", border:"none", cursor:"pointer", padding:4, fontSize:20, lineHeight:1 }}>
              🔔
              {unread > 0 && (
                <span style={{ position:"absolute", top:-3, right:-3, width:16, height:16, borderRadius:"50%", background:C.error, color:C.onError, fontSize:9, fontWeight:800, display:"flex", alignItems:"center", justifyContent:"center" }}>
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </button>

            {/* Live clock */}
            <div style={{ textAlign:"right" }}>
              <div style={{ fontSize:14, fontWeight:700, color:C.secondary }}>
                {time.toLocaleTimeString("en-US", { hour:"2-digit", minute:"2-digit" })}
              </div>
              <div style={{ fontSize:9, color:C.onSurfaceVar, display:"flex", alignItems:"center", gap:4 }}>
                <Dot size={5} color={C.secondary}/> Live
              </div>
            </div>

            {/* Avatar — tap to sign out */}
            <button onClick={() => setSignOutDlg(true)} title="Sign Out" style={{ width:36, height:36, borderRadius:"50%", background:`linear-gradient(135deg,${C.primaryCont},${C.secondaryCont})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:15, fontWeight:800, color:C.onPrimary, border:"none", cursor:"pointer" }}>
              {user.name?.[0]?.toUpperCase() || "U"}
            </button>
          </div>
        </div>

        {/* ── Screen Content ── */}
        <div style={{ flex:1, overflowY:"auto", padding:"16px 16px 96px" }}>
          {tab === "home"      && <HomeScreen      data={data} onNavigate={setTab} alerts={alerts}/>}
          {tab === "map"       && <MapScreen        data={data}/>}
          {tab === "predict"   && <PredictScreen    data={data}/>}
          {tab === "analytics" && <AnalyticsScreen  data={data}/>}
          {tab === "alerts"    && <AlertsScreen     alerts={alerts} setAlerts={setAlerts}/>}
        </div>

        {/* ── Bottom Navigation ── */}
        <div style={{ position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)", width:"100%", maxWidth:430, background:`${C.scLowest}f2`, backdropFilter:"blur(24px)", borderTop:`1px solid ${C.outlineVar}28`, display:"flex", padding:"8px 0 16px", zIndex:50 }}>
          {NAV_TABS.map(t => {
            const active = tab === t.id;
            const badge  = t.id === "alerts" ? unread : 0;
            return (
              <button key={t.id} onClick={() => setTab(t.id)} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:3, background:"none", border:"none", cursor:"pointer", padding:"5px 0", position:"relative", transform:active ? "scale(1.06)" : "scale(1)", transition:"transform 0.15s" }}>
                <div style={{ width:active?52:38, height:28, borderRadius:14, background:active ? `${C.secondary}22` : "transparent", display:"flex", alignItems:"center", justifyContent:"center", fontSize:active?19:17, transition:"all 0.25s ease" }}>
                  {t.icon}
                </div>
                {badge > 0 && (
                  <span style={{ position:"absolute", top:2, right:8, width:15, height:15, borderRadius:"50%", background:C.error, color:C.onError, fontSize:9, fontWeight:800, display:"flex", alignItems:"center", justifyContent:"center" }}>
                    {badge > 9 ? "9+" : badge}
                  </span>
                )}
                <span style={{ fontSize:10, fontWeight:active?700:400, color:active?C.secondary:C.onSurfaceVar, transition:"color 0.2s" }}>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
