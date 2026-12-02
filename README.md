# Ludo Partner — Deployment-Ready App

## Features
- **Offline & Online Modes** with Standard Ludo Rules (52-tile track, 8 safe stars, exact home roll, capture bonus, three-6s rule).
- **Mobile Number Login** with OTP verification flow.
- **Connect & Invite via Mobile Number** with room code & shareable invite links.
- **8-Gift Mechanism** (2 Flying, 2 Dice Select, 2 Self-Blast Bombs, 2 Opponent-Blast Bombs) with **automatic refill to 8** whenever total gifts drop to **<= 2**.
- **Partner Chat** with **Mute**, **Block**, and **Persisted Chat History**.

## Quick Deploy (Node.js)
```bash
npm install
npm start
# Open http://localhost:3000
```

## Deploy with Docker
```bash
docker build -t ludo-partner .
docker run -p 3000:3000 ludo-partner
```

## Cloud Deploy (Render / Railway / Fly.io)
- Build Command: `npm install`
- Start Command: `npm start`
- Port: `3000` (auto-reads `process.env.PORT`)
