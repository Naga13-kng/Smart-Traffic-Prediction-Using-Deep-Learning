// ─────────────────────────────────────────────────────────
//  LOGIN SCREEN
//  Handles: Sign In, Sign Up, Forgot Password
//  Features: field validation, show/hide password,
//            remember me, animated submit, demo hint
// ─────────────────────────────────────────────────────────

import { useState } from "react";
import { C, glass } from "../constants/theme";
import InputField from "../components/ui/InputField";
import SubmitBtn  from "../components/ui/SubmitBtn";

export default function LoginScreen({ onLogin }) {
  const [mode,       setMode]       = useState("login"); // login | signup | forgot
  const [form,       setForm]       = useState({ email:"", password:"", name:"", confirmPw:"" });
  const [errors,     setErrors]     = useState({});
  const [loading,    setLoading]    = useState(false);
  const [showPw,     setShowPw]     = useState(false);
  const [showCpw,    setShowCpw]    = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);

  const setField = (k, v) => { setForm(p => ({ ...p, [k]:v })); setErrors(p => ({ ...p, [k]:"" })); };

  function validate() {
    const e = {};
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = "Enter a valid email address";
    if (form.password.length < 6) e.password = "Password must be at least 6 characters";
    if (mode === "signup") {
      if (!form.name.trim()) e.name = "Full name is required";
      if (form.password !== form.confirmPw) e.confirmPw = "Passwords do not match";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit() {
    if (mode === "forgot") {
      if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) { setErrors({ email:"Enter a valid email" }); return; }
      setForgotSent(true); return;
    }
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); onLogin({ name: form.name || form.email.split("@")[0], email: form.email }); }, 1600);
  }

  const EyeBtn = ({ show, onToggle }) => (
    <button type="button" onClick={onToggle} style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", color:C.onSurfaceVar, cursor:"pointer", fontSize:17, padding:4, zIndex:2 }}>
      {show ? "🙈" : "👁"}
    </button>
  );

  return (
    <div style={{ width:"100%", minHeight:"100vh", background:C.bg, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"24px 20px", position:"relative", overflow:"hidden" }}>
      {/* Ambient glows */}
      <div style={{ position:"absolute", top:"-100px", left:"-80px", width:320, height:320, borderRadius:"50%", background:`${C.primary}0d`, filter:"blur(90px)", pointerEvents:"none" }}/>
      <div style={{ position:"absolute", bottom:"-80px", right:"-60px", width:280, height:280, borderRadius:"50%", background:`${C.secondary}0d`, filter:"blur(90px)", pointerEvents:"none" }}/>

      <div style={{ width:"100%", maxWidth:390, position:"relative", zIndex:1 }}>
        {/* Logo */}
        <div style={{ textAlign:"center", marginBottom:32 }}>
          <div style={{ width:72, height:72, borderRadius:24, background:`linear-gradient(135deg,${C.primaryCont},${C.secondaryCont})`, margin:"0 auto 16px", display:"flex", alignItems:"center", justifyContent:"center", fontSize:34, boxShadow:`0 0 36px ${C.primary}35` }}>📡</div>
          <div style={{ fontSize:26, fontWeight:900, color:C.primary, letterSpacing:"-0.02em" }}>UrbanAI Traffic</div>
          <div style={{ fontSize:13, color:C.onSurfaceVar, marginTop:5 }}>SmartFlow Predictor · CNN-LSTM v2.4</div>
        </div>

        <div style={{ ...glass({ padding:"26px 22px", borderRadius:28 }) }}>
          {/* Mode tabs */}
          {mode !== "forgot" && (
            <div style={{ display:"flex", background:C.scHigh, borderRadius:14, padding:4, marginBottom:22 }}>
              {[["login","Sign In"],["signup","Sign Up"]].map(([id,lbl]) => (
                <button key={id} onClick={() => { setMode(id); setErrors({}); setForm({ email:"", password:"", name:"", confirmPw:"" }); }}
                  style={{ flex:1, padding:"9px", borderRadius:10, fontSize:13, fontWeight:700, cursor:"pointer", border:"none", transition:"all 0.25s", background:mode===id ? C.primaryCont : "transparent", color:mode===id ? C.onPrimary : C.onSurfaceVar }}>{lbl}</button>
              ))}
            </div>
          )}

          {/* ── FORGOT PASSWORD ── */}
          {mode === "forgot" && !forgotSent && (
            <>
              <button onClick={() => { setMode("login"); setErrors({}); }} style={{ background:"none", border:"none", color:C.primary, fontSize:13, cursor:"pointer", fontWeight:700, marginBottom:16, padding:0 }}>← Back to Sign In</button>
              <div style={{ fontSize:19, fontWeight:800, color:C.onSurface, marginBottom:6 }}>Reset Password</div>
              <div style={{ fontSize:13, color:C.onSurfaceVar, marginBottom:20, lineHeight:1.6 }}>Enter your registered email to receive a reset link.</div>
              <InputField label="Email Address" type="email" value={form.email} onChange={v => setField("email", v)} error={errors.email} placeholder="you@example.com" icon="📧"/>
              <SubmitBtn loading={loading} label="Send Reset Link" onClick={handleSubmit}/>
            </>
          )}
          {mode === "forgot" && forgotSent && (
            <div style={{ textAlign:"center", padding:"16px 0 8px" }}>
              <div style={{ fontSize:48 }}>📬</div>
              <div style={{ fontSize:18, fontWeight:800, color:C.secondary, marginTop:14 }}>Check Your Inbox</div>
              <div style={{ fontSize:13, color:C.onSurfaceVar, marginTop:8, lineHeight:1.7 }}>Reset link sent to <strong style={{ color:C.primary }}>{form.email}</strong></div>
              <button onClick={() => { setMode("login"); setForgotSent(false); setForm(p => ({ ...p, email:"", password:"" })); }} style={{ marginTop:22, padding:"11px 32px", borderRadius:14, fontSize:14, fontWeight:700, background:C.primaryCont, border:"none", color:C.onPrimary, cursor:"pointer" }}>Back to Sign In</button>
            </div>
          )}

          {/* ── SIGN IN ── */}
          {mode === "login" && (<>
            <InputField label="Email Address" type="email" value={form.email} onChange={v => setField("email", v)} error={errors.email} placeholder="admin@urbanai.io" icon="📧"/>
            <div style={{ position:"relative" }}>
              <InputField label="Password" type={showPw ? "text" : "password"} value={form.password} onChange={v => setField("password", v)} error={errors.password} placeholder="••••••••" icon="🔒" extraRight={<EyeBtn show={showPw} onToggle={() => setShowPw(v => !v)}/>}/>
            </div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20, marginTop:-6 }}>
              <div style={{ display:"flex", alignItems:"center", gap:8, cursor:"pointer" }} onClick={() => setRememberMe(v => !v)}>
                <div style={{ width:20, height:20, borderRadius:6, flexShrink:0, transition:"all 0.2s", border:`2px solid ${rememberMe ? C.secondary : C.outlineVar}`, background:rememberMe ? `${C.secondary}25` : "transparent", display:"flex", alignItems:"center", justifyContent:"center" }}>
                  {rememberMe && <span style={{ fontSize:12, color:C.secondary }}>✓</span>}
                </div>
                <span style={{ fontSize:12, color:C.onSurfaceVar }}>Remember me</span>
              </div>
              <button onClick={() => { setMode("forgot"); setErrors({}); }} style={{ background:"none", border:"none", color:C.primary, fontSize:12, cursor:"pointer", fontWeight:600 }}>Forgot Password?</button>
            </div>
            <SubmitBtn loading={loading} label="Sign In to Dashboard" onClick={handleSubmit}/>
            <div style={{ marginTop:14, padding:"10px 14px", borderRadius:12, background:`${C.secondary}0e`, border:`1px solid ${C.secondary}22`, textAlign:"center" }}>
              <div style={{ fontSize:11, color:C.secondary, fontWeight:700, letterSpacing:"0.04em" }}>DEMO · any valid email + min 6-char password</div>
            </div>
          </>)}

          {/* ── SIGN UP ── */}
          {mode === "signup" && (<>
            <InputField label="Full Name" type="text" value={form.name} onChange={v => setField("name", v)} error={errors.name} placeholder="Alex Johnson" icon="👤"/>
            <InputField label="Email Address" type="email" value={form.email} onChange={v => setField("email", v)} error={errors.email} placeholder="you@example.com" icon="📧"/>
            <div style={{ position:"relative" }}>
              <InputField label="Password" type={showPw ? "text" : "password"} value={form.password} onChange={v => setField("password", v)} error={errors.password} placeholder="Min. 6 characters" icon="🔒" extraRight={<EyeBtn show={showPw} onToggle={() => setShowPw(v => !v)}/>}/>
            </div>
            <div style={{ position:"relative" }}>
              <InputField label="Confirm Password" type={showCpw ? "text" : "password"} value={form.confirmPw} onChange={v => setField("confirmPw", v)} error={errors.confirmPw} placeholder="Repeat password" icon="🔑" extraRight={<EyeBtn show={showCpw} onToggle={() => setShowCpw(v => !v)}/>}/>
            </div>
            <SubmitBtn loading={loading} label="Create Account" onClick={handleSubmit}/>
          </>)}
        </div>

        <div style={{ textAlign:"center", marginTop:18, fontSize:11, color:C.outlineVar }}>
          Protected by UrbanAI Security · v2.4.1
        </div>
      </div>
    </div>
  );
}
