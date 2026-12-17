"use client";

import React, { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Hand, Lock } from "lucide-react";
import type { LatLngPoint, RouteResult } from "@/lib/routing";

export type ActivePinMode = "office" | "flatA" | "flatB" | null;

interface CommuteMapProps {
  office: LatLngPoint;
  flatA: LatLngPoint;
  flatB: LatLngPoint;
  routeA: RouteResult;
  routeB: RouteResult;
  oneWayMinsA: number;
  oneWayMinsB: number;
  activePin: ActivePinMode;
  onMapPick: (target: "office" | "flatA" | "flatB", lat: number, lng: number) => void;
}

const POSITRON_STYLE = "https://tiles.openfreemap.org/styles/positron";

const FALLBACK_RASTER_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution: "&copy; OpenStreetMap contributors",
    },
  },
  layers: [{ id: "osm-raster", type: "raster", source: "osm" }],
};

function makeMarkerEl(bg: string, label: string, sub: string) {
  const wrap = document.createElement("div");
  wrap.className = "flex flex-col items-center pointer-events-none select-none";
  wrap.innerHTML = `
    <div style="background:${bg};color:#0B0D11;border:2px solid #0B0D11;box-shadow:0 4px 16px rgba(0,0,0,0.45);" class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold whitespace-nowrap">
      ${label} <span style="opacity:0.75">${sub}</span>
    </div>
    <div style="background:${bg};border:2px solid #ffffff;" class="w-3.5 h-3.5 rounded-full mt-0.5 shadow-md"></div>
  `;
  return wrap;
}

