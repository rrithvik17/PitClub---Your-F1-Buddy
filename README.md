# PitClub Intelligence Hub

A high-fidelity Formula 1 analytics and race reconstruction platform. PitClub provides a digital cockpit for racing strategy, combining live telemetry simulation, Monte Carlo prediction engines, and deep-learning driver form analysis.

> "Every lap tells a story. Predict the race. Beat the grid."

---

## 🚀 Quick Start (Recommended)

```powershell
.\start_all.ps1
```

- **Intelligence Dashboard**: [http://localhost:5173](http://localhost:5173)
- **Neural Hub API**: [http://localhost:8000](http://localhost:8000)

### 🛠️ Independent Execution (Manual)
If you need to run or debug components separately:

**Run Backend only:**
```powershell
.\run_backend.ps1
```

**Run Frontend only:**
```powershell
.\run_frontend.ps1
```

---

## 🛠️ Global Architecture

### 🧠 Performance Engines (Backend)
- **FastAPI**: High-concurrency intelligence hub.
- **Monte Carlo Engine**: Simulating 1,000+ race scenarios for precise probability matrix.
- **Race Reconstruction**: Real-time WebSocket streaming of driver telemetry.
- **Data Loaders**: Modular integration with FastF1 and Ergast nodes.

### 🕹️ Neural Interface (Frontend)
- **React + Vite**: High-performance dashboard framework.
- **Tailwind CSS**: Sharp, minimalist design system with 'PitClub Red' (#E10600).
- **Framer Motion**: Smooth telemetry and layout transitions.
- **Canvas API**: Low-latency track visualization and car marker reconstruction.

---

## 📋 Core Modules

- **🏁 Global Intelligence Feed**: Top 10 real-time F1 media items with session tracking.
- **🔮 Neural Prediction Engine**: Predicted finishing order with structured reasoning (Aero, Form, Power).
- **📊 Championship Battlefield**: Accurate Driver and Constructor standings (data-heavy, minimal).
- **🎮 Active Reconstruction**: Interactive 2D track map with live telemetry and event feed.

---

## ⚖️ Tone & Philosophy
PitClub is designed for analysts, strategy enthusiasts, and fans who demand data over luck.

**"In Formula 1, nothing is lucky. Everything is calculated."**
