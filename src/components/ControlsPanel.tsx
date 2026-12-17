"use client";

import React, { useEffect, useState } from "react";
import {
  Briefcase,
  Car,
  Clock,
  Crosshair,
  Gauge,
  Home,
  IndianRupee,
  Loader2,
  MapPin,
  Search,
  ShieldCheck,
} from "lucide-react";
import {
  COMMUTE_MODES,
  TRAFFIC_LEVELS,
  type CommuteModeId,
  type TrafficLevelId,
} from "@/lib/commuteMath";
import {
  searchIndiaPlaces,
  type LatLngPoint,
  type PhotonPlace,
} from "@/lib/routing";
import type { ActivePinMode } from "@/components/CommuteMap";

interface ControlsPanelProps {
  office: LatLngPoint;
  flatA: LatLngPoint;
  flatB: LatLngPoint;
  rentA: number;
  rentB: number;
  maintA: number;
  maintB: number;
  onChangeRentA: (val: number) => void;
  onChangeRentB: (val: number) => void;
  onChangeMaintA: (val: number) => void;
  onChangeMaintB: (val: number) => void;
  includeDepositBrokerage: boolean;
  onToggleDepositBrokerage: (val: boolean) => void;
  mode: CommuteModeId;
  onChangeMode: (m: CommuteModeId) => void;
  traffic: TrafficLevelId;
  onChangeTraffic: (t: TrafficLevelId) => void;
  officeDays: number;
  onChangeOfficeDays: (d: number) => void;
  salary: number;
  onChangeSalary: (s: number) => void;
  effectiveMinsA: number;
  effectiveMinsB: number;
  manualMinsA: number | null;
  manualMinsB: number | null;
  onChangeManualMinsA: (m: number | null) => void;
  onChangeManualMinsB: (m: number | null) => void;
  activePin: ActivePinMode;
  onToggleActivePin: (pin: ActivePinMode) => void;
  onSelectPlace: (target: "office" | "flatA" | "flatB", place: PhotonPlace) => void;
}

