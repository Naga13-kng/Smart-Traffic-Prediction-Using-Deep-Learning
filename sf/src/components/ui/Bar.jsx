// Animated progress bar (used for density, confidence, weights)
import { useState, useEffect } from "react";
import { C } from "../../constants/theme";
export default function Bar({ value, color = C.tertiary, animated = false }) {
  const [w, setW] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setW(value), animated ? 150 : 0);
    return () => clearTimeout(t);
  }, [value, animated]);
  return (
    <div style={{ height: 6, borderRadius: 3, background: C.scHigh, marginTop: 5 }}>
      <div style={{
        height: "100%", borderRadius: 3, width: `${w}%`,
        background: color, boxShadow: `0 0 8px ${color}44`,
        transition: "width 0.9s ease",
      }}/>
    </div>
  );
}
