"use client";

import React, { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Check, Copy, Download, X } from "lucide-react";
import type { ComparisonResult } from "@/lib/commuteMath";

interface ShareReceiptModalProps {
  open: boolean;
  onClose: () => void;
  city: string;
  officeLabel: string;
  result: ComparisonResult;
}

export default function ShareReceiptModal({
  open,
  onClose,
  city,
  officeLabel,
  result,
}: ShareReceiptModalProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const { flatA, flatB } = result;

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        skipFonts: true,
      });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = "traffictax-reality-receipt.png";
      a.click();
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyText = async () => {
    const text = [
      `🧾 TrafficTax Reality Check (${city} → ${officeLabel})`,
      `${flatA.name}: ₹${flatA.effectiveTotalMonthly.toLocaleString("en-IN")}/mo · ${flatA.lifeDaysBurned} full days/yr in traffic`,
      `${flatB.name}: ₹${flatB.effectiveTotalMonthly.toLocaleString("en-IN")}/mo · ${flatB.lifeDaysBurned} full days/yr in traffic`,
      `Verdict: ${result.verdictStamp} — Calculated on commute.veervikram.in`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-[#131720] border border-[#222836] p-4 space-y-3 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-white">
            Traffic Tax Reality Receipt
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div
          ref={cardRef}
          className="rounded-2xl bg-[#0B0D11] border border-[#222836] p-5 space-y-4 text-slate-100"
        >
          <div className="flex items-center justify-between border-b border-dashed border-[#222836] pb-3">
            <div>
              <p className="font-display text-lg font-extrabold tracking-tight text-white">
                TrafficTax
              </p>
              <p className="text-[11px] font-mono text-slate-400 truncate max-w-[230px]">
                {city} → {officeLabel}
              </p>
            </div>
            <span className="rounded-full bg-[#FBBF24]/15 border border-[#FBBF24]/40 px-2.5 py-1 text-[10px] font-mono font-bold text-[#FBBF24]">
              AUTOPSY
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div className="rounded-xl bg-[#131720] border border-[#22D3EE]/30 p-3">
              <p className="text-[#22D3EE] font-bold truncate">{flatA.name}</p>
              <p className="text-lg font-extrabold text-white mt-1">
                ₹{flatA.effectiveTotalMonthly.toLocaleString("en-IN")}
              </p>
              <p className="text-[10px] text-slate-400">
                Housing ₹{((flatA.rentMonthly + flatA.maintenanceMonthly + flatA.depositBrokerageMonthly) / 1000).toFixed(1)}k + Cab/Fuel ₹
                {(flatA.commuteCashMonthly / 1000).toFixed(1)}k
              </p>
              <p className="text-[11px] text-[#22D3EE] font-bold mt-2">
                {flatA.lifeDaysBurned} DAYS / YR
              </p>
            </div>

            <div className="rounded-xl bg-[#131720] border border-[#FF4D4D]/30 p-3">
              <p className="text-[#FF4D4D] font-bold truncate">{flatB.name}</p>
              <p className="text-lg font-extrabold text-white mt-1">
                ₹{flatB.effectiveTotalMonthly.toLocaleString("en-IN")}
              </p>
              <p className="text-[10px] text-slate-400">
                Housing ₹{((flatB.rentMonthly + flatB.maintenanceMonthly + flatB.depositBrokerageMonthly) / 1000).toFixed(1)}k + Cab/Fuel ₹
                {(flatB.commuteCashMonthly / 1000).toFixed(1)}k
              </p>
              <p className="text-[11px] text-[#FF4D4D] font-bold mt-2">
                {flatB.lifeDaysBurned} DAYS / YR
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[#131720] border border-[#222836] p-3 text-center space-y-1">
            <p className="font-mono text-xs font-bold text-[#FBBF24]">
              {result.verdictStamp}
            </p>
            <p className="text-[11px] text-slate-300 leading-snug">
              {result.verdictHeadline}
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-dashed border-[#222836] pt-3 text-[10px] font-mono text-slate-400">
            <span>Calculated on commute.veervikram.in</span>
            <span>veervikram.in</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-[#FBBF24] hover:bg-amber-300 text-[#0B0D11] font-bold text-xs py-2.5 px-3 cursor-pointer disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5" />
            {downloading ? "Exporting..." : "Download PNG"}
          </button>

          <button
            type="button"
            onClick={handleCopyText}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-[#1E2433] hover:bg-[#2A3246] text-white font-semibold text-xs py-2.5 px-3 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#A3E635]" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Roast Text
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
