export interface LatLngPoint {
  label: string;
  lat: number;
  lng: number;
}

export interface CityPreset {
  id: string;
  city: string;
  office: LatLngPoint;
  flatA: LatLngPoint & { rent: number; maintenance: number };
  flatB: LatLngPoint & { rent: number; maintenance: number };
}

export const INDIAN_CITY_PRESETS: CityPreset[] = [
  {
    id: "blr",
    city: "Bengaluru",
    office: {
      label: "Ecospace ORR, Bengaluru",
      lat: 12.9279,
      lng: 77.6801,
    },
    flatA: {
      label: "Bellandur",
      lat: 12.9304,
      lng: 77.6784,
      rent: 26000,
      maintenance: 3500,
    },
    flatB: {
      label: "Whitefield",
      lat: 12.9698,
      lng: 77.7499,
      rent: 18000,
      maintenance: 2500,
    },
  },
  {
    id: "bom",
    city: "Mumbai",
    office: {
      label: "Bandra Kurla Complex (BKC)",
      lat: 19.0653,
      lng: 72.8682,
    },
    flatA: {
      label: "Santacruz East",
      lat: 19.0816,
      lng: 72.8414,
      rent: 38000,
      maintenance: 4000,
    },
    flatB: {
      label: "Thane West",
      lat: 19.2183,
      lng: 72.9781,
      rent: 22000,
      maintenance: 2500,
    },
  },
  {
    id: "del",
    city: "Delhi NCR",
    office: {
      label: "DLF Cyber City, Gurugram",
      lat: 28.495,
      lng: 77.0895,
    },
    flatA: {
      label: "DLF Phase 3",
      lat: 28.4917,
      lng: 77.0974,
      rent: 24000,
      maintenance: 3000,
    },
    flatB: {
      label: "Sohna Road",
      lat: 28.4089,
      lng: 77.0422,
      rent: 15000,
      maintenance: 2000,
    },
  },
  {
    id: "pnq",
    city: "Pune",
    office: {
      label: "Hinjewadi Phase 2",
      lat: 18.5913,
      lng: 73.7186,
    },
    flatA: {
      label: "Wakad",
      lat: 18.5987,
      lng: 73.7611,
      rent: 22000,
      maintenance: 2500,
    },
    flatB: {
      label: "Kothrud",
      lat: 18.5074,
      lng: 73.8077,
      rent: 16000,
      maintenance: 1800,
    },
  },
  {
    id: "maa",
    city: "Chennai",
    office: {
      label: "TIDEL Park, OMR",
      lat: 12.9896,
      lng: 80.2484,
    },
    flatA: {
      label: "Velachery",
      lat: 12.9815,
      lng: 80.218,
      rent: 20000,
      maintenance: 2200,
    },
    flatB: {
      label: "Tambaram",
      lat: 12.9249,
      lng: 80.1,
      rent: 12000,
      maintenance: 1500,
    },
  },
  {
    id: "hyd",
    city: "Hyderabad",
    office: {
      label: "HITEC City, Cyber Towers",
      lat: 17.4504,
      lng: 78.3808,
    },
    flatA: {
      label: "Madhapur",
      lat: 17.4483,
      lng: 78.3915,
      rent: 24000,
      maintenance: 3000,
    },
    flatB: {
      label: "Miyapur",
      lat: 17.4968,
      lng: 78.3614,
      rent: 14000,
      maintenance: 1800,
    },
  },
];

export interface RouteResult {
  distanceKm: number;
  freeFlowMins: number;
  coordinates: [number, number][];
  isFallback: boolean;
  isEstimated?: boolean;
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

export function buildFallbackRoute(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number
): RouteResult {
  const straightKm = haversineKm(fromLat, fromLng, toLat, toLng);
  const roadKm = Math.max(0.8, straightKm * 1.38);
  const freeFlowMins = Math.max(5, Math.round((roadKm / 26) * 60));
  return {
    distanceKm: Number(roadKm.toFixed(1)),
    freeFlowMins,
    coordinates: [
      [fromLng, fromLat],
      [toLng, toLat],
    ],
    isFallback: true,
    isEstimated: true,
  };
}

export async function fetchRoadRoute(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number
): Promise<RouteResult> {
  const url = `/api/route?fromLat=${fromLat}&fromLng=${fromLng}&toLat=${toLat}&toLng=${toLng}`;
  try {
    const res = await fetch(url);
    if (!res.ok) return buildFallbackRoute(fromLat, fromLng, toLat, toLng);
    const data = await res.json();
    if (!data?.coordinates?.length) {
      return buildFallbackRoute(fromLat, fromLng, toLat, toLng);
    }
    return data as RouteResult;
  } catch {
    return buildFallbackRoute(fromLat, fromLng, toLat, toLng);
  }
}

export interface PhotonPlace {
  label: string;
  lat: number;
  lng: number;
}

export async function searchIndiaPlaces(query: string): Promise<PhotonPlace[]> {
  if (!query || query.trim().length < 2) return [];
  try {
    const res = await fetch(`/api/geocode?q=${encodeURIComponent(query.trim())}`);
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json?.results) ? json.results : [];
  } catch {
    return [];
  }
}
