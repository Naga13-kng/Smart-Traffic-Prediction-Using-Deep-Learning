// Full-width animated submit button with loading spinner
import { C } from "../../constants/theme";
export default function SubmitBtn({ loading, label, onClick }) {
  return (
    <button onClick={onClick} disabled={loading} style={{
      width: "100%", padding: "14px", borderRadius: 14,
      fontSize: 15, fontWeight: 800,
      cursor: loading ? "not-allowed" : "pointer",
      background: loading ? `${C.primaryCont}60` : C.primaryCont,
      border: "none", color: C.onPrimary, transition: "all 0.25s",
      display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
    }}>
      {loading && <span style={{ display: "inline-block", animation: "kSpin 1s linear infinite" }}>⟳</span>}
      {loading ? "Authenticating…" : label}
    </button>
  );
}
