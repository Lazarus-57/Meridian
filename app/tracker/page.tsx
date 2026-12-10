'use client';

import { Suspense, useMemo } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

const MapComponent = dynamic<{ initialView?: { lat: number; lng: number; altitude?: number } }>(
  () => import('@/app/components/MapContainer'),
  {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-screen bg-black text-gray-400">
      Loading Meridian...
    </div>
  ),
  }
);

function TrackerContent() {
  const searchParams = useSearchParams();
  const paramsKey = searchParams.toString();

  const initialView = useMemo(() => {
    const params = new URLSearchParams(paramsKey);
    const view = params.get('view');
    const lat = Number(params.get('lat'));
    const lng = Number(params.get('lng'));
    if (view === 'local' && Number.isFinite(lat) && Number.isFinite(lng)) {
      return { lat, lng, altitude: 1.4 };
    }

    if (view === 'country') {
      const code = (params.get('country') || '').toUpperCase();
      const presets: Record<string, { lat: number; lng: number; altitude: number }> = {
        IN: { lat: 20.5937, lng: 78.9629, altitude: 1.6 },
        US: { lat: 39.8283, lng: -98.5795, altitude: 1.6 },
        JP: { lat: 36.2048, lng: 138.2529, altitude: 1.5 },
        AE: { lat: 23.4241, lng: 53.8478, altitude: 1.7 },
        FR: { lat: 46.2276, lng: 2.2137, altitude: 1.6 },
        AU: { lat: -25.2744, lng: 133.7751, altitude: 1.7 },
        BR: { lat: -14.2350, lng: -51.9253, altitude: 1.8 },
        ZA: { lat: -30.5595, lng: 22.9375, altitude: 1.8 },
      };
      return presets[code];
    }

    return undefined;
  }, [paramsKey]);

  return (
    <div className="h-screen w-screen bg-black flex flex-col overflow-hidden">
      <style jsx global>{`html, body { overflow: hidden; height: 100vh; }`}</style>

      {/* Top Bar */}
      <div className="z-10 px-4 md:px-8 py-3 flex justify-between items-center border-b border-zinc-900">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-[13px] font-light tracking-[0.35em] text-zinc-300 hover:text-white transition-colors duration-300 uppercase">
            Meridian
          </Link>
        </div>
        <div className="text-xs text-zinc-500 font-mono">Mk.2</div>
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        <MapComponent initialView={initialView} />
      </div>
    </div>
  );
}

export default function TrackerPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-screen bg-black text-gray-400">
          Loading Meridian...
        </div>
      }
    >
      <TrackerContent />
    </Suspense>
  );
}
