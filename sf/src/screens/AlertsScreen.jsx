// ─────────────────────────────────────────────────────────
//  ALERTS SCREEN  (Alert Center)
//  Features: Full alert inbox, filter chips (All/Critical/
//            Warning/Info/Success), compose new alert sheet,
//            alert detail bottom sheet, mark read, dismiss,
//            mark all read, unread badge counts
// ─────────────────────────────────────────────────────────

import { useState } from "react";
import { C, ATC, glass } from "../constants/theme";
import AlertModal from "../components/ui/AlertModal";
import Chip       from "../components/ui/Chip";
import Dot        from "../components/ui/Dot";

export default function AlertsScreen({ alerts, setAlerts }) {
  const [filter,   setFilter]   = useState("All");
  const [selected, setSelected] = useState(null);
  const [compose,  setCompose]  = useState(false);
  const [newMsg,   setNewMsg]   = useState({ title:"", body:"", type:"info" });
  const [sending,  setSending]  = useState(false);

  const FILTERS = ["All","Critical","Warning","Info","Success"];
  const unread  = alerts.filter(a => !a.read).length;
  const visible = alerts.filter(a => filter==="All" || a.type===filter.toLowerCase());

  const markRead    = id => setAlerts(p => p.map(a => a.id===id ? { ...a, read:true } : a));
  const markAllRead = ()  => setAlerts(p => p.map(a => ({ ...a, read:true })));
  const delAlert    = id  => setAlerts(p => p.filter(a => a.id!==id));

  function sendAlert() {
    if (!newMsg.title.trim()) return;
    setSending(true);
    setTimeout(() => {
      const icons = { info:"ℹ️", warning:"⚠️", critical:"🚨", success:"✅" };
      setAlerts(p => [{ id:Date.now(), type:newMsg.type, icon:icons[newMsg.type],
        title:newMsg.title, body:newMsg.body||"No additional details.",
        route:"Manual", time:"Just now", read:false }, ...p]);
      setSending(false); setCompose(false);
      setNewMsg({ title:"", body:"", type:"info" });
    }, 1200);
  }

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
      {selected && <AlertModal alert={selected} onClose={() => setSelected(null)}
        onMarkRead={markRead} onDelete={delAlert}/>}

      {/* Compose sheet */}
      {compose && (
        <div style={{ position:"fixed", inset:0, zIndex:600,
          display:"flex", alignItems:"flex-end", justifyContent:"center",
          background:"rgba(0,0,0,0.75)", backdropFilter:"blur(8px)" }}
          onClick={e => { if (e.target===e.currentTarget) setCompose(false); }}>
          <div style={{ ...glass({ borderRadius:"28px 28px 0 0", padding:0 }),
            width:"100%", maxWidth:430, animation:"kSlideUp 0.32s cubic-bezier(0.32,0.72,0,1)" }}>
            <div style={{ display:"flex", justifyContent:"center", paddingTop:12 }}>
              <div style={{ width:40, height:4, borderRadius:2, background:C.outlineVar }}/>
            </div>
            <div style={{ padding:"16px 22px 32px", display:"flex", flexDirection:"column", gap:14 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div style={{ fontSize:18, fontWeight:800, color:C.onSurface }}>📢 Send Alert</div>
                <button onClick={() => setCompose(false)}
                  style={{ background:"none", border:"none", color:C.onSurfaceVar,
                    fontSize:20, cursor:"pointer", padding:4 }}>✕</button>
              </div>
              {/* Type picker */}
              <div>
                <div style={{ fontSize:12, color:C.onSurfaceVar, marginBottom:8 }}>Alert Type</div>
                <div style={{ display:"flex", gap:7 }}>
                  {["info","warning","critical","success"].map(t => {
                    const tc = ATC[t];
                    const icons = { info:"ℹ️", warning:"⚠️", critical:"🚨", success:"✅" };
                    return (
                      <button key={t} onClick={() => setNewMsg(m => ({ ...m, type:t }))}
                        style={{ flex:1, padding:"8px 4px", borderRadius:12, fontSize:11, fontWeight:700,
                          cursor:"pointer", textTransform:"capitalize",
                          background: newMsg.type===t ? tc.bg : "transparent",
                          color: newMsg.type===t ? tc.c : C.onSurfaceVar,
                          border:`1px solid ${newMsg.type===t ? tc.border : C.outlineVar}`,
                          transition:"all 0.2s" }}>{icons[t]}<br/>{t}</button>
                    );
                  })}
                </div>
              </div>
              {/* Title */}
              <div>
                <div style={{ fontSize:12, color:C.onSurfaceVar, marginBottom:6 }}>
                  Title <span style={{ color:C.error }}>*</span>
                </div>
                <input value={newMsg.title} onChange={e => setNewMsg(m => ({ ...m, title:e.target.value }))}
                  placeholder="Alert title…"
                  style={{ width:"100%", padding:"12px 14px", borderRadius:12, background:C.scHigh,
                    border:`1px solid ${C.outlineVar}`, color:C.onSurface, fontSize:14, outline:"none" }}/>
              </div>
              {/* Body */}
              <div>
                <div style={{ fontSize:12, color:C.onSurfaceVar, marginBottom:6 }}>Message</div>
                <textarea value={newMsg.body} onChange={e => setNewMsg(m => ({ ...m, body:e.target.value }))}
                  placeholder="Describe the alert…" rows={3}
                  style={{ width:"100%", padding:"12px 14px", borderRadius:12, background:C.scHigh,
                    border:`1px solid ${C.outlineVar}`, color:C.onSurface, fontSize:14,
                    outline:"none", resize:"none", lineHeight:1.6 }}/>
              </div>
              {/* Actions */}
              <div style={{ display:"flex", gap:10 }}>
                <button onClick={() => setCompose(false)}
                  style={{ flex:1, padding:"13px", borderRadius:14, fontSize:14, fontWeight:600,
                    cursor:"pointer", background:"transparent",
                    border:`1px solid ${C.outlineVar}`, color:C.onSurfaceVar }}>Cancel</button>
                <button onClick={sendAlert} disabled={!newMsg.title.trim() || sending}
                  style={{ flex:2, padding:"13px", borderRadius:14, fontSize:14, fontWeight:700,
                    cursor: !newMsg.title.trim() ? "not-allowed" : "pointer",
                    background: sending ? `${C.primaryCont}60` : C.primaryCont,
                    border:"none", color:C.onPrimary,
                    opacity: !newMsg.title.trim() ? 0.5 : 1, transition:"all 0.25s",
                    display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
                  {sending && <span style={{ animation:"kSpin 1s linear infinite" }}>⟳</span>}
                  {sending ? "Sending…" : "📢 Send Alert"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <div style={{ fontSize:22, fontWeight:800, color:C.onSurface }}>Alert Center</div>
          <div style={{ fontSize:13, color:C.onSurfaceVar, marginTop:3 }}>
            {unread > 0
              ? <><span style={{ color:C.error, fontWeight:700 }}>{unread} unread</span>{" · "}{alerts.length} total</>
              : `${alerts.length} alerts · all read`}
          </div>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          {unread > 0 && (
            <button onClick={markAllRead}
              style={{ padding:"7px 12px", borderRadius:999, fontSize:11, fontWeight:700,
                background:`${C.secondary}18`, border:`1px solid ${C.secondary}40`,
                color:C.secondary, cursor:"pointer" }}>✓ All Read</button>
          )}
          <button onClick={() => setCompose(true)}
            style={{ padding:"7px 16px", borderRadius:999, fontSize:11, fontWeight:700,
              background:C.primaryCont, border:"none", color:C.onPrimary, cursor:"pointer" }}>+ Send</button>
        </div>
      </div>

      {/* Filter chips */}
      <div style={{ display:"flex", gap:7, overflowX:"auto", paddingBottom:2 }}>
        {FILTERS.map(f => {
          const tc  = f==="All" ? null : ATC[f.toLowerCase()];
          const cnt = f==="All" ? alerts.length : alerts.filter(a => a.type===f.toLowerCase()).length;
          const active = filter===f;
          return (
            <button key={f} onClick={() => setFilter(f)}
              style={{ padding:"7px 14px", borderRadius:999, fontSize:12, fontWeight:600,
                cursor:"pointer", whiteSpace:"nowrap",
                background: active ? (tc ? tc.bg : `${C.primary}18`) : "transparent",
                color:       active ? (tc ? tc.c  : C.primary)       : C.onSurfaceVar,
                border:`1px solid ${active ? (tc ? tc.border : `${C.primary}40`) : C.outlineVar}`,
                transition:"all 0.2s" }}>
              {f}{cnt > 0 ? ` (${cnt})` : ""}
            </button>
          );
        })}
      </div>

      {/* List */}
      {visible.length === 0 ? (
        <div style={{ textAlign:"center", padding:"52px 0", color:C.onSurfaceVar }}>
          <div style={{ fontSize:40, marginBottom:12 }}>🎉</div>
          <div style={{ fontSize:15, fontWeight:600 }}>No alerts here</div>
          <div style={{ fontSize:13, marginTop:4 }}>This category is all clear</div>
        </div>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {visible.map(a => {
            const tc = ATC[a.type] || ATC.info;
            return (
              <div key={a.id}
                onClick={() => { if (!a.read) markRead(a.id); setSelected(a); }}
                style={{ ...glass({ padding:0, overflow:"hidden" }),
                  border:`1px solid ${!a.read ? tc.border : "transparent"}`,
                  cursor:"pointer", transition:"border 0.2s", position:"relative" }}>
                {!a.read && (
                  <div style={{ position:"absolute", left:0, top:0, bottom:0, width:3,
                    background:tc.c, borderRadius:"20px 0 0 20px" }}/>
                )}
                <div style={{ padding:"14px 16px", paddingLeft: !a.read ? 18 : 16,
                  display:"flex", gap:12, alignItems:"flex-start" }}>
                  <div style={{ width:42, height:42, borderRadius:13, background:tc.bg,
                    border:`1px solid ${tc.border}`, display:"flex", alignItems:"center",
                    justifyContent:"center", fontSize:20, flexShrink:0 }}>{a.icon}</div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:"flex", justifyContent:"space-between",
                      alignItems:"flex-start", gap:8, marginBottom:4 }}>
                      <div style={{ fontSize:14, fontWeight: a.read ? 600 : 700,
                        color: a.read ? C.onSurfaceVar : C.onSurface, lineHeight:1.3 }}>{a.title}</div>
                      <div style={{ fontSize:10, color:C.onSurfaceVar, flexShrink:0, marginTop:2 }}>{a.time}</div>
                    </div>
                    <div style={{ fontSize:12, color:C.onSurfaceVar, lineHeight:1.5,
                      overflow:"hidden", display:"-webkit-box",
                      WebkitLineClamp:2, WebkitBoxOrient:"vertical" }}>{a.body}</div>
                    <div style={{ marginTop:8, display:"flex", alignItems:"center", gap:6, flexWrap:"wrap" }}>
                      <Chip label={a.type} color={tc.c}/>
                      <span style={{ fontSize:10, color:C.onSurfaceVar }}>📍 {a.route}</span>
                      {!a.read && <span style={{ fontSize:10, color:C.error, fontWeight:700 }}>● UNREAD</span>}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
//  HOME SCREEN
// ══════════════════════════════════════════════════════════════════════
