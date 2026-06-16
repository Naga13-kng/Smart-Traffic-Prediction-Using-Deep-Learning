// ─────────────────────────────────────────────────────────
//  DESIGN TOKENS  ·  Kinetic Intelligence System
//  All screens import from here — single source of truth
// ─────────────────────────────────────────────────────────

export const C = {
  bg:           "#10131b",
  surface:      "#10131b",
  scLowest:     "#0b0e15",
  scLow:        "#181c23",
  sc:           "#1c2027",
  scHigh:       "#262a32",
  scHighest:    "#31353d",
  onSurface:    "#e0e2ed",
  onSurfaceVar: "#c0c6d6",
  outline:      "#8b91a0",
  outlineVar:   "#414754",
  primary:      "#aac7ff",
  onPrimary:    "#003064",
  primaryCont:  "#3e90ff",
  secondary:    "#41e4c0",
  onSecondary:  "#00382d",
  secondaryCont:"#00c7a5",
  tertiary:     "#ffb868",
  onTertiary:   "#482900",
  error:        "#ffb4ab",
  onError:      "#690005",
};

export const ATC = {
  critical: { c:C.error,     bg:`${C.error}18`,     border:`${C.error}40`     },
  warning:  { c:C.tertiary,  bg:`${C.tertiary}18`,  border:`${C.tertiary}40`  },
  info:     { c:C.primary,   bg:`${C.primary}18`,   border:`${C.primary}40`   },
  success:  { c:C.secondary, bg:`${C.secondary}18`, border:`${C.secondary}40` },
};

export const glass = (overrides = {}) => ({
  background:           "rgba(28,32,39,0.82)",
  backdropFilter:       "blur(20px)",
  WebkitBackdropFilter: "blur(20px)",
  border:               "1px solid rgba(170,199,255,0.09)",
  borderRadius:         20,
  ...overrides,
});

export const GLOBAL_CSS = `
  @keyframes kPulse     { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.45;transform:scale(1.35)} }
  @keyframes kSlideDown { from{opacity:0;transform:translateX(-50%) translateY(-14px)} to{opacity:1;transform:translateX(-50%) translateY(0)} }
  @keyframes kSlideRight{ from{transform:translateX(-100%)} to{transform:translateX(0)} }
  @keyframes kSlideUp   { from{opacity:0;transform:translateY(64px)} to{opacity:1;transform:translateY(0)} }
  @keyframes kSpin      { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
  * { box-sizing:border-box; -webkit-tap-highlight-color:transparent; }
  button,input,textarea { font-family:inherit; }
  ::-webkit-scrollbar { width:4px; }
  ::-webkit-scrollbar-track { background:transparent; }
  ::-webkit-scrollbar-thumb { background:#414754; border-radius:4px; }
  body { margin:0; }
`;
