'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';

// ---- Canvas Starfield Background ----
function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const stars: { x: number; y: number; size: number; speed: number; opacity: number; color: string }[] = [];

    const colors = [
      'rgba(255,255,255,',
      'rgba(255,255,255,',
      'rgba(255,255,255,',
      'rgba(0,217,255,',
      'rgba(16,185,129,',
    ];

    const init = () => {
      stars.length = 0;
      for (let i = 0; i < 400; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 1.8 + 0.3,
          speed: Math.random() * 0.4 + 0.05,
          opacity: Math.random() * 0.7 + 0.1,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      }
    };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      init();
    };

    resize();
    window.addEventListener('resize', resize);

    let animId: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const star of stars) {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `${star.color}${star.opacity})`;
        ctx.fill();
        star.y -= star.speed;
        if (star.y < -2) {
          star.y = canvas.height + 2;
          star.x = Math.random() * canvas.width;
        }
      }
      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      aria-hidden="true"
    />
  );
}

// ---- HUD Scanning Line ----
function ScanLine() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      <div
        className="absolute left-0 w-full h-px"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(0,217,255,0.15), transparent)',
          animation: 'scan-line 8s linear infinite',
        }}
      />
    </div>
  );
}

// ---- Animated Counter ----
function AnimatedCounter({ target, label, suffix = '' }: { target: number; label: string; suffix?: string }) {
  const [count, setCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          const duration = 2000;
          const startTime = performance.now();

          const animate = (currentTime: number) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target, hasAnimated]);

  return (
    <div ref={ref} className="text-center">
      <div className="font-mono text-4xl md:text-5xl font-bold text-cyan-400">
        {count}{suffix}
      </div>
      <div className="text-[10px] text-zinc-500 uppercase tracking-[0.2em] mt-3 font-mono">{label}</div>
    </div>
  );
}

// ---- Feature Card ----
function FeatureCard({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="border border-zinc-800/50 p-6 bg-zinc-900/20 backdrop-blur-sm transition-all duration-300 hover:border-cyan-500/20 hover:bg-cyan-500/5 group">
      <div className="text-2xl text-cyan-500/60 mb-4 group-hover:text-cyan-400 transition-colors">{icon}</div>
      <h3 className="text-sm font-mono uppercase tracking-wider text-zinc-300 mb-3">{title}</h3>
      <p className="text-xs text-zinc-500 leading-relaxed">{description}</p>
    </div>
  );
}

