"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Clock, Sparkles } from "lucide-react";

interface LifeGridProps {
  flatAName: string;
  flatBName: string;
  daysA: number;
  daysB: number;
  hoursA: number;
  hoursB: number;
  workWeeksA: number;
  workWeeksB: number;
  funComparison: string;
}

export default function LifeGrid({
  flatAName,
  flatBName,
  daysA,
  daysB,
  hoursA,
  hoursB,
  workWeeksA,
  workWeeksB,
  funComparison,
}: LifeGridProps) {
  const [inspectTarget, setInspectTarget] = useState<"A" | "B">("B");
  const totalDots = 365;
  const burnedA = Math.min(totalDots, Math.round(daysA));
  const burnedB = Math.min(totalDots, Math.round(daysB));
  const extraDays = Math.max(0, Number((daysB - daysA).toFixed(1)));

  const inspected =
    inspectTarget === "A"
      ? { name: flatAName, days: daysA, hours: hoursA, weeks: workWeeksA, color: "#22D3EE" }
      : { name: flatBName, days: daysB, hours: hoursB, weeks: workWeeksB, color: "#FF4D4D" };

  return (
    <div className="rounded-2xl bg-[#131720] border border-[#222836] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
            365-Day Interactive Life-Grid
          </p>
          <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#FF4D4D]" />
            24-Hour Full Days Trapped in Traffic
          </h3>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono">
          <button
            type="button"
            onClick={() => setInspectTarget("A")}
            className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border transition cursor-pointer ${
              inspectTarget === "A"
                ? "border-[#22D3EE] bg-[#22D3EE]/10 text-[#22D3EE]"
                : "border-transparent text-[#22D3EE]/80 hover:text-[#22D3EE]"
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#22D3EE]" />
            {flatAName}: <strong>{daysA}d</strong>
          </button>
          <button
            type="button"
            onClick={() => setInspectTarget("B")}
            className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border transition cursor-pointer ${
              inspectTarget === "B"
                ? "border-[#FF4D4D] bg-[#FF4D4D]/10 text-[#FF4D4D]"
                : "border-transparent text-[#FF4D4D]/80 hover:text-[#FF4D4D]"
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF4D4D]" />
            {flatBName}: <strong>{daysB}d</strong>
          </button>
        </div>
      </div>

      {/* Interactive Breakdown Pill */}
      <div className="rounded-xl bg-[#0B0D11] border border-[#222836] px-3 py-2 text-xs font-mono text-slate-200 flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong style={{ color: inspected.color }}>{inspected.name}:</strong>{" "}
          {inspected.days} full 24-hour days = {Math.round(inspected.hours)} hours ={" "}
          <strong className="text-[#FBBF24]">{inspected.weeks} full work weeks</strong> sitting in traffic
        </span>
        <span className="text-[10px] text-slate-400">Hover or tap dots to inspect</span>
      </div>

      {/* 365 Dot Grid */}
      <div
        className="grid gap-[3px]"
        style={{ gridTemplateColumns: "repeat(auto-fill, minmax(9px, 1fr))" }}
        aria-label="365 day year grid"
      >
        {Array.from({ length: totalDots }).map((_, i) => {
          const isA = i < burnedA;
          const isBOnly = i >= burnedA && i < burnedB;
          return (
            <motion.button
              type="button"
              key={i}
              onMouseEnter={() => {
                if (isA) setInspectTarget("A");
                else if (isBOnly) setInspectTarget("B");
              }}
              onClick={() => {
                if (isA) setInspectTarget("A");
                else if (isBOnly) setInspectTarget("B");
              }}
              aria-label={`Day ${i + 1}`}
              initial={false}
              animate={{
                scale: isBOnly ? [1, 1.15, 1] : 1,
                backgroundColor: isA
                  ? "#22D3EE"
                  : isBOnly
                    ? "#FF4D4D"
                    : "#1E2433",
              }}
              transition={{ duration: 0.2 }}
              className="h-2.5 w-2.5 rounded-[2px] cursor-pointer"
            />
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#222836] text-xs">
        <span className="text-slate-300 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
          {funComparison}
        </span>
        {extraDays > 0 && (
          <span className="font-mono text-[#FF4D4D] font-semibold">
            +{extraDays} extra days lost in {flatBName}
          </span>
        )}
      </div>
    </div>
  );
}
