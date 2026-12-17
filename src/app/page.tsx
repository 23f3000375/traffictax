"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Candy, Flame, LocateFixed, Sun } from "lucide-react";
import CommuteMap, { type ActivePinMode } from "@/components/CommuteMap";
import ControlsPanel from "@/components/ControlsPanel";
import VerdictDashboard from "@/components/VerdictDashboard";
import LifeGrid from "@/components/LifeGrid";
import ShareReceiptModal from "@/components/ShareReceiptModal";
import {
  compareFlats,
  type CommuteModeId,
  type TrafficLevelId,
} from "@/lib/commuteMath";
import {
  INDIAN_CITY_PRESETS,
  buildFallbackRoute,
  fetchRoadRoute,
  type CityPreset,
  type LatLngPoint,
  type PhotonPlace,
  type RouteResult,
} from "@/lib/routing";

export default function HomePage() {
  const initial = INDIAN_CITY_PRESETS[0];

  const [activeCity, setActiveCity] = useState<string>(initial.city);
  const [office, setOffice] = useState<LatLngPoint>(initial.office);
  const [flatA, setFlatA] = useState<LatLngPoint>({
    label: initial.flatA.label,
    lat: initial.flatA.lat,
    lng: initial.flatA.lng,
  });
  const [flatB, setFlatB] = useState<LatLngPoint>({
    label: initial.flatB.label,
    lat: initial.flatB.lat,
    lng: initial.flatB.lng,
  });
  const [rentA, setRentA] = useState<number>(initial.flatA.rent);
  const [rentB, setRentB] = useState<number>(initial.flatB.rent);
  const [maintA, setMaintA] = useState<number>(initial.flatA.maintenance);
  const [maintB, setMaintB] = useState<number>(initial.flatB.maintenance);

  const [includeDepositBrokerage, setIncludeDepositBrokerage] = useState<boolean>(false);
  const [includeTimeCost, setIncludeTimeCost] = useState<boolean>(true);

  const [mode, setMode] = useState<CommuteModeId>("cab");
  const [traffic, setTraffic] = useState<TrafficLevelId>("rush");
  const [officeDays, setOfficeDays] = useState<number>(5);
  const [salary, setSalary] = useState<number>(80000);
  const [manualMinsA, setManualMinsA] = useState<number | null>(null);
  const [manualMinsB, setManualMinsB] = useState<number | null>(null);

  const [activePin, setActivePin] = useState<ActivePinMode>(null);
  const [shareOpen, setShareOpen] = useState<boolean>(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [mobileStep, setMobileStep] = useState<"truth" | "inputs">("truth");

  const [routeA, setRouteA] = useState<RouteResult>(() =>
    buildFallbackRoute(initial.flatA.lat, initial.flatA.lng, initial.office.lat, initial.office.lng)
  );
  const [routeB, setRouteB] = useState<RouteResult>(() =>
    buildFallbackRoute(initial.flatB.lat, initial.flatB.lng, initial.office.lat, initial.office.lng)
  );

  useEffect(() => {
    let cancelled = false;
    fetchRoadRoute(flatA.lat, flatA.lng, office.lat, office.lng).then((r) => {
      if (!cancelled) setRouteA(r);
    });
    return () => {
      cancelled = true;
    };
  }, [flatA.lat, flatA.lng, office.lat, office.lng]);

  useEffect(() => {
    let cancelled = false;
    fetchRoadRoute(flatB.lat, flatB.lng, office.lat, office.lng).then((r) => {
      if (!cancelled) setRouteB(r);
    });
    return () => {
      cancelled = true;
    };
  }, [flatB.lat, flatB.lng, office.lat, office.lng]);

  const result = useMemo(
    () =>
      compareFlats(
        {
          name: flatA.label,
          rentMonthly: rentA,
          maintenanceMonthly: maintA,
          distanceKm: routeA.distanceKm,
          freeFlowMins: routeA.freeFlowMins,
          manualOneWayMins: manualMinsA,
        },
        {
          name: flatB.label,
          rentMonthly: rentB,
          maintenanceMonthly: maintB,
          distanceKm: routeB.distanceKm,
          freeFlowMins: routeB.freeFlowMins,
          manualOneWayMins: manualMinsB,
        },
        mode,
        traffic,
        officeDays,
        salary,
        includeDepositBrokerage,
        includeTimeCost
      ),
    [
      flatA.label,
      flatB.label,
      rentA,
      rentB,
      maintA,
      maintB,
      routeA,
      routeB,
      manualMinsA,
      manualMinsB,
      mode,
      traffic,
      officeDays,
      salary,
      includeDepositBrokerage,
      includeTimeCost,
    ]
  );

  const applyPreset = (preset: CityPreset) => {
    setActiveCity(preset.city);
    setOffice(preset.office);
    setFlatA({
      label: preset.flatA.label,
      lat: preset.flatA.lat,
      lng: preset.flatA.lng,
    });
    setFlatB({
      label: preset.flatB.label,
      lat: preset.flatB.lat,
      lng: preset.flatB.lng,
    });
    setRentA(preset.flatA.rent);
    setRentB(preset.flatB.rent);
    setMaintA(preset.flatA.maintenance);
    setMaintB(preset.flatB.maintenance);
    setManualMinsA(null);
    setManualMinsB(null);
    setActivePin(null);
    setGpsStatus(null);
  };

  const handleUseMyLocation = () => {
    if (!("geolocation" in navigator)) {
      setGpsStatus("GPS unavailable — use Pick on Map below.");
      return;
    }
    setGpsStatus("Locking GPS...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setOffice({
          label: `My Location (${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)})`,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setGpsStatus("Office pinned to your live GPS!");
      },
      () => {
        setGpsStatus("Location blocked — search or tap Pick on Map.");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleMapPick = (
    target: "office" | "flatA" | "flatB",
    lat: number,
    lng: number
  ) => {
    const label = `Pinned (${lat.toFixed(3)}, ${lng.toFixed(3)})`;
    if (target === "office") setOffice({ label, lat, lng });
    else if (target === "flatA") setFlatA({ label, lat, lng });
    else setFlatB({ label, lat, lng });
    setActivePin(null);
  };

  const handleSelectPlace = (
    target: "office" | "flatA" | "flatB",
    place: PhotonPlace
  ) => {
    const pt: LatLngPoint = {
      label: place.label.split(",")[0] || place.label,
      lat: place.lat,
      lng: place.lng,
    };
    if (target === "office") setOffice(pt);
    else if (target === "flatA") setFlatA(pt);
    else setFlatB(pt);
  };

  return (
    <div className="min-h-screen bg-[#0B0D11] text-slate-100 flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-[#222836] bg-[#0B0D11]/95 backdrop-blur-xl sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#FF4D4D] text-[#0B0D11] flex items-center justify-center shadow-[0_0_20px_rgba(255,77,77,0.4)]">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-display text-lg font-extrabold tracking-tight text-white leading-none">
                  TrafficTax
                </h1>
                <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                  Editorial Financial Autopsy • commute.veervikram.in
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleUseMyLocation}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#22D3EE]/15 border border-[#22D3EE]/40 px-3 py-1.5 text-[11px] font-mono font-semibold text-[#22D3EE] hover:bg-[#22D3EE]/25 transition cursor-pointer shrink-0"
            >
              <LocateFixed className="w-3.5 h-3.5" />
              📍 Use My Location
            </button>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {INDIAN_CITY_PRESETS.map((preset) => {
              const active = activeCity === preset.city;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-mono font-semibold border transition cursor-pointer ${
                    active
                      ? "bg-[#FBBF24] text-[#0B0D11] border-[#FBBF24]"
                      : "bg-[#131720] text-slate-300 border-[#222836] hover:border-slate-500 hover:text-white"
                  }`}
                >
                  {preset.city}
                </button>
              );
            })}
          </div>
        </div>

        {gpsStatus && (
          <div className="max-w-7xl mx-auto px-4 pb-2 text-[11px] font-mono text-amber-300">
            {gpsStatus}
          </div>
        )}

        {/* Mobile Tabbed Steps */}
        <div className="lg:hidden max-w-7xl mx-auto px-4 pb-2.5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMobileStep("truth")}
            className={`py-2 rounded-xl text-xs font-mono font-bold border transition ${
              mobileStep === "truth"
                ? "bg-[#FBBF24] text-[#0B0D11] border-[#FBBF24]"
                : "bg-[#131720] text-slate-300 border-[#222836]"
            }`}
          >
            1. Truth & Map
          </button>
          <button
            type="button"
            onClick={() => setMobileStep("inputs")}
            className={`py-2 rounded-xl text-xs font-mono font-bold border transition ${
              mobileStep === "inputs"
                ? "bg-[#22D3EE] text-[#0B0D11] border-[#22D3EE]"
                : "bg-[#131720] text-slate-300 border-[#222836]"
            }`}
          >
            2. Edit Flats & Commute
          </button>
        </div>
      </header>

      {/* Bento Reality Studio */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Controls (always shown on lg+, or on mobile when 'inputs' tab active) */}
        <section
          className={`lg:col-span-5 space-y-4 ${
            mobileStep === "inputs" ? "block" : "hidden lg:block"
          }`}
        >
          <ControlsPanel
            office={office}
            flatA={flatA}
            flatB={flatB}
            rentA={rentA}
            rentB={rentB}
            maintA={maintA}
            maintB={maintB}
            onChangeRentA={setRentA}
            onChangeRentB={setRentB}
            onChangeMaintA={setMaintA}
            onChangeMaintB={setMaintB}
            includeDepositBrokerage={includeDepositBrokerage}
            onToggleDepositBrokerage={setIncludeDepositBrokerage}
            mode={mode}
            onChangeMode={setMode}
            traffic={traffic}
            onChangeTraffic={setTraffic}
            officeDays={officeDays}
            onChangeOfficeDays={setOfficeDays}
            salary={salary}
            onChangeSalary={setSalary}
            effectiveMinsA={result.flatA.oneWayMins}
            effectiveMinsB={result.flatB.oneWayMins}
            manualMinsA={manualMinsA}
            manualMinsB={manualMinsB}
            onChangeManualMinsA={setManualMinsA}
            onChangeManualMinsB={setManualMinsB}
            activePin={activePin}
            onToggleActivePin={setActivePin}
            onSelectPlace={handleSelectPlace}
          />
        </section>

        {/* Right: Verdict Hero + Map + 365-Day Life-Grid */}
        <section
          className={`lg:col-span-7 space-y-4 ${
            mobileStep === "truth" ? "block" : "hidden lg:block"
          }`}
        >
          <VerdictDashboard
            result={result}
            onToggleTimeCost={setIncludeTimeCost}
            onOpenShare={() => setShareOpen(true)}
          />

          <div className="h-[290px] sm:h-[340px]">
            <CommuteMap
              office={office}
              flatA={flatA}
              flatB={flatB}
              routeA={routeA}
              routeB={routeB}
              oneWayMinsA={result.flatA.oneWayMins}
              oneWayMinsB={result.flatB.oneWayMins}
              activePin={activePin}
              onMapPick={handleMapPick}
            />
          </div>

          <LifeGrid
            flatAName={result.flatA.name}
            flatBName={result.flatB.name}
            daysA={result.flatA.lifeDaysBurned}
            daysB={result.flatB.lifeDaysBurned}
            hoursA={result.flatA.annualHours}
            hoursB={result.flatB.annualHours}
            workWeeksA={result.flatA.workWeeksEquivalent}
            workWeeksB={result.flatB.workWeeksEquivalent}
            funComparison={result.funComparison}
          />
        </section>
      </main>

      {/* Subtle Ecosystem Cross-Link Footer */}
      <footer className="border-t border-[#222836] bg-[#0B0D11] py-4 px-4 mt-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://sun.veervikram.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-amber-300 transition"
            >
              <Sun className="w-3.5 h-3.5 text-amber-400" />
              DhoopCheck → <span className="font-mono text-amber-300">sun.veervikram.in</span>
            </a>

            <a
              href="https://sugar.veervikram.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-lime-300 transition"
            >
              <Candy className="w-3.5 h-3.5 text-lime-400" />
              ChiniCheck → <span className="font-mono text-lime-300">sugar.veervikram.in</span>
            </a>
          </div>

          <a
            href="https://veervikram.in"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono hover:text-white transition"
          >
            Built by Veer Vikram (<span className="text-[#22D3EE]">veervikram.in</span>)
          </a>
        </div>
      </footer>

      <ShareReceiptModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        city={activeCity}
        officeLabel={office.label}
        result={result}
      />
    </div>
  );
}
