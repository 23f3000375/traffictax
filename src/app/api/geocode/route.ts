import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() || "";
  if (q.length < 2) {
    return NextResponse.json(
      { ok: true, results: [] },
      {
        headers: {
          "Cache-Control": "public, s-maxage=604800, stale-while-revalidate=2592000",
        },
      }
    );
  }

  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(
    q
  )}&limit=5&lat=20.5937&lon=78.9629`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "TrafficTax/2.0 (https://commute.veervikram.in)" },
    });
    clearTimeout(timer);

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, results: [] },
        {
          headers: {
            "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
          },
        }
      );
    }

    const json = await res.json();
    const features = Array.isArray(json?.features) ? json.features : [];
    const results = features
      .map(
        (f: {
          geometry?: { coordinates?: [number, number] };
          properties?: Record<string, string>;
        }) => {
          const coords = f.geometry?.coordinates;
          if (!coords || coords.length < 2) return null;
          const p = f.properties || {};
          const parts = [p.name, p.city || p.district || p.county, p.state].filter(Boolean);
          return {
            label: parts.join(", ") || "India Location",
            lng: coords[0],
            lat: coords[1],
          };
        }
      )
      .filter(Boolean);

    return NextResponse.json(
      { ok: true, results },
      {
        headers: {
          "Cache-Control": "public, s-maxage=604800, stale-while-revalidate=2592000",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { ok: false, results: [] },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=600",
        },
      }
    );
  }
}
