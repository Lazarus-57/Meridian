import { NextRequest, NextResponse } from 'next/server';

export const maxDuration = 30;

const CACHE_TTL_MS = 60 * 1000;
const MAX_AIRCRAFT = 500;

let cachedData: { json: any; timestamp: number } | null = null;

// India bounding box for post-fetch filtering
const INDIA_BOUNDS = { lamin: 6, lamax: 36, lomin: 68, lomax: 98 };

// adsb.lol enforces a 250 NM max radius per request; tile India with overlapping 250 NM circles
const INDIA_QUERY_POINTS: Array<[number, number]> = [
  [11, 76],
  [13, 80],
  [19, 73],
  [19, 82],
  [22, 88],
  [24, 73],
  [28, 77],
  [26, 85],
  [26, 92],
  [32, 76],
];

// adsb.lol category string → OpenSky numeric category
const CAT_MAP: Record<string, number> = {
  A1: 1, A2: 2, A3: 3, A4: 4, A5: 5, A6: 6, A7: 7,
  B1: 8, B2: 9, B3: 10, B4: 11, B6: 12, B7: 13,
  C1: 14, C2: 15,
};

export async function GET(_request: NextRequest) {
  try {
    if (cachedData && Date.now() - cachedData.timestamp < CACHE_TTL_MS) {
      return NextResponse.json(cachedData.json, {
        headers: { 'Cache-Control': 'public, s-maxage=15, stale-while-revalidate=10' },
      });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);

    const responses = await Promise.allSettled(
      INDIA_QUERY_POINTS.map(async ([lat, lon]) => {
        const res = await fetch(`https://api.adsb.lol/v2/lat/${lat}/lon/${lon}/dist/250`, {
          headers: { 'User-Agent': 'Meridian-Tracker' },
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`adsb.lol returned ${res.status}`);
        const json = await res.json();
        return (json.ac || []) as any[];
      })
    );

    clearTimeout(timeout);

    const fulfilled = responses.filter(
      (r): r is PromiseFulfilledResult<any[]> => r.status === 'fulfilled'
    );
    if (fulfilled.length === 0) {
      throw new Error('All adsb.lol sector requests failed');
    }

    // Deduplicate across overlapping 250 NM sectors by ICAO24 hex
    const deduped = new Map<string, any>();
    for (const sector of fulfilled) {
      for (const ac of sector.value) {
        if (!ac.hex || deduped.has(ac.hex)) continue;
        if (ac.alt_baro == null || ac.lat == null || ac.lon == null) continue;
        if (ac.alt_baro === 'ground') continue;
        if (ac.lat < INDIA_BOUNDS.lamin || ac.lat > INDIA_BOUNDS.lamax) continue;
        if (ac.lon < INDIA_BOUNDS.lomin || ac.lon > INDIA_BOUNDS.lomax) continue;
        deduped.set(ac.hex, ac);
      }
    }

    const aircraft = Array.from(deduped.values())
      .slice(0, MAX_AIRCRAFT)
      .map((ac) => ({
        icao24: ac.hex,
        callsign: (ac.flight || '').trim(),
        originCountry: ac.r ? ac.r.split('-')[0] : '',
        lat: ac.lat,
        lng: ac.lon,
        // Convert feet → meters to keep frontend interface compatible
        altitude: typeof ac.alt_baro === 'number' ? ac.alt_baro / 3.281 : null,
        // Convert knots → m/s
        velocity: ac.gs != null ? ac.gs / 1.944 : null,
        heading: ac.track ?? ac.true_heading ?? null,
        // Convert ft/min → m/s
        verticalRate: ac.baro_rate != null ? ac.baro_rate / 196.85 : null,
        onGround: false,
        geoAltitude: null,
        squawk: ac.squawk || null,
        category: CAT_MAP[ac.category] ?? 0,
        // Bonus fields from adsb.lol
        registration: ac.r || null,
        aircraftType: ac.t || null,
      }));

    const result = { aircraft, time: Math.floor(Date.now() / 1000) };
    cachedData = { json: result, timestamp: Date.now() };

    return NextResponse.json(result, {
      headers: { 'Cache-Control': 'public, s-maxage=15, stale-while-revalidate=10' },
    });
  } catch (error) {
    console.error('adsb.lol fetch error:', error);

    if (cachedData) {
      return NextResponse.json(cachedData.json, {
        headers: { 'Cache-Control': 'public, s-maxage=10' },
      });
    }

    return NextResponse.json({ error: 'Failed to fetch aircraft data', aircraft: [] }, { status: 502 });
  }
}