export default function CommuteMap({
  office,
  flatA,
  flatB,
  routeA,
  routeB,
  oneWayMinsA,
  oneWayMinsB,
  activePin,
  onMapPick,
}: CommuteMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<{
    office?: maplibregl.Marker;
    flatA?: maplibregl.Marker;
    flatB?: maplibregl.Marker;
  }>({});
  const [mapReady, setMapReady] = useState(false);
  // Mobile scroll-hijack guard: locked by default on touch/mobile until tapped
  const [mobileUnlocked, setMobileUnlocked] = useState(false);

  const activePinRef = useRef(activePin);
  activePinRef.current = activePin;
  const onMapPickRef = useRef(onMapPick);
  onMapPickRef.current = onMapPick;

  const latestRef = useRef({
    office,
    flatA,
    flatB,
    routeA,
    routeB,
    oneWayMinsA,
    oneWayMinsB,
  });
  latestRef.current = {
    office,
    flatA,
    flatB,
    routeA,
    routeB,
    oneWayMinsA,
    oneWayMinsB,
  };

  const syncRoutes = (map: maplibregl.Map) => {
    const p = latestRef.current;
    const srcA = map.getSource("route-a") as maplibregl.GeoJSONSource | undefined;
    if (srcA) {
      srcA.setData({
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: {},
            geometry: { type: "LineString", coordinates: p.routeA.coordinates },
          },
        ],
      });
    }

    const srcB = map.getSource("route-b") as maplibregl.GeoJSONSource | undefined;
    if (srcB) {
      srcB.setData({
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: {},
            geometry: { type: "LineString", coordinates: p.routeB.coordinates },
          },
        ],
      });
    }
  };

  const ensureLayers = (map: maplibregl.Map) => {
    const p = latestRef.current;
    if (!map.getSource("route-b")) {
      map.addSource("route-b", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: [
            {
              type: "Feature",
              properties: {},
              geometry: { type: "LineString", coordinates: p.routeB.coordinates },
            },
          ],
        },
      });
      map.addLayer({
        id: "route-b-glow",
        type: "line",
        source: "route-b",
        paint: { "line-color": "#FF4D4D", "line-width": 8, "line-opacity": 0.25 },
      });
      map.addLayer({
        id: "route-b-line",
        type: "line",
        source: "route-b",
        paint: { "line-color": "#FF4D4D", "line-width": 3.5, "line-opacity": 0.95 },
      });
    }

    if (!map.getSource("route-a")) {
      map.addSource("route-a", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: [
            {
              type: "Feature",
              properties: {},
              geometry: { type: "LineString", coordinates: p.routeA.coordinates },
            },
          ],
        },
      });
      map.addLayer({
        id: "route-a-glow",
        type: "line",
        source: "route-a",
        paint: { "line-color": "#22D3EE", "line-width": 8, "line-opacity": 0.28 },
      });
      map.addLayer({
        id: "route-a-line",
        type: "line",
        source: "route-a",
        paint: { "line-color": "#22D3EE", "line-width": 3.5, "line-opacity": 0.98 },
      });
    }

    syncRoutes(map);
  };

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    maplibregl.setWorkerUrl("/maplibre-gl-worker.js");
    let usedFallback = false;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: POSITRON_STYLE,
      center: [office.lng, office.lat],
      zoom: 12,
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

    const officeMarker = new maplibregl.Marker({
      element: makeMarkerEl("#FBBF24", "OFFICE", ""),
      anchor: "bottom",
    })
      .setLngLat([office.lng, office.lat])
      .addTo(map);

    const flatAMarker = new maplibregl.Marker({
      element: makeMarkerEl("#22D3EE", "FLAT A", `${oneWayMinsA}m`),
      anchor: "bottom",
    })
      .setLngLat([flatA.lng, flatA.lat])
      .addTo(map);

    const flatBMarker = new maplibregl.Marker({
      element: makeMarkerEl("#FF4D4D", "FLAT B", `${oneWayMinsB}m`),
      anchor: "bottom",
    })
      .setLngLat([flatB.lng, flatB.lat])
      .addTo(map);

    markersRef.current = { office: officeMarker, flatA: flatAMarker, flatB: flatBMarker };
    mapRef.current = map;

    map.on("load", () => {
      ensureLayers(map);
      setMapReady(true);
    });

    map.on("error", () => {
      if (!usedFallback) {
        usedFallback = true;
        map.setStyle(FALLBACK_RASTER_STYLE);
        map.once("styledata", () => {
          ensureLayers(map);
          setMapReady(true);
        });
      }
    });

    map.on("click", (e) => {
      const target = activePinRef.current;
      if (target) {
        onMapPickRef.current(target, e.lngLat.lat, e.lngLat.lng);
      }
    });

    return () => {
      officeMarker.remove();
      flatAMarker.remove();
      flatBMarker.remove();
      map.remove();
      mapRef.current = null;
      markersRef.current = {};
      setMapReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.office?.setLngLat([office.lng, office.lat]);
    markersRef.current.flatA?.remove();
    markersRef.current.flatA = new maplibregl.Marker({
      element: makeMarkerEl("#22D3EE", "FLAT A", `${routeA.distanceKm}km · ${oneWayMinsA}m`),
      anchor: "bottom",
    })
      .setLngLat([flatA.lng, flatA.lat])
      .addTo(map);

    markersRef.current.flatB?.remove();
    markersRef.current.flatB = new maplibregl.Marker({
      element: makeMarkerEl("#FF4D4D", "FLAT B", `${routeB.distanceKm}km · ${oneWayMinsB}m`),
      anchor: "bottom",
    })
      .setLngLat([flatB.lng, flatB.lat])
      .addTo(map);

    const bounds = new maplibregl.LngLatBounds();
    bounds.extend([office.lng, office.lat]);
    bounds.extend([flatA.lng, flatA.lat]);
    bounds.extend([flatB.lng, flatB.lat]);
    map.fitBounds(bounds, { padding: 55, maxZoom: 13.5, duration: 650 });

    if (mapReady) {
      syncRoutes(map);
    }
  }, [office, flatA, flatB, routeA, routeB, oneWayMinsA, oneWayMinsB, mapReady]);

  const isEstimated = routeA.isEstimated || routeB.isEstimated;
  const allowTouch = mobileUnlocked || activePin !== null;

  return (
    <div className="relative w-full h-full min-h-[250px] rounded-2xl overflow-hidden border border-[#222836] bg-[#0B0D11]">
      <div
        ref={containerRef}
        className={`w-full h-full ${activePin ? "cursor-crosshair" : ""} ${
          allowTouch ? "pointer-events-auto" : "pointer-events-none md:pointer-events-auto"
        }`}
      />

      {/* Mobile Scroll-Hijack Guard Overlay */}
      {!allowTouch && (
        <button
          type="button"
          onClick={() => setMobileUnlocked(true)}
          className="md:hidden absolute inset-0 z-10 flex items-end justify-end p-3 bg-gradient-to-t from-[#0B0D11]/50 via-transparent to-transparent cursor-pointer"
          aria-label="Tap to Interact with Map"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B0D11]/90 border border-white/20 px-3 py-1.5 text-[11px] font-mono font-semibold text-white shadow-lg">
            <Hand className="w-3.5 h-3.5 text-[#FBBF24]" />
            Tap to Interact with Map
          </span>
        </button>
      )}

      {mobileUnlocked && activePin === null && (
        <button
          type="button"
          onClick={() => setMobileUnlocked(false)}
          className="md:hidden absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1 rounded-full bg-[#0B0D11]/90 border border-white/20 px-2.5 py-1 text-[10px] font-mono font-semibold text-slate-200 shadow-lg"
        >
          <Lock className="w-3 h-3 text-[#FBBF24]" />
          Lock Map to Scroll
        </button>
      )}

      {activePin && (
        <div className="absolute top-3 left-3 z-20 rounded-full bg-[#FBBF24] text-[#0B0D11] px-3 py-1 text-xs font-mono font-bold shadow-lg animate-pulse">
          Tap map to drop{" "}
          {activePin === "office" ? "OFFICE" : activePin === "flatA" ? "FLAT A" : "FLAT B"} pin
        </div>
      )}

      <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-10 flex flex-wrap gap-1.5">
        <span className="rounded-lg bg-[#0B0D11]/85 backdrop-blur-md border border-[#22D3EE]/40 px-2.5 py-1 text-[11px] font-mono text-[#22D3EE]">
          Flat A: {routeA.distanceKm} km · {oneWayMinsA}m
        </span>
        <span className="rounded-lg bg-[#0B0D11]/85 backdrop-blur-md border border-[#FF4D4D]/40 px-2.5 py-1 text-[11px] font-mono text-[#FF4D4D]">
          Flat B: {routeB.distanceKm} km · {oneWayMinsB}m
        </span>
        {isEstimated && (
          <span className="rounded-lg bg-[#0B0D11]/85 backdrop-blur-md border border-amber-400/30 px-2 py-1 text-[10px] font-mono text-amber-300">
            Estimated route
          </span>
        )}
      </div>
    </div>
  );
}
