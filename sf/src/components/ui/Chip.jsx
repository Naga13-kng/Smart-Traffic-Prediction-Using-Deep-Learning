// Status label chip (used everywhere for badges, forecasts, types)
import { C } from "../../constants/theme";
export default function Chip({ label, color = C.secondary, bg }) {
  return (
    <span style={{
      fontSize: 10, fontWeight: 700, letterSpacing: "0.08em",
      textTransform: "uppercase", color,
      background: bg || `${color}20`,
      border: `1px solid ${color}40`,
      borderRadius: 999, padding: "3px 10px",
    }}>{label}</span>
  );
}
