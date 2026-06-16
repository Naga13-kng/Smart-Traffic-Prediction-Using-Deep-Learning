// ─────────────────────────────────────────────────────────
//  MAP SCREEN
//  Features: Real OpenStreetMap (Leaflet) light tiles,
//            Nominatim live place search, heatmap/camera/
//            incident overlays, layer toggles, report modal,
//            sector detail sheet, Google Maps-style place card
// ─────────────────────────────────────────────────────────

import { useState, useEffect, useRef, useCallback } from "react";
import { C, ATC, glass } from "../constants/theme";
import { MAP_OVERLAY } from "../constants/data";
import Dot  from "../components/ui/Dot";
import Bar  from "../components/ui/Bar";
import Chip from "../components/ui/Chip";

export default function MapScreen({ data }) {
  const [filter,       setFilter]       = useState("All");
  const [sheetOpen,    setSheetOpen]    = useState(false);
  const [activeSector, setActiveSector] = useState(0);
  const [reportOpen,   setReportOpen]   = useState(false);
  const [reportSent,   setReportSent]   = useState(false);
  const [layers,       setLayers]       = useState({ heatmap:true, cameras:true, incidents:true });
  const [layerMenu,    setLayerMenu]    = useState(false);
  const [search,       setSearch]       = useState("");
  const [results,      setResults]      = useState([]);
  const [searching,    setSearching]    = useState(false);
  const [placeDetail,  setPlaceDetail]  = useState(null); // selected place card

  // Leaflet refs
  const mapDivRef   = useRef(null);
  const leafletRef  = useRef(null);
  const hlayerRef   = useRef([]);
  const pinRef      = useRef(null);
  const searchTimer = useRef(null);

  const FILTERS = ["All","Congestion","Incidents","Cameras"];
  const sector  = data.mapSectors[activeSector];
  const fc      = sector.forecast==="Improving" ? C.secondary : sector.forecast==="Stable" ? C.primary : C.error;

  // Real-world overlay positions (Manhattan)
  const CAM_LATLNG = [
    [40.7580,-73.9855],[40.7489,-73.9680],[40.7614,-73.9776],
    [40.7431,-74.0059],[40.7282,-73.9942],[40.7195,-74.0013],[40.7668,-73.9863],
  ];
  const INC_LATLNG = [
    { ll:[40.7549,-73.9840], c:C.error,    r:900 },
    { ll:[40.7061,-73.9969], c:C.tertiary, r:700 },
  ];
  const HEAT_LATLNG = [
    { ll:[40.7128,-74.0060], c:C.error,    r:1800 },
    { ll:[40.7549,-73.9840], c:C.secondary,r:2200 },
    { ll:[40.7282,-73.7949], c:C.error,    r:1400 },
  ];

  // ── Init Leaflet with standard light OSM tiles (like Google Maps) ──
  useEffect(() => {
    if (leafletRef.current) return;
    const linkEl = document.createElement("link");
    linkEl.rel = "stylesheet";
    linkEl.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
    document.head.appendChild(linkEl);

    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
    script.onload = () => {
      if (!mapDivRef.current || leafletRef.current) return;
      const L = window.L;
      const map = L.map(mapDivRef.current, {
        center: [40.7300, -73.9950], zoom: 13,
        zoomControl: false, attributionControl: false,
      });

      // ── Standard OpenStreetMap light tiles (matches Google Maps look) ──
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        subdomains: "abc", maxZoom: 20,
        attribution: "© OpenStreetMap contributors",
      }).addTo(map);

      L.control.zoom({ position: "bottomright" }).addTo(map);
      L.control.attribution({ position: "bottomright", prefix: "" }).addTo(map);

      // User location blue dot (exactly like Google Maps)
      const userIcon = L.divIcon({
        html: `<div style="position:relative;width:22px;height:22px;">
          <div style="position:absolute;inset:0;border-radius:50%;background:#4285F4;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.35);"></div>
          <div style="position:absolute;inset:-8px;border-radius:50%;background:rgba(66,133,244,0.18);"></div>
        </div>`,
        iconSize: [22,22], iconAnchor: [11,11], className: "",
      });
      L.marker([40.7300,-73.9950], { icon: userIcon }).addTo(map);

      leafletRef.current = map;
    };
    document.head.appendChild(script);
  }, []);

  // ── Sync overlay layers onto map ──
  useEffect(() => {
    if (!leafletRef.current || !window.L) return;
    const L = window.L;
    const map = leafletRef.current;
    hlayerRef.current.forEach(l => l.remove());
    hlayerRef.current = [];

    if (layers.heatmap && (filter==="All" || filter==="Congestion")) {
      HEAT_LATLNG.forEach(({ ll, c, r }) => {
        const circle = L.circle(ll, { radius:r, color:c, weight:0, fillColor:c, fillOpacity:0.22 }).addTo(map);
        hlayerRef.current.push(circle);
      });
    }
    if (layers.cameras && (filter==="All" || filter==="Cameras")) {
      CAM_LATLNG.forEach(ll => {
        const icon = L.divIcon({
          html: `<div style="width:12px;height:12px;border-radius:50%;background:#4285F4;border:2px solid #fff;box-shadow:0 1px 5px rgba(0,0,0,0.4);"></div>`,
          iconSize:[12,12], iconAnchor:[6,6], className:"",
        });
        const m = L.marker(ll, { icon }).addTo(map)
          .bindTooltip(`<b style="font-size:12px">📷 Camera Node</b><br><span style="font-size:11px;color:#555">Traffic monitoring active</span>`, { direction:"top", offset:[0,-8] });
        hlayerRef.current.push(m);
      });
    }
    if (layers.incidents && (filter==="All" || filter==="Incidents")) {
      INC_LATLNG.forEach(({ ll, c, r }) => {
        const icon = L.divIcon({
          html: `<div style="width:22px;height:22px;border-radius:50%;background:${c};border:2px solid #fff;display:flex;align-items:center;justify-content:center;font-size:11px;box-shadow:0 2px 8px ${c}80;">⚠</div>`,
          iconSize:[22,22], iconAnchor:[11,11], className:"",
        });
        const m = L.marker(ll, { icon }).addTo(map)
          .bindTooltip(`<b style="font-size:12px">⚠️ Active Incident</b><br><span style="font-size:11px;color:#555">Emergency services en route</span>`, { direction:"top", offset:[0,-10] });
        const ring = L.circle(ll, { radius:r, color:c, weight:2, fillOpacity:0.08, dashArray:"5 4" }).addTo(map);
        hlayerRef.current.push(m, ring);
      });
    }
  }, [layers, filter]);

  // ── Nominatim place search (real OpenStreetMap geocoding) ──
  const doSearch = useCallback(async (q) => {
    if (!q || q.length < 2) { setResults([]); return; }
    setSearching(true);
    try {
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=5&addressdetails=1`;
      const res = await fetch(url, { headers:{ "Accept-Language":"en" } });
      const data = await res.json();
      setResults(data);
    } catch(e) { setResults([]); }
    setSearching(false);
  }, []);

  const onSearchChange = (val) => {
    setSearch(val);
    clearTimeout(searchTimer.current);
    if (val.length < 2) { setResults([]); return; }
    searchTimer.current = setTimeout(() => doSearch(val), 400);
  };

  // ── Fly to a Nominatim result and show detail card ──
  const selectPlace = (place) => {
    setSearch(place.display_name.split(",")[0]);
    setResults([]);
    const lat = parseFloat(place.lat);
    const lon = parseFloat(place.lon);
    if (!leafletRef.current || !window.L) return;
    const L = window.L;
    const map = leafletRef.current;
    map.flyTo([lat, lon], 15, { duration: 1.4, easeLinearity: 0.25 });

    // Remove old pin
    if (pinRef.current) { pinRef.current.remove(); pinRef.current = null; }

    // Red Google-Maps-style drop pin
    const pinIcon = L.divIcon({
      html: `<div style="display:flex;flex-direction:column;align-items:center;">
        <div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:#EA4335;transform:rotate(-45deg);border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.4);"></div>
        <div style="width:6px;height:6px;border-radius:50%;background:#EA4335;margin-top:2px;box-shadow:0 2px 4px rgba(0,0,0,0.3);"></div>
      </div>`,
      iconSize:[28,36], iconAnchor:[14,36], className:"",
    });
    pinRef.current = L.marker([lat, lon], { icon: pinIcon }).addTo(map);

    // Build place detail card data
    const addr = place.address || {};
    const typeLabel = place.type || place.class || "place";
    setPlaceDetail({
      name:    place.display_name.split(",")[0],
      full:    place.display_name,
      type:    typeLabel,
      city:    addr.city || addr.town || addr.village || addr.county || "",
      state:   addr.state || "",
      country: addr.country || "",
      lat, lon,
      osm_type: place.osm_type,
      // Simulated traffic data for the area
      trafficStatus: ["Light","Moderate","Heavy"][Math.floor(Math.random()*3)],
      avgSpeed:      Math.floor(Math.random()*40+20),
      incidents:     Math.floor(Math.random()*5),
      sensors:       Math.floor(Math.random()*80+20),
    });
  };

  // Cleanup
  useEffect(() => () => {
    if (leafletRef.current) { leafletRef.current.remove(); leafletRef.current = null; }
  }, []);

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
      {/* Light OSM map CSS — matches Google Maps style */}
      <style>{`.leaflet-control-zoom{border:none!important}.leaflet-control-zoom a{background:#fff!important;color:#333!important;border:1px solid #ddd!important;border-radius:8px!important;margin-bottom:4px!important;font-size:16px!important;line-height:30px!important;box-shadow:0 2px 6px rgba(0,0,0,0.2)!important}.leaflet-control-zoom a:hover{background:#f5f5f5!important}.leaflet-control-attribution{background:rgba(255,255,255,0.75)!important;color:#555!important;font-size:9px!important}.leaflet-tooltip{border-radius:8px!important;border:1px solid #ddd!important;font-family:sans-serif!important;box-shadow:0 2px 8px rgba(0,0,0,0.15)!important}`}</style>

      {/* Filter row */}
      <div style={{ display:"flex", gap:8 }}>
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{ padding:"6px 14px", borderRadius:999, fontSize:12, fontWeight:600,
              cursor:"pointer", transition:"all 0.2s",
              background: filter===f ? C.primaryCont : "transparent",
              color:       filter===f ? C.onPrimary  : C.onSurfaceVar,
              border:`1px solid ${filter===f ? C.primaryCont : C.outlineVar}` }}>{f}</button>
        ))}
      </div>

      {/* Map */}
      <div style={{ position:"relative", borderRadius:20, overflow:"hidden", height:300,
        background:C.scLow, border:`1px solid ${C.outlineVar}30` }}>

        {/* Real Leaflet map */}
        <div ref={mapDivRef} style={{ width:"100%", height:"100%", position:"absolute", top:0, left:0 }}/>

        {/* Google-Maps-style search bar with real Nominatim geocoding */}
        <div style={{ position:"absolute", top:10, left:10, right:64, zIndex:20 }}>
          <div style={{ background:"#fff", borderRadius:999, padding:"8px 14px",
            display:"flex", alignItems:"center", gap:8,
            boxShadow:"0 2px 12px rgba(0,0,0,0.22)", border:"1px solid #e0e0e0" }}>
            <span style={{ fontSize:18 }}>🔍</span>
            <input value={search}
              onChange={e => onSearchChange(e.target.value)}
              placeholder="Search city, road, town…"
              style={{ background:"none", border:"none", outline:"none",
                color:"#222", fontSize:14, flex:1, fontWeight:500 }}/>
            {searching && <span style={{ fontSize:13, color:"#999", animation:"kPulse 1s infinite" }}>…</span>}
            {search && !searching && (
              <button onClick={() => { setSearch(""); setResults([]); setPlaceDetail(null);
                if(pinRef.current){ pinRef.current.remove(); pinRef.current=null; } }}
                style={{ background:"none", border:"none", color:"#999", cursor:"pointer", fontSize:18, lineHeight:1 }}>✕</button>
            )}
          </div>
          {/* Nominatim results dropdown */}
          {results.length > 0 && (
            <div style={{ background:"#fff", borderRadius:14, marginTop:6, padding:6,
              boxShadow:"0 4px 20px rgba(0,0,0,0.18)", border:"1px solid #e8e8e8",
              maxHeight:220, overflowY:"auto" }}>
              {results.map((r, i) => {
                const name  = r.display_name.split(",")[0];
                const extra = r.display_name.split(",").slice(1,3).join(",").trim();
                return (
                  <button key={i} onClick={() => selectPlace(r)}
                    style={{ background:"none", border:"none", color:"#222", fontSize:13,
                      padding:"10px 12px", borderRadius:10, textAlign:"left",
                      cursor:"pointer", display:"block", width:"100%",
                      borderBottom: i < results.length-1 ? "1px solid #f0f0f0" : "none" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                      <span style={{ fontSize:18, flexShrink:0 }}>📍</span>
                      <div>
                        <div style={{ fontWeight:600, color:"#111" }}>{name}</div>
                        <div style={{ fontSize:11, color:"#777", marginTop:1 }}>{extra}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Place detail card — appears at bottom of map like Google Maps */}
        {placeDetail && (
          <div style={{ position:"absolute", bottom:0, left:0, right:0, zIndex:25,
            background:"#fff", borderRadius:"16px 16px 0 0",
            boxShadow:"0 -4px 24px rgba(0,0,0,0.18)",
            padding:"12px 16px 16px", animation:"kPulse 0s" }}>
            {/* Drag handle */}
            <div style={{ display:"flex", justifyContent:"center", marginBottom:10 }}>
              <div style={{ width:36, height:4, borderRadius:2, background:"#ddd" }}/>
            </div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:20, fontWeight:800, color:"#111", marginBottom:2 }}>{placeDetail.name}</div>
                <div style={{ fontSize:12, color:"#777", textTransform:"capitalize" }}>{placeDetail.type.replace(/_/g," ")}</div>
                <div style={{ fontSize:12, color:"#555", marginTop:2 }}>{[placeDetail.city, placeDetail.state, placeDetail.country].filter(Boolean).join(", ")}</div>
              </div>
              <div style={{ display:"flex", flexDirection:"column", alignItems:"center", flexShrink:0, gap:2 }}>
                <div style={{ fontSize:11, color:"#777" }}>31°</div>
                <div style={{ display:"flex", alignItems:"center", gap:4 }}>
                  <div style={{ width:8, height:8, borderRadius:"50%",
                    background: placeDetail.trafficStatus==="Heavy" ? C.error : placeDetail.trafficStatus==="Moderate" ? C.tertiary : C.secondary }}/>
                  <span style={{ fontSize:10, color:"#555" }}>NAQI</span>
                </div>
              </div>
            </div>
            {/* Traffic stats row */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr", gap:8, marginBottom:12 }}>
              {[
                { icon:"🚦", label:"Traffic",  value:placeDetail.trafficStatus, color: placeDetail.trafficStatus==="Heavy"?C.error:placeDetail.trafficStatus==="Moderate"?C.tertiary:C.secondary },
                { icon:"⚡", label:"Avg Speed", value:`${placeDetail.avgSpeed}mph`, color:"#333" },
                { icon:"⚠️", label:"Incidents", value:placeDetail.incidents,         color:placeDetail.incidents>2?C.error:C.tertiary },
                { icon:"📡", label:"Sensors",   value:placeDetail.sensors,            color:"#333" },
              ].map((s,i)=>(
                <div key={i} style={{ background:"#f7f7f7", borderRadius:12, padding:"8px 10px", textAlign:"center" }}>
                  <div style={{ fontSize:16 }}>{s.icon}</div>
                  <div style={{ fontSize:14, fontWeight:800, color:s.color, marginTop:2 }}>{s.value}</div>
                  <div style={{ fontSize:10, color:"#888" }}>{s.label}</div>
                </div>
              ))}
            </div>
            {/* Coords */}
            <div style={{ fontSize:11, color:"#aaa", marginBottom:10 }}>
              📌 {placeDetail.lat.toFixed(5)}, {placeDetail.lon.toFixed(5)}
            </div>
            {/* Action buttons */}
            <div style={{ display:"flex", gap:8 }}>
              <button style={{ flex:1, padding:"10px", borderRadius:12, fontSize:13, fontWeight:700,
                background:C.primaryCont, border:"none", color:C.onPrimary, cursor:"pointer" }}>
                Directions
              </button>
              <button onClick={()=>setPlaceDetail(null)}
                style={{ flex:1, padding:"10px", borderRadius:12, fontSize:13, fontWeight:600,
                  background:"#f0f0f0", border:"none", color:"#444", cursor:"pointer" }}>
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* FABs */}
        <div style={{ position:"absolute", right:10, top:"50%", transform:"translateY(-50%)",
          display:"flex", flexDirection:"column", gap:10, zIndex:20 }}>
          <button onClick={() => { if(leafletRef.current) leafletRef.current.flyTo([40.7300,-73.9950],13,{duration:1}); }}
            style={{ width:44, height:44, borderRadius:"50%", ...glass(),
              border:`1px solid ${C.outlineVar}40`, fontSize:18, cursor:"pointer",
              display:"flex", alignItems:"center", justifyContent:"center" }}>📍</button>
          <button onClick={() => setReportOpen(true)}
            style={{ width:44, height:44, borderRadius:"50%", ...glass(),
              border:`1px solid ${C.error}40`, fontSize:18, cursor:"pointer",
              display:"flex", alignItems:"center", justifyContent:"center" }}>⚠️</button>
          <button onClick={() => setLayerMenu(v => !v)}
            style={{ width:44, height:44, borderRadius:"50%",
              background:`${C.secondaryCont}30`, border:`1px solid ${C.secondary}40`,
              fontSize:18, cursor:"pointer",
              display:"flex", alignItems:"center", justifyContent:"center" }}>🗂</button>
        </div>

        {/* Layer menu */}
        {layerMenu && (
          <div style={{ position:"absolute", right:62, top:"50%", transform:"translateY(-50%)",
            ...glass({ borderRadius:14, padding:14 }), zIndex:30, minWidth:160 }}>
            <div style={{ fontSize:11, color:C.onSurfaceVar, fontWeight:700,
              letterSpacing:"0.08em", textTransform:"uppercase", marginBottom:10 }}>Map Layers</div>
            {Object.entries(layers).map(([k, v]) => (
              <div key={k} style={{ display:"flex", justifyContent:"space-between",
                alignItems:"center", padding:"7px 0", borderBottom:`1px solid ${C.outlineVar}20` }}>
                <span style={{ fontSize:13, color:C.onSurface, textTransform:"capitalize" }}>{k}</span>
                <div onClick={() => setLayers(l => ({ ...l, [k]:!v }))}
                  style={{ width:38, height:21, borderRadius:11,
                    background: v ? C.secondary : C.outlineVar,
                    cursor:"pointer", position:"relative", transition:"background 0.25s" }}>
                  <div style={{ position:"absolute", top:2.5, left: v ? 19 : 2.5,
                    width:16, height:16, borderRadius:"50%", background:"white",
                    transition:"left 0.25s", boxShadow:"0 1px 4px rgba(0,0,0,0.3)" }}/>
                </div>
              </div>
            ))}
            <button onClick={() => setLayerMenu(false)}
              style={{ marginTop:10, width:"100%", padding:"7px", borderRadius:10,
                background:C.scHigh, border:"none", color:C.onSurfaceVar,
                fontSize:12, cursor:"pointer" }}>Done</button>
          </div>
        )}

        {/* Status chips */}
        <div style={{ position:"absolute", bottom:10, left:10, display:"flex", gap:6, flexWrap:"wrap" }}>
          <Chip label={`Cams: ${Math.floor(data.sensors/3)} Active`} color={C.onSurface} bg="rgba(20,24,32,0.88)"/>
          <Chip label="Grid Optimizing" color={C.secondary}/>
        </div>
      </div>

      {/* Report modal */}
      {reportOpen && (
        <div style={{ position:"fixed", inset:0, zIndex:400,
          display:"flex", alignItems:"center", justifyContent:"center",
          background:"rgba(0,0,0,0.72)", backdropFilter:"blur(6px)" }}>
          <div style={{ ...glass({ borderRadius:24, padding:24 }), width:"85%", maxWidth:340 }}>
            <div style={{ fontSize:18, fontWeight:800, color:C.onSurface, marginBottom:6 }}>Report Incident</div>
            <div style={{ fontSize:13, color:C.onSurfaceVar, marginBottom:16 }}>
              Submit a live incident to the monitoring network
            </div>
            {!reportSent ? (
              <>
                {[["🚗","Accident"],["🚧","Road Obstruction"],["🌊","Flooding"],["👷","Construction"],["❗","Other"]].map(([ic, lbl], i) => (
                  <button key={i}
                    onClick={() => { setReportSent(true); setTimeout(() => { setReportOpen(false); setReportSent(false); }, 2200); }}
                    style={{ display:"block", width:"100%", padding:"11px 14px", borderRadius:12,
                      marginBottom:8, background:C.scHigh, border:`1px solid ${C.outlineVar}`,
                      color:C.onSurface, fontSize:13, fontWeight:600, cursor:"pointer", textAlign:"left" }}>
                    {ic} {lbl}
                  </button>
                ))}
                <button onClick={() => setReportOpen(false)}
                  style={{ width:"100%", padding:"11px", borderRadius:12, background:"transparent",
                    border:`1px solid ${C.outlineVar}`, color:C.onSurfaceVar,
                    fontSize:13, cursor:"pointer", marginTop:4 }}>Cancel</button>
              </>
            ) : (
              <div style={{ textAlign:"center", padding:"16px 0 8px" }}>
                <div style={{ fontSize:44 }}>✅</div>
                <div style={{ fontSize:16, fontWeight:700, color:C.secondary, marginTop:10 }}>Incident Reported!</div>
                <div style={{ fontSize:13, color:C.onSurfaceVar, marginTop:5 }}>Authorities notified in real-time</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sector tabs */}
      <div style={{ display:"flex", gap:8 }}>
        {data.mapSectors.map((s, i) => (
          <button key={i} onClick={() => { setActiveSector(i); setSheetOpen(true); }}
            style={{ flex:1, padding:"8px 4px", borderRadius:12, fontSize:11, fontWeight:600,
              cursor:"pointer", transition:"all 0.2s",
              background: activeSector===i ? `${C.primary}20` : "transparent",
              color:       activeSector===i ? C.primary        : C.onSurfaceVar,
              border:`1px solid ${activeSector===i ? C.primary : C.outlineVar}` }}>
            {s.name.split(" ")[0]}
          </button>
        ))}
      </div>

      {/* Detail sheet */}
      <div style={{ ...glass(), borderRadius:20, overflow:"hidden",
        maxHeight: sheetOpen ? 480 : 76, transition:"max-height 0.4s ease" }}>
        <div onClick={() => setSheetOpen(v => !v)}
          style={{ padding:"14px 20px", display:"flex", justifyContent:"space-between",
            alignItems:"center", cursor:"pointer", borderBottom:`1px solid ${C.outlineVar}20` }}>
          <div>
            <div style={{ fontSize:16, fontWeight:700, color:C.primary }}>{sector.name}</div>
            <div style={{ fontSize:12, color:C.onSurfaceVar, display:"flex", alignItems:"center", gap:6 }}>
              <Dot size={6} color={C.secondary}/> Live · Sector 4G-Alpha
            </div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <Chip label={`${sector.accuracy}% Acc.`} color={C.secondary}/>
            <span style={{ color:C.onSurfaceVar, fontSize:20, display:"inline-block",
              transform: sheetOpen ? "rotate(180deg)" : "rotate(0)",
              transition:"transform 0.3s" }}>⌄</span>
          </div>
        </div>
        {sheetOpen && (
          <div style={{ padding:20, display:"flex", flexDirection:"column", gap:14 }}>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10 }}>
              {[
                { label:"Speed",    value:`${sector.speed}mph`, c:C.secondary, bar:sector.speed/80*100 },
                { label:"Density",  value:sector.density,       c:C.error,     bar:sector.densityVal   },
                { label:"Forecast", value:sector.forecast,      c:fc,          bar:60                  },
              ].map((s, i) => (
                <div key={i} style={{ background:C.sc, borderRadius:12, padding:10,
                  border:`1px solid ${C.outlineVar}20` }}>
                  <div style={{ fontSize:10, color:C.onSurfaceVar,
                    textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:4 }}>{s.label}</div>
                  <div style={{ fontSize:14, fontWeight:700, color:s.c }}>{s.value}</div>
                  <Bar value={s.bar} color={s.c} animated/>
                </div>
              ))}
            </div>
            <div style={{ background:C.scHighest, borderRadius:12, padding:14 }}>
              <div style={{ fontSize:13, fontWeight:600, color:C.onSurface, marginBottom:10 }}>Hourly Congestion Trend</div>
              <svg viewBox="0 0 280 60" style={{ width:"100%", height:60 }}>
                <defs>
                  <linearGradient id="mcg" x1="0%" x2="100%">
                    <stop offset="0%" stopColor={C.primary}/><stop offset="100%" stopColor={C.secondary}/>
                  </linearGradient>
                </defs>
                {[15,30,45].map(y => <line key={y} x1="0" y1={y} x2="280" y2={y} stroke={C.outlineVar} strokeWidth="0.5" opacity="0.4"/>)}
                <path d="M0 45 Q50 48,100 38 T200 30 T260 48 T280 25" fill="none" stroke="url(#mcg)" strokeWidth="2.5" strokeLinecap="round"/>
                <line x1="100" y1="0" x2="100" y2="60" stroke={C.primary} strokeDasharray="4 3" strokeWidth="1.5" opacity="0.55"/>
                <circle cx="100" cy="38" r="4" fill={C.primary} stroke={C.scLow} strokeWidth="1.5"/>
              </svg>
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:10, color:C.onSurfaceVar, marginTop:4 }}>
                {["12:00","14:00 ▸","16:00","18:00"].map((l,i)=>(
                  <span key={i} style={{ color: i===1 ? C.primary : C.onSurfaceVar }}>{l}</span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
//  PREDICT SCREEN
// ══════════════════════════════════════════════════════════════════════
