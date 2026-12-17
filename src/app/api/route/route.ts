import { NextRequest, NextResponse } from "next/server";

function snap3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function buildEstimatedRoute(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number
) {
  const straightKm = haversineKm(fromLat, fromLng, toLat, toLng);
  const roadKm = Math.max(0.8, straightKm * 1.38);
  const freeFlowMins = Math.max(5, Math.round((roadKm / 26) * 60));

  // Build a smooth 5-point curved fallback polyline
  const midLng = (fromLng + toLng) / 2;
  const midLat = (fromLat + toLat) / 2;
  const dx = toLng - fromLng;
  const dy = toLat - fromLat;
  const offsetLat = midLat + dx * 0.08;
  const offsetLng = midLng - dy * 0.08;

  return {
    distanceKm: Number(roadKm.toFixed(1)),
    freeFlowMins,
    coordinates: [
      [fromLng, fromLat],
      [(fromLng + offsetLng) / 2, (fromLat + offsetLat) / 2],
      [offsetLng, offsetLat],
      [(offsetLng + toLng) / 2, (offsetLat + toLat) / 2],
      [toLng, toLat],
    ] as [number, number][],
    isFallback: true,
    isEstimated: true,
  };
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const rawFromLat = Number(sp.get("fromLat"));
  const rawFromLng = Number(sp.get("fromLng"));
  const rawToLat = Number(sp.get("toLat"));
  const rawToLng = Number(sp.get("toLng"));

  if (
    !Number.isFinite(rawFromLat) ||
    !Number.isFinite(rawFromLng) ||
    !Number.isFinite(rawToLat) ||
    !Number.isFinite(rawToLng)
  ) {
    return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
  }

  // Snap to 3 decimal places (~110m grid) so nearby users share CDN cache
  const fromLat = snap3(rawFromLat);
  const fromLng = snap3(rawFromLng);
  const toLat = snap3(rawToLat);
  const toLng = snap3(rawToLng);

  const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${fromLng},${fromLat};${toLng},${toLat}?overview=full&geometries=geojson`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(osrmUrl, {
      signal: controller.signal,
      headers: { "User-Agent": "TrafficTax/2.0 (https://commute.veervikram.in)" },
    });
    clearTimeout(timer);

    if (!res.ok) {
      return NextResponse.json(buildEstimatedRoute(fromLat, fromLng, toLat, toLng), {
        headers: {
          "Cache-Control": "public, s-maxage=604800, stale-while-revalidate=2592000",
        },
      });
    }

    const data = await res.json();
    const route = data?.routes?.[0];
    if (!route || !route.geometry?.coordinates?.length) {
      return NextResponse.json(buildEstimatedRoute(fromLat, fromLng, toLat, toLng), {
        headers: {
          "Cache-Control": "public, s-maxage=604800, stale-while-revalidate=2592000",
        },
      });
    }

    return NextResponse.json(
      {
        distanceKm: Number(Math.max(0.5, route.distance / 1000).toFixed(1)),
        freeFlowMins: Math.max(5, Math.round(route.duration / 60)),
        coordinates: route.geometry.coordinates as [number, number][],
        isFallback: false,
        isEstimated: false,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=604800, stale-while-revalidate=2592000",
        },
      }
    );
  } catch {
    return NextResponse.json(buildEstimatedRoute(fromLat, fromLng, toLat, toLng), {
      headers: {
        "Cache-Control": "public, s-maxage=604800, stale-while-revalidate=2592000",
      },
    });
  }
}
