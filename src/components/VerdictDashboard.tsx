"use client";

import React from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Award, CheckCircle2, Receipt, Scale } from "lucide-react";
import type { ComparisonResult } from "@/lib/commuteMath";

interface VerdictDashboardProps {
  result: ComparisonResult;
  onToggleTimeCost: (val: boolean) => void;
  onOpenShare: () => void;
}

export default function VerdictDashboard({
  result,
  onToggleTimeCost,
  onOpenShare,
}: VerdictDashboardProps) {
  const { flatA, flatB } = result;
  const maxEffective = Math.max(
    flatA.effectiveTotalMonthly,
    flatB.effectiveTotalMonthly,
    1
  );

  const stampStyles =
    result.verdictType === "FALSE_ECONOMY_TRAP"
      ? "bg-[#FF4D4D]/15 border-[#FF4D4D]/50 text-[#FF4D4D]"
      : result.verdictType === "PAY_EXTRA_RENT"
        ? "bg-[#A3E635]/15 border-[#A3E635]/50 text-[#A3E635]"
        : result.verdictType === "FARTHER_FLAT_WINS"
          ? "bg-[#22D3EE]/15 border-[#22D3EE]/50 text-[#22D3EE]"
          : "bg-amber-400/15 border-amber-400/50 text-amber-300";

  const VerdictIcon =
    result.verdictType === "FALSE_ECONOMY_TRAP"
      ? AlertTriangle
      : result.verdictType === "PAY_EXTRA_RENT"
        ? Award
        : result.verdictType === "FARTHER_FLAT_WINS"
          ? CheckCircle2
          : Scale;

  const costGap = Math.abs(
    result.includeTimeCost ? result.effectiveDiffBMinusA : result.monthlyCashDiffBMinusA
  );

  return (
    <div className="space-y-4">
      {/* Editorial Financial Autopsy Hero Card */}
      <motion.div
        layout
        className="rounded-2xl bg-[#131720] border border-[#222836] p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-mono font-bold tracking-wide ${stampStyles}`}
          >
            <VerdictIcon className="w-3.5 h-3.5" />
            {result.verdictStamp}
          </span>

          <div className="flex items-center gap-2">
            {/* Cash Only vs Cash + Value of My Time Toggle */}
            <div className="flex rounded-xl bg-[#0B0D11] p-0.5 border border-[#222836] text-[11px] font-mono">
              <button
                type="button"
                onClick={() => onToggleTimeCost(false)}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  !result.includeTimeCost
                    ? "bg-[#22D3EE] text-[#0B0D11] font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Cash Only
              </button>
              <button
                type="button"
                onClick={() => onToggleTimeCost(true)}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  result.includeTimeCost
                    ? "bg-[#FBBF24] text-[#0B0D11] font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Cash + Time Value
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenShare}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FBBF24] hover:bg-amber-300 active:scale-[0.98] text-[#0B0D11] px-3 py-1.5 text-xs font-bold transition cursor-pointer"
            >
              <Receipt className="w-3.5 h-3.5" />
              Receipt
            </button>
          </div>
        </div>

        {/* Massive Hero Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#0B0D11] border border-[#222836] rounded-2xl p-4">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
              Life-Days Burned / Year ({flatB.name})
            </p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="font-display text-4xl sm:text-5xl font-extrabold text-[#FF4D4D] tracking-tight">
                {flatB.lifeDaysBurned}
              </span>
              <span className="font-mono text-xs text-slate-400">
                full 24h days (vs {flatA.lifeDaysBurned}d in {flatA.name})
              </span>
            </div>
          </div>

          <div className="sm:border-l sm:border-[#222836] sm:pl-4">
            <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
              {result.includeTimeCost ? "True Monthly Gap (Cash + Time)" : "True Monthly Cash Gap"}
            </p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="font-mono text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                ₹{costGap.toLocaleString("en-IN")}
              </span>
              <span className="font-mono text-xs text-[#FBBF24]">
                /mo {result.monthlyCashSavedByB >= 0 && !result.includeTimeCost ? "saved by B" : "net diff"}
              </span>
            </div>
          </div>
        </div>

        <h2 className="font-display text-lg sm:text-xl font-bold text-white leading-snug">
          {result.verdictHeadline}
        </h2>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-[#0B0D11] border border-[#222836] rounded-xl p-3">
          {result.brutalCallout}
        </p>

        {/* Visual Money Stack Bars (Rent + Maintenance + Deposit/Brokerage + Commute + Time) */}
        <div className="space-y-3 pt-1">
          {[
            { flat: flatA, tag: "FLAT A", accent: "#22D3EE" },
            { flat: flatB, tag: "FLAT B", accent: "#FF4D4D" },
          ].map(({ flat, tag, accent }) => {
            const rentPct = (flat.rentMonthly / maxEffective) * 100;
            const maintPct = (flat.maintenanceMonthly / maxEffective) * 100;
            const depPct = (flat.depositBrokerageMonthly / maxEffective) * 100;
            const commPct = (flat.commuteCashMonthly / maxEffective) * 100;
            const timePct = result.includeTimeCost
              ? (flat.timeCostMonthly / maxEffective) * 100
              : 0;

            return (
              <div key={tag} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold" style={{ color: accent }}>
                    {tag}: {flat.name} ({flat.oneWayMins}m/way)
                  </span>
                  <span className="text-white font-extrabold">
                    ₹{flat.effectiveTotalMonthly.toLocaleString("en-IN")}/mo
                  </span>
                </div>

                <div className="h-4 w-full rounded-lg bg-[#0B0D11] border border-[#222836] overflow-hidden flex">
                  <div
                    title={`Base Rent: ₹${flat.rentMonthly.toLocaleString("en-IN")}`}
                    className="h-full transition-all duration-300"
                    style={{ width: `${rentPct}%`, backgroundColor: accent }}
                  />
                  <div
                    title={`Maintenance: ₹${flat.maintenanceMonthly.toLocaleString("en-IN")}`}
                    className="h-full bg-indigo-400 transition-all duration-300"
                    style={{ width: `${maintPct}%` }}
                  />
                  {depPct > 0 && (
                    <div
                      title={`Deposit/Brokerage: ₹${flat.depositBrokerageMonthly.toLocaleString("en-IN")}`}
                      className="h-full bg-pink-400 transition-all duration-300"
                      style={{ width: `${depPct}%` }}
                    />
                  )}
                  <div
                    title={`Commute Cash: ₹${flat.commuteCashMonthly.toLocaleString("en-IN")}`}
                    className="h-full bg-[#FBBF24] transition-all duration-300"
                    style={{ width: `${commPct}%` }}
                  />
                  {timePct > 0 && (
                    <div
                      title={`Time Cost: ₹${flat.timeCostMonthly.toLocaleString("en-IN")}`}
                      className="h-full bg-emerald-400/80 transition-all duration-300"
                      style={{ width: `${timePct}%` }}
                    />
                  )}
                </div>

                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] font-mono text-slate-400">
                  <span>Rent ₹{flat.rentMonthly.toLocaleString("en-IN")}</span>
                  <span>Maint ₹{flat.maintenanceMonthly.toLocaleString("en-IN")}</span>
                  {flat.depositBrokerageMonthly > 0 && (
                    <span className="text-pink-300">
                      Dep/Brok ₹{flat.depositBrokerageMonthly.toLocaleString("en-IN")}
                    </span>
                  )}
                  <span className="text-[#FBBF24]">
                    Commute ₹{flat.commuteCashMonthly.toLocaleString("en-IN")}
                  </span>
                  {result.includeTimeCost && (
                    <span className="text-emerald-300">
                      Time ₹{flat.timeCostMonthly.toLocaleString("en-IN")}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
