// ─────────────────────────────────────────────────────────
//  STATIC SEED DATA
//  Alert seeds, navigation tabs, map sectors, etc.
// ─────────────────────────────────────────────────────────

export const ALERT_SEED = [
  { id:1, type:"critical", icon:"🚨", title:"Severe Congestion Detected",    body:"I-95 South at Exit 14 — density 95%. Expected delay 35 min. Consider Ring Road 4A.", route:"I-95 South",    time:"Just now",   read:false },
  { id:2, type:"warning",  icon:"⚠️", title:"Heavy Traffic Incoming",         body:"CNN-LSTM predicts congestion spike on Central Ave within 20 min. Confidence 94%.",  route:"Central Ave",   time:"2 min ago",  read:false },
  { id:3, type:"info",     icon:"ℹ️", title:"Road Work: Central Ave Zone 4G", body:"Maintenance 14:00–18:00. Two lanes closed. Alternate: North Highway.",              route:"Central Ave",   time:"8 min ago",  read:true  },
  { id:4, type:"success",  icon:"✅", title:"Midtown Tunnel Cleared",          body:"All lanes reopened. Congestion dropped to 12%. AI-predicted clear window confirmed.",route:"Midtown Tunnel",time:"12 min ago", read:true  },
  { id:5, type:"critical", icon:"🚨", title:"Accident: North Highway",        body:"Multi-vehicle incident at Km 42. Emergency services en route. Expect 45+ min delay.",route:"North Highway",  time:"18 min ago", read:false },
  { id:6, type:"warning",  icon:"🌧️", title:"Weather Impact Alert",           body:"Heavy rain at 16:30. Historical data: 28% higher accident rate. Drive carefully.",  route:"All Routes",    time:"30 min ago", read:true  },
  { id:7, type:"info",     icon:"🤖", title:"AI Model Retrained",             body:"CNN-LSTM updated with 48h fresh data. Accuracy improved from 94.1% to 96.8%.",      route:"System",        time:"1 hr ago",   read:true  },
  { id:8, type:"success",  icon:"🌱", title:"Daily CO₂ Target Reached",       body:"12.4 tons of CO₂ saved today via route optimization — 74% of monthly target hit!",  route:"System",        time:"2 hr ago",   read:true  },
];

export const NAV_TABS = [
  { id:"home",      icon:"🏠", label:"Home"      },
  { id:"map",       icon:"🗺️", label:"Map"       },
  { id:"predict",   icon:"🧠", label:"Predict"   },
  { id:"analytics", icon:"📊", label:"Analytics" },
  { id:"alerts",    icon:"🔔", label:"Alerts"    },
];

export const LIVE_ALERT_POOL = [
  { type:"critical", icon:"🚨", title:"New Congestion Spike",    body:"AI surge on South Bypass. Severity: High.",           route:"South Bypass" },
  { type:"warning",  icon:"⚠️", title:"Speed Drop Detected",     body:"Ring Road 4A avg speed dropped to 18 mph.",           route:"Ring Road 4A"  },
  { type:"info",     icon:"🤖", title:"Model Confidence Update", body:"CNN-LSTM accuracy improved to 97.1% after retraining.",route:"System"        },
];

export const MAP_OVERLAY = {
  camLatLng: [
    [40.7580,-73.9855],[40.7489,-73.9680],[40.7614,-73.9776],
    [40.7431,-74.0059],[40.7282,-73.9942],[40.7195,-74.0013],[40.7668,-73.9863],
  ],
  incLatLng: [
    { ll:[40.7549,-73.9840], r:900  },
    { ll:[40.7061,-73.9969], r:700  },
  ],
  heatLatLng: [
    { ll:[40.7128,-74.0060], r:1800 },
    { ll:[40.7549,-73.9840], r:2200 },
    { ll:[40.7282,-73.7949], r:1400 },
  ],
};
