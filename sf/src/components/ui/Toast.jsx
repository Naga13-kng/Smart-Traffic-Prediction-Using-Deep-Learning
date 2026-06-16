// Auto-dismissing notification toast
import { useEffect } from "react";
import { C } from "../../constants/theme";
export default function Toast({ msg, color = C.secondary, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  return (
    <div onClick={onClose} style={{
      position: "fixed", top: 72, left: "50%",
      transform: "translateX(-50%)", zIndex: 900,
      background: C.scHighest, border: `1px solid ${color}50`,
      borderRadius: 14, padding: "10px 22px",
      color: C.onSurface, fontSize: 13, fontWeight: 600,
      whiteSpace: "nowrap", boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
      animation: "kSlideDown 0.3s ease", cursor: "pointer",
    }}>{msg}</div>
  );
}