export default function ControlsPanel({
  office,
  flatA,
  flatB,
  rentA,
  rentB,
  maintA,
  maintB,
  onChangeRentA,
  onChangeRentB,
  onChangeMaintA,
  onChangeMaintB,
  includeDepositBrokerage,
  onToggleDepositBrokerage,
  mode,
  onChangeMode,
  traffic,
  onChangeTraffic,
  officeDays,
  onChangeOfficeDays,
  salary,
  onChangeSalary,
  effectiveMinsA,
  effectiveMinsB,
  manualMinsA,
  manualMinsB,
  onChangeManualMinsA,
  onChangeManualMinsB,
  activePin,
  onToggleActivePin,
  onSelectPlace,
}: ControlsPanelProps) {
  const [searchTarget, setSearchTarget] = useState<"office" | "flatA" | "flatB">("office");
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<PhotonPlace[]>([]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }
    let cancelled = false;
    setSearching(true);
    const timer = setTimeout(async () => {
      const items = await searchIndiaPlaces(trimmed);
      if (!cancelled) {
        setResults(items);
        setSearching(false);
      }
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  return (
    <div className="space-y-4">
      {/* 1. Pin Locations */}
      <div className="rounded-2xl bg-[#131720] border border-[#222836] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
            1. Office & Two Flats
          </span>
          <span className="text-[10px] font-mono text-slate-400">Search or Drop Pin</span>
        </div>

        <div className="space-y-2">
          {[
            { id: "office" as const, title: "Office / College", val: office.label, color: "#FBBF24", icon: Briefcase },
            { id: "flatA" as const, title: "Flat A (Closer)", val: flatA.label, color: "#22D3EE", icon: Home },
            { id: "flatB" as const, title: "Flat B (Farther)", val: flatB.label, color: "#FF4D4D", icon: Home },
          ].map(({ id, title, val, color, icon: Icon }) => {
            const isPicking = activePin === id;
            return (
              <div
                key={id}
                className="flex items-center justify-between gap-2 rounded-xl bg-[#0B0D11] border border-[#222836] px-3 py-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Icon className="w-3.5 h-3.5 shrink-0" style={{ color }} />
                  <div className="min-w-0">
                    <p className="text-[10px] font-mono text-slate-400">{title}</p>
                    <p className="text-xs font-medium text-white truncate">{val}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleActivePin(isPicking ? null : id)}
                  className={`shrink-0 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-mono font-semibold border transition cursor-pointer ${
                    isPicking
                      ? "bg-[#FBBF24] text-[#0B0D11] border-[#FBBF24]"
                      : "bg-[#131720] text-slate-300 border-[#222836] hover:border-slate-500"
                  }`}
                >
                  <Crosshair className="w-3 h-3" />
                  {isPicking ? "Picking..." : "Pick on Map"}
                </button>
              </div>
            );
          })}
        </div>

        <div className="space-y-1.5 pt-1">
          <div className="flex items-center gap-1.5 text-[10px] font-mono">
            <span className="text-slate-400">Search for:</span>
            {(["office", "flatA", "flatB"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setSearchTarget(t)}
                className={`px-2 py-0.5 rounded-md border transition cursor-pointer ${
                  searchTarget === t
                    ? "bg-white/15 text-white border-white/30 font-semibold"
                    : "text-slate-400 border-transparent hover:text-white"
                }`}
              >
                {t === "office" ? "Office" : t === "flatA" ? "Flat A" : "Flat B"}
              </button>
            ))}
          </div>

          <div className="relative">
            <div className="flex items-center gap-2 rounded-xl bg-[#0B0D11] border border-[#222836] px-3 py-2 focus-within:border-amber-400/60">
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search any locality in India..."
                aria-label="Search locality"
                className="w-full bg-transparent text-xs text-white placeholder:text-slate-500 focus:outline-none"
              />
              {searching && <Loader2 className="w-3.5 h-3.5 text-amber-400 animate-spin shrink-0" />}
            </div>

            {results.length > 0 && (
              <div className="absolute mt-1 w-full rounded-xl bg-[#131720] border border-[#222836] shadow-2xl z-30 overflow-hidden">
                {results.map((place, idx) => (
                  <button
                    key={`${place.lat}-${place.lng}-${idx}`}
                    type="button"
                    onClick={() => {
                      onSelectPlace(searchTarget, place);
                      setQuery("");
                      setResults([]);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-left text-xs text-slate-200 hover:bg-white/10 border-b border-[#222836] last:border-none"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
                    <span className="truncate">{place.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. Rent, Society Maintenance & Deposit/Brokerage */}
      <div className="rounded-2xl bg-[#131720] border border-[#222836] p-4 space-y-3.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
            2. Real Indian Housing Costs
          </span>
          <button
            type="button"
            onClick={() => onToggleDepositBrokerage(!includeDepositBrokerage)}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-mono font-semibold border transition cursor-pointer ${
              includeDepositBrokerage
                ? "bg-pink-500/20 text-pink-300 border-pink-400/50"
                : "bg-[#0B0D11] text-slate-400 border-[#222836]"
            }`}
          >
            <ShieldCheck className="w-3 h-3" />
            Deposit + Brokerage: {includeDepositBrokerage ? "ON" : "OFF"}
          </button>
        </div>

        {/* Flat A Rent + Maintenance */}
        <div className="rounded-xl bg-[#0B0D11] border border-[#22D3EE]/25 p-3 space-y-2">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-[#22D3EE] font-semibold">Flat A ({flatA.label})</span>
            <span className="text-white font-bold">₹{rentA.toLocaleString("en-IN")}/mo</span>
          </div>
          <input
            type="range"
            min={5000}
            max={100000}
            step={500}
            value={rentA}
            onChange={(e) => onChangeRentA(Number(e.target.value))}
            aria-label="Flat A Rent"
            className="w-full accent-[#22D3EE] cursor-pointer"
          />
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Society Maintenance</span>
            <input
              type="number"
              min={0}
              max={15000}
              step={250}
              value={maintA}
              onChange={(e) => onChangeMaintA(Math.max(0, Number(e.target.value) || 0))}
              aria-label="Flat A Maintenance"
              className="w-24 rounded-md bg-[#131720] border border-[#222836] px-2 py-1 text-right text-white focus:outline-none focus:border-[#22D3EE]"
            />
          </div>
        </div>

        {/* Flat B Rent + Maintenance */}
        <div className="rounded-xl bg-[#0B0D11] border border-[#FF4D4D]/25 p-3 space-y-2">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-[#FF4D4D] font-semibold">Flat B ({flatB.label})</span>
            <span className="text-white font-bold">₹{rentB.toLocaleString("en-IN")}/mo</span>
          </div>
          <input
            type="range"
            min={5000}
            max={100000}
            step={500}
            value={rentB}
            onChange={(e) => onChangeRentB(Number(e.target.value))}
            aria-label="Flat B Rent"
            className="w-full accent-[#FF4D4D] cursor-pointer"
          />
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Society Maintenance</span>
            <input
              type="number"
              min={0}
              max={15000}
              step={250}
              value={maintB}
              onChange={(e) => onChangeMaintB(Math.max(0, Number(e.target.value) || 0))}
              aria-label="Flat B Maintenance"
              className="w-24 rounded-md bg-[#131720] border border-[#222836] px-2 py-1 text-right text-white focus:outline-none focus:border-[#FF4D4D]"
            />
          </div>
        </div>
      </div>

      {/* 3. Direct One-Way Commute Time Sliders + Mode */}
      <div className="rounded-2xl bg-[#131720] border border-[#222836] p-4 space-y-3.5">
        <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-[#FBBF24]" />
          3. Actual One-Way Commute & Mode
        </span>

        {/* Direct One-Way Commute Time Sliders (10-120 mins) */}
        <div className="rounded-xl bg-[#0B0D11] border border-[#222836] p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-slate-400 uppercase">
              Peak One-Way Time
            </span>
            {(manualMinsA !== null || manualMinsB !== null) && (
              <button
                type="button"
                onClick={() => {
                  onChangeManualMinsA(null);
                  onChangeManualMinsB(null);
                }}
                className="text-[10px] font-mono text-amber-300 underline cursor-pointer"
              >
                Reset to Route Auto
              </button>
            )}
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-[#22D3EE]">Flat A One-Way</span>
              <span className="text-white font-bold">{effectiveMinsA} min</span>
            </div>
            <input
              type="range"
              min={10}
              max={120}
              step={1}
              value={Math.max(10, Math.min(120, effectiveMinsA))}
              onChange={(e) => onChangeManualMinsA(Number(e.target.value))}
              aria-label="Flat A Commute Minutes"
              className="w-full accent-[#22D3EE] cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-[#FF4D4D]">Flat B One-Way</span>
              <span className="text-white font-bold">{effectiveMinsB} min</span>
            </div>
            <input
              type="range"
              min={10}
              max={120}
              step={1}
              value={Math.max(10, Math.min(120, effectiveMinsB))}
              onChange={(e) => onChangeManualMinsB(Number(e.target.value))}
              aria-label="Flat B Commute Minutes"
              className="w-full accent-[#FF4D4D] cursor-pointer"
            />
          </div>
        </div>

        {/* Commute Mode Pills (including Hybrid) */}
        <div className="space-y-1.5">
          <span className="flex items-center gap-1.5 text-xs text-slate-300 font-medium">
            <Car className="w-3.5 h-3.5 text-[#FBBF24]" />
            Commute Mode
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {(Object.keys(COMMUTE_MODES) as CommuteModeId[]).map((id) => {
              const cfg = COMMUTE_MODES[id];
              const active = mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChangeMode(id)}
                  className={`rounded-xl px-2.5 py-2 text-left border transition cursor-pointer ${
                    active
                      ? "bg-[#FBBF24] text-[#0B0D11] border-[#FBBF24] font-bold"
                      : "bg-[#0B0D11] text-slate-300 border-[#222836] hover:border-slate-500"
                  }`}
                >
                  <div className="text-xs leading-tight">{cfg.shortLabel}</div>
                  <div
                    className={`text-[9px] font-mono mt-0.5 truncate ${
                      active ? "text-[#0B0D11]/80" : "text-slate-400"
                    }`}
                  >
                    {cfg.hint}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Traffic Reality Toggle */}
        <div className="space-y-1.5">
          <span className="flex items-center gap-1.5 text-xs text-slate-300 font-medium">
            <Gauge className="w-3.5 h-3.5 text-[#FF4D4D]" />
            Traffic Multiplier
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(Object.keys(TRAFFIC_LEVELS) as TrafficLevelId[]).map((id) => {
              const t = TRAFFIC_LEVELS[id];
              const active = traffic === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    onChangeTraffic(id);
                    onChangeManualMinsA(null);
                    onChangeManualMinsB(null);
                  }}
                  className={`rounded-xl px-2 py-1.5 text-[11px] font-mono border transition cursor-pointer ${
                    active
                      ? "bg-[#FF4D4D]/20 text-[#FF4D4D] border-[#FF4D4D] font-bold"
                      : "bg-[#0B0D11] text-slate-400 border-[#222836] hover:text-white"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Workdays / Week */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-slate-300">Workdays / Week</span>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5, 6].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => onChangeOfficeDays(d)}
                className={`w-7 h-7 rounded-lg text-xs font-mono font-bold border transition cursor-pointer ${
                  officeDays === d
                    ? "bg-[#22D3EE] text-[#0B0D11] border-[#22D3EE]"
                    : "bg-[#0B0D11] text-slate-400 border-[#222836] hover:text-white"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Monthly In-Hand Salary */}
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#222836]">
          <span className="flex items-center gap-1 text-xs text-slate-300">
            <IndianRupee className="w-3.5 h-3.5 text-[#A3E635]" />
            Monthly In-Hand
          </span>
          <input
            type="number"
            min={10000}
            max={1000000}
            step={5000}
            value={salary}
            onChange={(e) => onChangeSalary(Math.max(10000, Number(e.target.value) || 80000))}
            aria-label="Monthly In-Hand Salary"
            className="w-28 rounded-lg bg-[#0B0D11] border border-[#222836] px-2.5 py-1.5 text-right text-xs font-mono font-bold text-[#A3E635] focus:outline-none focus:border-[#A3E635]"
          />
        </div>
      </div>
    </div>
  );
}
