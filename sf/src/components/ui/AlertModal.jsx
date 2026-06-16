// Alert detail bottom sheet — full body, mark read, dismiss actions
import { C, ATC, glass } from "../../constants/theme";
import Chip from "./Chip";
export default function AlertModal({ alert, onClose, onMarkRead, onDelete }) {
  const tc = ATC[alert.type] || ATC.info;
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 600,
      display: "flex", alignItems: "flex-end", justifyContent: "center",
      background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)",
    }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{
        ...glass({ borderRadius: "28px 28px 0 0", padding: 0 }),
        width: "100%", maxWidth: 430,
        animation: "kSlideUp 0.32s cubic-bezier(0.32,0.72,0,1)", overflow: "hidden",
      }}>
        {/* Handle */}
        <div style={{ display: "flex", justifyContent: "center", paddingTop: 12, paddingBottom: 4 }}>
          <div style={{ width: 40, height: 4, borderRadius: 2, background: C.outlineVar }}/>
        </div>
        {/* Color header */}
        <div style={{ background: tc.bg, borderBottom: `1px solid ${tc.border}`, padding: "16px 22px", display: "flex", alignItems: "flex-start", gap: 14 }}>
          <div style={{ width: 52, height: 52, borderRadius: 16, background: tc.bg, border: `1.5px solid ${tc.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, flexShrink: 0 }}>{alert.icon}</div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <Chip label={alert.type} color={tc.c}/>
              {!alert.read && <Chip label="NEW" color={C.error}/>}
            </div>
            <div style={{ fontSize: 17, fontWeight: 800, color: C.onSurface, lineHeight: 1.3 }}>{alert.title}</div>
            <div style={{ fontSize: 12, color: C.onSurfaceVar, marginTop: 5 }}>📍 {alert.route} · {alert.time}</div>
          </div>
        </div>
        {/* Body + actions */}
        <div style={{ padding: "20px 22px 30px" }}>
          <div style={{ fontSize: 15, color: C.onSurface, lineHeight: 1.75, marginBottom: 22 }}>{alert.body}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {!alert.read && (
              <button onClick={() => { onMarkRead(alert.id); onClose(); }} style={{ padding: "13px", borderRadius: 14, fontSize: 14, fontWeight: 700, cursor: "pointer", background: `${tc.c}22`, border: `1px solid ${tc.border}`, color: tc.c }}>✓ Mark as Read</button>
            )}
            <button onClick={() => { onDelete(alert.id); onClose(); }} style={{ padding: "13px", borderRadius: 14, fontSize: 14, fontWeight: 600, cursor: "pointer", background: "transparent", border: `1px solid ${C.outlineVar}`, color: C.onSurfaceVar }}>🗑 Dismiss Alert</button>
            <button onClick={onClose} style={{ padding: "13px", borderRadius: 14, fontSize: 14, fontWeight: 600, cursor: "pointer", background: C.scHigh, border: "none", color: C.onSurface }}>Close</button>
          </div>
        </div>
      </div>
    </div>
  );
}
