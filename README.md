# TrafficTax (`commute.veervikram.in`)

**True Rent vs. Commute "Life-Days Burned" Visualizer for Indian Metro Cities**

People routinely pick a flat 10–15 km away from work to "save ₹5,000–₹8,000/month in rent" without calculating the hidden cab/fuel cash burn and the full 24-hour days lost in peak traffic. TrafficTax compares 2 flats side-by-side on an interactive map and exposes the true monthly cost, hourly self-wage, and 365-day life-days burned.

## Features

- **100% Free, Zero API Keys:** Uses `maplibre-gl` with OpenFreeMap Positron vector tiles (+ OSM fallback), public OSRM road routing (+ `Haversine * 1.35` fallback), and Photon geocoding biased toward India.
- **5 Indian Metro Presets:** Bengaluru (Bellandur vs Whitefield), Mumbai (Santacruz East vs Thane West), Delhi NCR (DLF Phase 3 vs Sohna Road), Chennai (Velachery vs Tambaram), and Pune (Wakad vs Kothrud).
- **Real Indian Commute Modes & Traffic Multipliers:** Cab (Uber/Ola), Auto/Rapido, Own Car, Bike/Scooty, and Metro + Last-Mile across Chill (`1.2x`), Normal Rush (`1.7x`), and Silk Board Mode (`2.4x`).
- **Brutal Reality Dashboard & 365-Day Life Grid:** Shows True Monthly Cash Cost, Hourly Self-Wage, False Economy Alerts, and 1-click PNG Reality Receipt export.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production Build & Vercel Deployment

```bash
npm run build
npm run start
```

Deploy directly to Vercel with zero environment variables required, and attach `commute.veervikram.in` as a custom domain.
