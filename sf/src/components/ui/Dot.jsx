// Animated pulsing status dot
import { C } from "../../constants/theme";
export default function Dot({ color = C.secondary, size = 8 }) {
  return (
    <span style={{
      width: size, height: size, borderRadius: "50%",
      background: color, display: "inline-block", flexShrink: 0,
      animation: "kPulse 2s ease-in-out infinite",
    }}/>
  );
}
