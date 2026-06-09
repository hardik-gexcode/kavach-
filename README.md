# KAVACH++ — AI Co-Pilot for Loco Pilots
### FAR AWAY 2026 · Railways Theme · Team AgniBytes

> KAVACH stops collisions. KAVACH++ makes every pilot smarter.

---

## Problem
61% of Indian train accidents are caused by human error. India's KAVACH system (₹20,000 Cr national investment) prevents signal-passing accidents — but it doesn't watch the pilot. Loco pilots run 10–14 hour shifts with zero fatigue monitoring, no real-time visibility prediction, and no intelligent link to Network Control Centres.

**KAVACH++ plugs directly into existing KAVACH infrastructure as an augmentation layer — not a replacement.**

---

## Solution: 5-Module Edge AI Co-Pilot

| Module | Function | Tech |
|---|---|---|
| **VIGI** | Real-time pilot fatigue & drowsiness detection | MobileNetV3-SSD, facial landmarks |
| **FOGWATCH** | Visibility & weather hazard prediction 2km ahead | YOLOv8, IMD API fusion |
| **SIGNALINK** | Next 3 signal state prediction via GNN | PyTorch Geometric, IRCTC signal graph |
| **CASCADESAFE** | Auto-escalation of critical alerts to NCC | FastAPI WebSocket, ZKP-signed packets |
| **COPILOT HUD** | Clean in-cab heads-up dashboard | React 18, Recharts, PWA |

---

## Architecture

```
┌──────────────────────┐     ┌──────────────────────┐     ┌──────────────────────┐
│   CAB EDGE DEVICE    │────▶│  KAVACH BRIDGE LAYER  │────▶│ NETWORK CONTROL CTR  │
│                      │     │                      │     │                      │
│  📷 Pilot Camera     │     │  🔗 KAVACH Signal Bus│     │  🖥 NCC Dashboard    │
│  🧠 VIGI (MobileNet) │     │  📡 SIGNALINK GNN    │     │  🔔 CASCADESAFE      │
│  🌫 FOGWATCH (YOLO)  │     │  ⚡ FastAPI EventBus  │     │  📊 Fatigue Analytics│
│  🖥 COPILOT HUD      │     │  🔒 ZKP Alert Signing│     │  🤖 LLM Summarizer   │
│  💾 Offline-First    │     │  📶 LTE + Radio Fallbk│     │  🛡 Federated Updates│
└──────────────────────┘     └──────────────────────┘     └──────────────────────┘
```

**Edge-first**: Critical modules (VIGI, FOGWATCH, SIGNALINK) run fully offline. Cloud is enhancement only.

---

## Tech Stack

**AI / ML:** MobileNetV3-SSD · YOLOv8 · PyTorch Geometric (GNN) · TensorFlow Federated  
**Backend:** FastAPI · Python 3.11 · Redis (pub-sub) · PostgreSQL  
**Frontend:** React 18 · Recharts · WebSocket client · PWA  
**Edge Hardware:** Raspberry Pi 5 · Hailo-8L NPU · ONVIF IP camera · 4G LTE + radio  
**Security:** Zero-Knowledge Proofs (alert signing) · AES-256 · mTLS · Signed KAVACH bridge API

---

## Running the Prototype (HUD)

```bash
# Clone
git clone https://github.com/hardik-gexcode/kavach-plus-plus.git
cd kavach-plus-plus

# Install & run
npm install
npm start
```

Opens at `http://localhost:3000`

**Simulate scenarios in the HUD:**
- `Low Visibility` — triggers FOGWATCH alert
- `Pilot Fatigue` — triggers VIGI drowsiness detection
- `Signal Caution` — triggers SIGNALINK yellow state
- `ALL ALERTS` — full emergency scenario (demo moment)
- `ACK ALERT` — pilot acknowledges, NCC logged

---

## Roadmap

| Phase | Timeline | Milestones |
|---|---|---|
| Phase 1 | 0–3 months | React HUD prototype · ML model training · KAVACH signal bus mock |
| Phase 2 | 3–8 months | Raspberry Pi 5 edge deployment · Real camera feed · IRCTC dataset training · NCC WebSocket live |
| Phase 3 | 8–18 months | Konkan Railway 3-loco pilot · Ministry of Railways approval · Fleet rollout |

---

## Impact

- **24M passengers** protected daily on IR network
- **~40% reduction** in fatigue-related incidents (projected)
- **₹20,000 Cr KAVACH infra** — KAVACH++ plugs in, not over
- **<35ms** edge inference latency, fully offline

---

## Team

**AgniBytes** · JECRC Foundation, Jaipur  
Hardik Gupta · Mishika Sharma · Makshita Saini · Hanish Jain

---

*India's trains carry the world's largest democracy forward. Every pilot deserves a co-pilot.*
