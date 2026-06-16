// ─────────────────────────────────────────────────────────
//  useLiveData  Hook
//  Simulates real-time traffic feed with 3s interval updates.
//  Returns traffic state: status, sparkline, routes, sectors,
//  prediction models, analytics, and AI insight.
// ─────────────────────────────────────────────────────────

import { useState, useEffect } from "react";
import { C } from "../constants/theme";

export default function useLiveData() {
  const [d, setD] = useState({
    status: "Normal", statusPct: 92,
    sparkline: [40,60,50,80,70,40,55],
    sensors: 1402, sectors: 248, avgSpeed: 45, co2Saved: 12.4,
    aiInsight: { route:"I-95 South", minutes:20, confidence:94 },

    routes: [
      { icon:"🏠", label:"Home",   sub:"via Central Expressway", eta:12, aiEta:14, c:C.secondary },
      { icon:"💼", label:"Work",   sub:"via Midtown Tunnel",     eta:28, aiEta:35, c:C.error     },
      { icon:"🏪", label:"Market", sub:"via Ring Road",          eta:9,  aiEta:10, c:C.primary   },
      { icon:"🏋️", label:"Gym",    sub:"via Bypass 4A",          eta:19, aiEta:21, c:C.tertiary  },
    ],

    mapSectors: [
      { name:"Central Corridor", speed:45, density:"High",     densityVal:88, forecast:"Improving", accuracy:98.2 },
      { name:"North Highway",    speed:62, density:"Moderate", densityVal:55, forecast:"Stable",    accuracy:94.1 },
      { name:"South Bypass",     speed:31, density:"Severe",   densityVal:95, forecast:"Worsening", accuracy:91.6 },
    ],

    prediction: {
      "CNN-LSTM":      { data:[65,78,88,72,55,48,40], confidence:94, recommendation:"Take Ring Road 4A — 22% faster" },
      "GRU":           { data:[60,75,85,68,52,45,38], confidence:87, recommendation:"Central Ave clear after 16:00"  },
      "Standard LSTM": { data:[68,80,90,75,60,52,44], confidence:79, recommendation:"I-95 South — avoid next 2 hrs"  },
    },

    areas: [
      { name:"I-95 South",     confidence:94, density:88, forecast:"Heavy",    c:C.error     },
      { name:"Central Ave",    confidence:87, density:62, forecast:"Moderate", c:C.tertiary  },
      { name:"Midtown Tunnel", confidence:91, density:45, forecast:"Light",    c:C.secondary },
      { name:"Ring Road 4A",   confidence:78, density:30, forecast:"Clear",    c:C.primary   },
    ],

    analytics: {
      "7 Days":  { bars:[45,60,85,70,95,30,25], avgFlow:"8.4K", peak:"17:30", incidents:14, accuracy:"96.8%", co2:"12.4t" },
      "30 Days": { bars:[55,65,75,60,88,40,35], avgFlow:"7.9K", peak:"17:45", incidents:58, accuracy:"95.2%", co2:"49.1t" },
    },
  });

  useEffect(() => {
    const id = setInterval(() => setD(p => ({
      ...p,
      avgSpeed:  Math.max(20, Math.min(70,   p.avgSpeed  + (Math.random() - 0.5) * 4)),
      sensors:   Math.max(1390, Math.min(1420, p.sensors + Math.floor((Math.random() - 0.5) * 5))),
      sparkline: [...p.sparkline.slice(1), Math.floor(Math.random() * 60 + 20)],
      aiInsight: {
        ...p.aiInsight,
        minutes: Math.max(5, Math.min(35, p.aiInsight.minutes + Math.floor((Math.random() - 0.5) * 3))),
      },
    })), 3000);
    return () => clearInterval(id);
  }, []);

  return d;
}
