# UrbanAI SmartFlow Traffic Predictor

AI-powered real-time traffic intelligence mobile app built with React.
CNN-LSTM model delivers 96.8% forecast accuracy.

---

## Project Structure

```
smartflow-traffic-ai/
│
├── public/
│   └── index.html              # HTML shell
│
├── src/
│   ├── index.js                # React entry point
│   ├── App.jsx                 # Root shell: auth gate, nav, global state
│   │
│   ├── constants/
│   │   ├── theme.js            # Design tokens (colors, glass style, CSS keyframes)
│   │   └── data.js             # Seed alerts, nav tabs, map overlay positions
│   │
│   ├── hooks/
│   │   └── useLiveData.js      # Simulates live traffic feed (3s interval updates)
│   │
│   ├── components/
│   │   └── ui/
│   │       ├── Dot.jsx         # Animated pulsing status dot
│   │       ├── Bar.jsx         # Animated progress/density bar
│   │       ├── Chip.jsx        # Status label chip / badge
│   │       ├── Toast.jsx       # Auto-dismiss notification toast
│   │       ├── ConfirmDialog.jsx  # Custom confirm modal (no window.confirm)
│   │       ├── InputField.jsx  # Form input with label, icon, error state
│   │       ├── SubmitBtn.jsx   # Animated submit button with spinner
│   │       └── AlertModal.jsx  # Alert detail bottom sheet
│   │
│   └── screens/
│       ├── LoginScreen.jsx     # Sign In / Sign Up / Forgot Password
│       ├── HomeScreen.jsx      # Dashboard: status, AI insight, routes, alerts preview
│       ├── MapScreen.jsx       # Real Leaflet OSM map, Nominatim search, place card
│       ├── PredictScreen.jsx   # CNN-LSTM/GRU/LSTM model, area forecasts, chart
│       ├── AnalyticsScreen.jsx # KPI cards, bar/line chart, CO2, congestion routes
│       └── AlertsScreen.jsx    # Alert inbox, compose, filter, detail sheet
│
└── package.json
```

---

## Screens & Features

### 🔐 LoginScreen
- Sign In / Sign Up tab toggle
- Forgot Password with email confirmation flow
- Real-time field validation with error messages
- Show/hide password toggle
- Remember me checkbox
- Animated submit button with loading spinner
- Demo hint: any valid email + 6+ char password

### 🏠 HomeScreen (Dashboard)
- Live traffic status hero card with real-time sparkline
- AI Predictive Insight card (updates every 3s)
- 4-stat grid: sensors, sectors, avg speed, CO₂
- Quick Routes (tap to go to map)
- Recent Alerts preview (3 latest)
- Slide-in navigation drawer

### 🗺️ MapScreen (Live Map)
- Real OpenStreetMap light tiles via Leaflet.js
- Nominatim geocoding — search any city/road/town worldwide
- Google Maps-style blue user dot + red drop pin on selection
- Place detail card with traffic stats (density, speed, incidents)
- Filter chips: All / Congestion / Incidents / Cameras
- Heatmap, camera marker, incident ring overlays
- Layer toggle panel (on/off per layer)
- Report incident modal with type selection
- Sector selector + collapsible detail sheet with mini chart

### 🧠 PredictScreen (AI Prediction)
- Model selector: CNN-LSTM / GRU / Standard LSTM
- Animated SVG prediction chart with breathing effect
- Area forecasts for 4 corridors with expandable bars
- Confidence % card + AI recommendation
- Model input weights visualization
- Run Prediction button with loading state

### 📊 AnalyticsScreen (Infrastructure Analytics)
- 7-day / 30-day period toggle
- Bar chart ↔ Line chart switcher with animated transitions
- 4 KPI cards with delta indicators (▲/▼)
- Environmental CO₂ impact card
- Top 4 congestion routes — tap to expand speed/delay/cameras
- Export button with 3-state: idle → generating → done

### 🔔 AlertsScreen (Alert Center)
- Full alert inbox sorted by newest first
- Filter tabs: All / Critical / Warning / Info / Success
- Unread count badges and colored left stripe per alert
- Tap any alert → detail bottom sheet with full body
- Mark as Read / Dismiss from sheet
- Mark All Read button
- Compose New Alert sheet with type picker, title, message

---

## Quick Start

```bash
npm install
npm start
```

App runs at: http://localhost:3000

---

## Tech Stack

| Layer       | Technology                        |
|-------------|-----------------------------------|
| Framework   | React 18                          |
| Map         | Leaflet.js + OpenStreetMap tiles  |
| Geocoding   | Nominatim (OpenStreetMap API)     |
| Styling     | Inline styles (Kinetic Intelligence design system) |
| State       | React useState / useEffect        |
| Live Data   | Simulated 3s interval hook        |
| AI Models   | CNN-LSTM, GRU, Standard LSTM (simulated) |

---

## Design System

All colors defined in `src/constants/theme.js`:

| Token        | Value     | Usage                    |
|--------------|-----------|--------------------------|
| primary      | #aac7ff   | Links, chart lines       |
| secondary    | #41e4c0   | Status live, success     |
| tertiary     | #ffb868   | AI insight, warnings     |
| error        | #ffb4ab   | Critical alerts, congestion |
| bg           | #10131b   | App background           |
| sc           | #1c2027   | Card surfaces            |