// ---- Module Card (Watcher / Sandbox) ----
function ModuleCard({
  href,
  title,
  subtitle,
  description,
  accentColor,
  icon,
  disabled = false,
}: {
  href: string;
  title: string;
  subtitle: string;
  description: string;
  accentColor: string;
  icon: React.ReactNode;
  disabled?: boolean;
}) {
  const inner = (
    <div
      className={`
        relative group rounded-2xl border p-8 sm:p-10 transition-all duration-500 overflow-hidden
        ${disabled
          ? 'border-zinc-800/40 bg-zinc-900/20 cursor-not-allowed opacity-50'
          : 'border-zinc-700/40 bg-[#0a0d1a]/60 backdrop-blur-md cursor-pointer hover:border-opacity-60 hover:shadow-2xl'
        }
      `}
      style={{
        ['--accent' as string]: accentColor,
      }}
    >
      {/* Subtle corner accent lines */}
      {!disabled && (
        <>
          <div
            className="absolute top-0 left-0 w-16 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            style={{ background: `linear-gradient(90deg, ${accentColor}60, transparent)` }}
          />
          <div
            className="absolute top-0 left-0 w-px h-16 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            style={{ background: `linear-gradient(180deg, ${accentColor}60, transparent)` }}
          />
          <div
            className="absolute bottom-0 right-0 w-16 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            style={{ background: `linear-gradient(270deg, ${accentColor}60, transparent)` }}
          />
          <div
            className="absolute bottom-0 right-0 w-px h-16 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            style={{ background: `linear-gradient(0deg, ${accentColor}60, transparent)` }}
          />
        </>
      )}

      {/* Glow on hover */}
      {!disabled && (
        <div
          className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at center, ${accentColor}08 0%, transparent 70%)`,
          }}
        />
      )}

      <div className="relative z-10">
        {/* Icon */}
        <div className="mb-6 w-12 h-12 rounded-xl flex items-center justify-center border transition-all duration-300"
          style={{
            borderColor: disabled ? 'rgba(63,63,70,0.3)' : `${accentColor}30`,
            background: disabled ? 'rgba(24,24,27,0.3)' : `${accentColor}08`,
          }}
        >
          {icon}
        </div>

        {/* Subtitle */}
        <p className="text-[10px] font-mono uppercase tracking-[0.4em] mb-3"
          style={{ color: disabled ? '#52525b' : `${accentColor}99` }}
        >
          {subtitle}
        </p>

        {/* Title */}
        <h2 className={`text-2xl sm:text-3xl font-extralight uppercase tracking-[0.15em] mb-4 transition-colors duration-300
          ${disabled ? 'text-zinc-600' : 'text-zinc-100 group-hover:text-white'}`}
        >
          {title}
        </h2>

        {/* Description */}
        <p className={`text-sm leading-relaxed max-w-sm ${disabled ? 'text-zinc-700' : 'text-zinc-400'}`}>
          {description}
        </p>

        {/* Bottom action hint */}
        <div className="mt-8 flex items-center gap-3">
          <div className="h-px flex-1 transition-all duration-300"
            style={{
              background: disabled
                ? 'rgba(63,63,70,0.2)'
                : `linear-gradient(90deg, ${accentColor}30, transparent)`,
            }}
          />
          <span className={`text-[10px] font-mono uppercase tracking-[0.3em] transition-colors duration-300
            ${disabled ? 'text-zinc-700' : `text-zinc-500 group-hover:text-zinc-300`}`}
          >
            {disabled ? 'Coming Soon' : 'Enter →'}
          </span>
        </div>
      </div>
    </div>
  );

  if (disabled) return inner;

  return (
    <Link href={href} className="block no-underline">
      {inner}
    </Link>
  );
}

// ---- Main Landing Page ----
export default function LandingPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="bg-[#060a1e] text-[#e0e7ff] min-h-screen"
      style={{ scrollSnapType: 'y mandatory', overflowY: 'auto', height: '100vh' }}>

      {/* ====== HERO ====== */}
      <section className="relative h-screen flex flex-col items-center justify-center overflow-hidden"
        style={{ scrollSnapAlign: 'start' }}>
        <Starfield />
        <ScanLine />

        {/* Grid overlay */}
        <div className="absolute inset-0 pointer-events-none" style={{
          backgroundImage: `
            linear-gradient(rgba(0,217,255,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,217,255,0.03) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
          animation: 'grid-pulse 4s ease-in-out infinite',
        }} />

        {/* Exhaust trail */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px pointer-events-none" style={{
          background: 'linear-gradient(to top, rgba(0,217,255,0.4), rgba(16,185,129,0.1), transparent)',
          animation: 'exhaust-trail 4s ease-out infinite',
        }} />

        {/* Ambient glow orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(0,217,255,0.04) 0%, transparent 70%)' }} />
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.03) 0%, transparent 70%)' }} />

        {/* Hero Content */}
        <div className="relative z-10 flex flex-col items-center text-center px-4 w-full">
          <p
            className="text-xs font-mono text-zinc-500 uppercase mb-8"
            style={{
              letterSpacing: '0.4em',
              animation: mounted ? 'fade-up 1s ease-out 0.2s both' : 'none',
            }}
          >
            Global Spacecraft Surveillance
          </p>

          <h1
            className="text-4xl sm:text-7xl md:text-8xl lg:text-9xl font-extralight uppercase"
            style={{
              animation: mounted ? 'title-reveal 2s ease-out 0.5s both' : 'none',
            }}
          >
            MERIDIAN
          </h1>

          <div
            className="flex items-center justify-center gap-3 mt-4"
            style={{ animation: mounted ? 'fade-up 1s ease-out 1.5s both' : 'none' }}
          >
            <div className="h-px w-16 bg-gradient-to-r from-transparent to-cyan-500/50" />
            <span className="text-emerald-400 text-2xl font-light">.</span>
            <div className="h-px w-16 bg-gradient-to-l from-transparent to-cyan-500/50" />
          </div>

          <p
            className="text-sm md:text-base text-zinc-400 mt-10 max-w-lg font-light leading-relaxed text-center mx-auto"
            style={{ animation: mounted ? 'fade-up 1s ease-out 2s both' : 'none' }}
          >
            80+ spacecraft. 15+ launches. Tracked in real time across the orbital envelope.
          </p>

          {/* ====== MODULE CARDS ====== */}
          <div
            className="mt-14 w-full max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-5 px-2"
            style={{ animation: mounted ? 'fade-up 1s ease-out 2.5s both' : 'none' }}
          >
            <ModuleCard
              href="/watcher"
              title="Watcher"
              subtitle="Orbital Awareness"
              description="Track live satellites, aircraft, and launches. Explore the sky above you or watch the full globe in real time."
              accentColor="#00d9ff"
              icon={
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#00d9ff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" opacity="0.3" />
                  <circle cx="12" cy="12" r="4" />
                  <line x1="12" y1="2" x2="12" y2="6" />
                  <line x1="12" y1="18" x2="12" y2="22" />
                  <line x1="2" y1="12" x2="6" y2="12" />
                  <line x1="18" y1="12" x2="22" y2="12" />
                </svg>
              }
            />
            <ModuleCard
              href="/sandbox"
              title="Sandbox"
              subtitle="Mission Lab"
              description="Simulate orbital trajectories, plan launches, and experiment with mission parameters in an isolated environment."
              accentColor="#10b981"
              disabled={true}
              icon={
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="3" opacity="0.3" />
                  <path d="M8 12 L12 8 L16 12 L12 16 Z" />
                  <circle cx="12" cy="12" r="1.5" fill="#10b981" />
                </svg>
              }
            />
          </div>
        </div>

        {/* Scroll indicator */}
        <div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          style={{ animation: 'scroll-bounce 2s ease-in-out infinite' }}
        >
          <span className="text-[10px] font-mono text-zinc-600 uppercase" style={{ letterSpacing: '0.3em' }}>Scroll</span>
          <div className="w-px h-6 bg-gradient-to-b from-zinc-600 to-transparent" />
        </div>
      </section>

      {/* ====== SYSTEM OVERVIEW ====== */}
      <section className="relative h-screen flex flex-col items-center justify-center overflow-hidden px-6"
        style={{ scrollSnapAlign: 'start' }}>
        <div className="absolute inset-0 bg-gradient-to-b from-[#060a1e] via-[#0a0e27] to-[#060a1e]" />

        <div className="relative z-10 max-w-5xl mx-auto w-full">
          <p className="text-[10px] font-mono text-zinc-600 uppercase text-center mb-16"
            style={{ letterSpacing: '0.4em' }}>
            System Overview
          </p>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 mb-20">
            <AnimatedCounter target={80} label="Satellites Tracked" suffix="+" />
            <AnimatedCounter target={12} label="Space Agencies" suffix="+" />
            <AnimatedCounter target={15} label="Upcoming Launches" />
            <AnimatedCounter target={30} label="Second Refresh" suffix="s" />
          </div>

          {/* Feature cards */}
          <div className="grid md:grid-cols-3 gap-6">
            <FeatureCard
              icon="◎"
              title="Real-Time Propagation"
              description="SGP4 orbital mechanics compute live positions from TLE data every 30 seconds."
            />
            <FeatureCard
              icon="◈"
              title="Multi-Agency Coverage"
              description="NASA, ESA, ISRO, JAXA, CNSA, NOAA and more. Every major space operator tracked."
            />
            <FeatureCard
              icon="◉"
              title="Launch Monitoring"
              description="Upcoming rocket launches from pads worldwide with live countdown timers."
            />
          </div>
        </div>
      </section>

      {/* ====== FOOTER ====== */}
      <section className="relative flex flex-col items-center justify-center px-6 py-24"
        style={{ scrollSnapAlign: 'start', minHeight: '50vh' }}>
        <div className="absolute inset-0 bg-gradient-to-b from-[#060a1e] to-[#04071a]" />

        <div className="relative z-10 text-center">
          <p className="font-mono text-zinc-600 text-[10px] uppercase mb-8"
            style={{ letterSpacing: '0.4em' }}>
            Ready for Acquisition
          </p>

          <Link
            href="/watcher"
            className="inline-block px-8 sm:px-14 py-4 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-sm font-mono uppercase transition-all duration-300 hover:bg-cyan-500/20 hover:border-cyan-400/60 hover:shadow-[0_0_40px_rgba(0,217,255,0.3)]"
            style={{ letterSpacing: '0.3em' }}
          >
            Launch Watcher
          </Link>

          <div className="mt-20 flex items-center justify-center gap-6 text-zinc-700 text-xs font-mono">
            <span>MERIDIAN</span>
            <span className="text-zinc-800">|</span>
            <span>Mk.2</span>
          </div>
        </div>
      </section>
    </div>
  );
}
