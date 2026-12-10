'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const COUNTRY_PRESETS = [
  { code: 'IN', name: 'India', lat: 20.5937, lng: 78.9629 },
  { code: 'US', name: 'United States', lat: 39.8283, lng: -98.5795 },
  { code: 'JP', name: 'Japan', lat: 36.2048, lng: 138.2529 },
  { code: 'AE', name: 'UAE', lat: 23.4241, lng: 53.8478 },
  { code: 'FR', name: 'France', lat: 46.2276, lng: 2.2137 },
  { code: 'AU', name: 'Australia', lat: -25.2744, lng: 133.7751 },
  { code: 'BR', name: 'Brazil', lat: -14.2350, lng: -51.9253 },
  { code: 'ZA', name: 'South Africa', lat: -30.5595, lng: 22.9375 },
];

export default function WatcherPage() {
  const router = useRouter();
  const [geoStatus, setGeoStatus] = useState<'idle' | 'loading' | 'denied'>('idle');
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Small delay to ensure CSS transition triggers after initial render
    const t = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(t);
  }, []);

  const handleSkyAboveMe = () => {
    if (!navigator.geolocation) {
      setGeoStatus('denied');
      return;
    }
    setGeoStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(4);
        const lng = pos.coords.longitude.toFixed(4);
        router.push(`/tracker?view=local&lat=${lat}&lng=${lng}`);
      },
      () => setGeoStatus('denied')
    );
  };

  return (
    <div className="min-h-screen text-white flex flex-col relative overflow-hidden"
      style={{ background: '#050a12' }}
    >
      {/* ── Atmospheric background ── */}
      {/* Deep space radial gradient */}
      <div className="fixed inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 120% 80% at 50% 20%, rgba(8,30,60,0.7) 0%, rgba(5,10,18,0) 60%)',
        }}
      />
      {/* Subtle horizon glow — like looking up from the ground */}
      <div className="fixed inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 100% 40% at 50% 100%, rgba(0,217,255,0.03) 0%, transparent 70%)',
        }}
      />
      {/* Faint star dust — CSS dot pattern */}
      <div className="fixed inset-0 pointer-events-none opacity-40"
        style={{
          backgroundImage: `
            radial-gradient(1px 1px at 15% 25%, rgba(255,255,255,0.25), transparent),
            radial-gradient(1px 1px at 42% 68%, rgba(255,255,255,0.2), transparent),
            radial-gradient(1px 1px at 78% 12%, rgba(255,255,255,0.3), transparent),
            radial-gradient(1px 1px at 55% 45%, rgba(255,255,255,0.15), transparent),
            radial-gradient(1px 1px at 88% 72%, rgba(255,255,255,0.2), transparent),
            radial-gradient(1px 1px at 25% 85%, rgba(255,255,255,0.25), transparent),
            radial-gradient(1px 1px at 65% 32%, rgba(0,217,255,0.2), transparent),
            radial-gradient(1px 1px at 35% 55%, rgba(255,255,255,0.15), transparent),
            radial-gradient(1px 1px at 8% 48%, rgba(255,255,255,0.2), transparent),
            radial-gradient(1px 1px at 92% 38%, rgba(16,185,129,0.15), transparent)
          `,
          backgroundSize: '200px 200px',
        }}
      />

      {/* ── Nav ── */}
      <nav
        className="relative z-10 flex items-center justify-between px-6 sm:px-10 py-5 transition-all duration-1000"
        style={{
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(-10px)',
        }}
      >
        <Link
          href="/"
          className="text-[13px] font-light tracking-[0.35em] text-zinc-400 hover:text-white transition-colors duration-300 uppercase"
        >
          Meridian
        </Link>
        <span className="text-[10px] font-mono text-zinc-700 tracking-[0.3em] uppercase">Mk.2</span>
      </nav>

      {/* ── Main ── */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 pb-20">

        {/* Title cluster — staggered entrance */}
        <div className="text-center mb-14 sm:mb-16">
          <h1
            className="text-4xl sm:text-6xl md:text-7xl font-extralight tracking-[0.2em] uppercase transition-all duration-[1200ms] ease-out"
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(30px)',
              letterSpacing: mounted ? '0.2em' : '0.4em',
              filter: mounted ? 'blur(0)' : 'blur(6px)',
            }}
          >
            Watcher
          </h1>
          <p
            className="mt-5 text-[13px] text-zinc-500 font-light max-w-md mx-auto leading-relaxed transition-all duration-1000 ease-out"
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(15px)',
              transitionDelay: '400ms',
            }}
          >
            Choose your viewpoint into the orbital envelope.
          </p>
        </div>

        {/* ── Three option cards ── stagger from left to right */}
        <div className="w-full max-w-5xl grid gap-4 sm:gap-5 md:grid-cols-3">

          {/* Sky Above Me */}
          <button
            onClick={handleSkyAboveMe}
            className="group relative rounded-2xl border border-zinc-800/50 p-8 sm:p-10 text-left transition-all duration-500 hover:border-emerald-500/25 focus:outline-none focus-visible:ring-1 focus-visible:ring-emerald-500/40"
            style={{
              background: 'rgba(8,14,25,0.6)',
              backdropFilter: 'blur(12px)',
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(24px)',
              transition: 'opacity 800ms ease-out, transform 800ms ease-out, border-color 500ms, background 500ms',
              transitionDelay: mounted ? '600ms' : '0ms',
            }}
          >
            {/* Live indicator dot */}
            <div className="absolute top-7 right-7 flex items-center gap-2">
              <span className="text-[9px] font-mono text-zinc-700 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity duration-300">Live</span>
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/70 group-hover:bg-emerald-400 transition-colors duration-300 shadow-[0_0_6px_rgba(16,185,129,0.4)]" />
            </div>

            <p className="text-[10px] font-mono text-zinc-600 uppercase tracking-[0.3em] mb-5 group-hover:text-emerald-500/60 transition-colors duration-300">
              Local
            </p>
            <h2 className="text-xl sm:text-2xl font-light tracking-wide text-zinc-100 group-hover:text-white transition-colors duration-300 mb-4">
              Sky Above Me
            </h2>
            <p className="text-[13px] text-zinc-500 leading-relaxed group-hover:text-zinc-400 transition-colors duration-300 pr-4">
              {geoStatus === 'loading'
                ? 'Acquiring your position…'
                : 'Center the globe on your live GPS coordinates for immediate airspace awareness.'
              }
            </p>

            {geoStatus === 'denied' && (
              <p className="mt-4 text-[11px] text-rose-400/70">Location denied — try country or globe.</p>
            )}
          </button>

          {/* Select Country */}
          <div
            className="group relative rounded-2xl border border-zinc-800/50 p-8 sm:p-10 transition-all duration-500 hover:border-cyan-500/20"
            style={{
              background: 'rgba(8,14,25,0.6)',
              backdropFilter: 'blur(12px)',
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(24px)',
              transition: 'opacity 800ms ease-out, transform 800ms ease-out, border-color 500ms, background 500ms',
              transitionDelay: mounted ? '750ms' : '0ms',
            }}
          >
            <p className="text-[10px] font-mono text-zinc-600 uppercase tracking-[0.3em] mb-5 group-hover:text-cyan-500/50 transition-colors duration-300">
              Region
            </p>
            <h2 className="text-xl sm:text-2xl font-light tracking-wide text-zinc-100 mb-6">
              Country
            </h2>

            <div className="grid grid-cols-2 gap-2">
              {COUNTRY_PRESETS.map((c) => (
                <Link
                  key={c.code}
                  href={`/tracker?view=country&country=${c.code}`}
                  onMouseEnter={() => setHoveredCountry(c.code)}
                  onMouseLeave={() => setHoveredCountry(null)}
                  className={`
                    rounded-lg px-3 py-3 text-[11px] font-mono tracking-wider text-center transition-all duration-300
                    ${hoveredCountry === c.code
                      ? 'bg-white/[0.06] text-white border border-zinc-600/50'
                      : 'text-zinc-500 border border-transparent hover:text-zinc-300'
                    }
                  `}
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Globe */}
          <Link
            href="/tracker?view=globe"
            className="group relative rounded-2xl border border-zinc-800/50 p-8 sm:p-10 no-underline transition-all duration-500 hover:border-zinc-600/40 flex flex-col"
            style={{
              background: 'rgba(8,14,25,0.6)',
              backdropFilter: 'blur(12px)',
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(24px)',
              transition: 'opacity 800ms ease-out, transform 800ms ease-out, border-color 500ms, background 500ms',
              transitionDelay: mounted ? '900ms' : '0ms',
            }}
          >
            <div className="absolute top-7 right-7">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" className="text-zinc-700 group-hover:text-zinc-400 transition-colors duration-300">
                <path d="M7 17L17 7M17 7H7M17 7V17" />
              </svg>
            </div>

            <p className="text-[10px] font-mono text-zinc-600 uppercase tracking-[0.3em] mb-5 group-hover:text-zinc-500 transition-colors duration-300">
              Full View
            </p>
            <h2 className="text-xl sm:text-2xl font-light tracking-wide text-zinc-100 group-hover:text-white transition-colors duration-300 mb-4">
              Globe
            </h2>
            <p className="text-[13px] text-zinc-500 leading-relaxed group-hover:text-zinc-400 transition-colors duration-300 pr-4 flex-1">
              Open the complete orbital tracking view with all active systems and real-time propagation.
            </p>

            {/* Bottom visual cue */}
            <div className="mt-8 h-px w-full bg-gradient-to-r from-zinc-800/60 via-zinc-700/30 to-transparent group-hover:from-zinc-700/60 group-hover:via-zinc-600/30 transition-all duration-500" />
          </Link>
        </div>
      </main>

      {/* ── Footer ── */}
      <footer
        className="relative z-10 py-8 text-center transition-all duration-1000 ease-out"
        style={{
          opacity: mounted ? 1 : 0,
          transitionDelay: '1100ms',
        }}
      >
        <span className="text-[10px] font-mono text-zinc-800 tracking-[0.3em] uppercase">Meridian</span>
      </footer>
    </div>
  );
}
