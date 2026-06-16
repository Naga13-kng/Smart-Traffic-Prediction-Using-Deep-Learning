// Reusable form input with label, icon, error state, focus highlight
import { useState } from "react";
import { C } from "../../constants/theme";
export default function InputField({ label, type, value, onChange, error, placeholder, icon, extraRight }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 12, color: C.onSurfaceVar, fontWeight: 600, marginBottom: 6 }}>{label}</div>
      <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
        <span style={{ position: "absolute", left: 13, fontSize: 16, pointerEvents: "none", zIndex: 1 }}>{icon}</span>
        <input
          type={type} value={value}
          onChange={e => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          style={{
            width: "100%", padding: "12px 14px 12px 42px",
            paddingRight: extraRight ? 44 : 14,
            borderRadius: 12, background: C.scHigh,
            border: `1.5px solid ${error ? C.error : focused ? C.primary : C.outlineVar}`,
            color: C.onSurface, fontSize: 14, outline: "none",
            transition: "border-color 0.2s",
          }}
        />
        {extraRight}
      </div>
      {error && <div style={{ fontSize: 11, color: C.error, marginTop: 5 }}>⚠ {error}</div>}
    </div>
  );
}
