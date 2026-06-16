// Custom confirm dialog (replaces window.confirm — works in sandbox)
import { C, glass } from "../../constants/theme";
export default function ConfirmDialog({
  title, body,
  confirmLabel = "Confirm", cancelLabel = "Cancel",
  confirmColor = C.error,
  onConfirm, onCancel,
}) {
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 800,
      display: "flex", alignItems: "center", justifyContent: "center",
      background: "rgba(0,0,0,0.72)", backdropFilter: "blur(8px)",
    }}>
      <div style={{ ...glass({ borderRadius: 24, padding: "28px 24px" }), width: "85%", maxWidth: 340 }}>
        <div style={{ fontSize: 18, fontWeight: 800, color: C.onSurface, marginBottom: 8 }}>{title}</div>
        <div style={{ fontSize: 14, color: C.onSurfaceVar, lineHeight: 1.6, marginBottom: 22 }}>{body}</div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onCancel} style={{
            flex: 1, padding: "12px", borderRadius: 14, fontSize: 14, fontWeight: 600,
            cursor: "pointer", background: "transparent",
            border: `1px solid ${C.outlineVar}`, color: C.onSurfaceVar,
          }}>{cancelLabel}</button>
          <button onClick={onConfirm} style={{
            flex: 1, padding: "12px", borderRadius: 14, fontSize: 14, fontWeight: 700,
            cursor: "pointer", background: `${confirmColor}22`,
            border: `1px solid ${confirmColor}60`, color: confirmColor,
          }}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
