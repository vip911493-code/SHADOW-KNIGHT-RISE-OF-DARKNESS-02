import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { IntroSceneController, mountShadowKnightIntroScene } from '../three/introScene';

interface LogoIntroScreenProps {
  muted: boolean;
  onToggleMute: () => void;
  onUnlockAudio?: () => void;
  onStart: () => void;
}

interface FireWisp {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
  hue: 'crimson' | 'scarlet' | 'amber';
  swayPhase: number;
  swayAmp: number;
}

interface EmberSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  flickerSpeed: number;
  color: string;
}

export const LogoIntroScreen: React.FC<LogoIntroScreenProps> = ({
  muted,
  onToggleMute,
  onUnlockAudio,
  onStart,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const fireCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const controllerRef = useRef<IntroSceneController | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const audioUnlockedRef = useRef(false);

  const [webglFailed, setWebglFailed] = useState(false);
  const [exiting, setExiting] = useState(false);

  const ensureAudioUnlocked = () => {
    if (audioUnlockedRef.current) return;
    audioUnlockedRef.current = true;
    onUnlockAudio?.();
  };

  // 1. 3D Shadow Knight WebGL Intro Scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let controller: IntroSceneController | null = null;
    try {
      controller = mountShadowKnightIntroScene({
        container,
        onContextLost: () => setWebglFailed(true),
        onContextRestored: () => setWebglFailed(false),
      });
      controllerRef.current = controller;
    } catch {
      setWebglFailed(true);
    }

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || !controllerRef.current) return;
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) {
        controllerRef.current.resize(width, height);
      }
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      controllerRef.current?.dispose();
      controllerRef.current = null;
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  // 2. Cinematic Red Fire Plumes & Glowing Particle Canvas
  useEffect(() => {
    const canvas = fireCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = Math.max(1, canvas.clientWidth || window.innerWidth || 960);
    let height = Math.max(1, canvas.clientHeight || window.innerHeight || 540);
    let dpr = Math.min(2, window.devicePixelRatio || 1);

    const resizeCanvas = () => {
      width = Math.max(1, canvas.clientWidth || window.innerWidth || 960);
      height = Math.max(1, canvas.clientHeight || window.innerHeight || 540);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };
    resizeCanvas();

    const observer = new ResizeObserver(() => resizeCanvas());
    observer.observe(canvas);

    const spawnWisp = (randomProgress = false): FireWisp => {
      const isBottomBand = Math.random() < 0.72;
      const x = isBottomBand
        ? Math.random() * width
        : width * (0.08 + Math.random() * 0.45);
      const maxLife = 1.4 + Math.random() * 1.9;
      const life = randomProgress ? Math.random() * maxLife : 0;
      const yBase = isBottomBand ? height + 24 : height * (0.62 + Math.random() * 0.34);
      const r = Math.random();
      const hue: FireWisp['hue'] = r < 0.56 ? 'crimson' : r < 0.88 ? 'scarlet' : 'amber';
      return {
        x,
        y: yBase - (randomProgress ? life * (65 + Math.random() * 55) : 0),
        vx: (Math.random() - 0.45) * 26,
        vy: -(55 + Math.random() * 85),
        radius: Math.max(28, Math.min(width, height) * (0.06 + Math.random() * 0.09)),
        life,
        maxLife,
        hue,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 12 + Math.random() * 24,
      };
    };

    const spawnSpark = (randomY = false): EmberSpark => {
      const palette = ['#ff243c', '#ff4d2e', '#ff7b3b', '#ff1830', '#ffd0a6'];
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 10 + Math.random() * 40,
        vx: (Math.random() - 0.35) * 32,
        vy: -(40 + Math.random() * 110),
        size: 1.1 + Math.random() * 2.7,
        alpha: 0.45 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        flickerSpeed: 3 + Math.random() * 6,
        color: palette[Math.floor(Math.random() * palette.length)],
      };
    };

    const wispCount = 34;
    const sparkCount = 78;
    const wisps: FireWisp[] = Array.from({ length: wispCount }, () => spawnWisp(true));
    const sparks: EmberSpark[] = Array.from({ length: sparkCount }, () => spawnSpark(true));

    let rafId = 0;
    let last = performance.now();

    const renderFrame = (now: number) => {
      const dt = prefersReducedMotion ? 0 : Math.min(0.033, (now - last) / 1000);
      last = now;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Subtle rising crimson fire bed along lower edge
      const floorFire = ctx.createLinearGradient(0, height * 0.58, 0, height);
      floorFire.addColorStop(0, 'rgba(180, 10, 24, 0)');
      floorFire.addColorStop(0.55, 'rgba(165, 14, 28, 0.16)');
      floorFire.addColorStop(1, 'rgba(235, 28, 36, 0.36)');
      ctx.fillStyle = floorFire;
      ctx.fillRect(0, height * 0.58, width, height * 0.42);

      ctx.globalCompositeOperation = 'lighter';

      // Render soft rising fire plumes
      for (let i = 0; i < wisps.length; i++) {
        const w = wisps[i];
        w.life += dt;
        if (w.life >= w.maxLife) {
          wisps[i] = spawnWisp(false);
          continue;
        }
        const t = w.life / w.maxLife;
        const fade = Math.sin(t * Math.PI);
        w.swayPhase += dt * 2.4;
        w.x += (w.vx + Math.sin(w.swayPhase) * w.swayAmp) * dt;
        w.y += w.vy * dt;

        const r = w.radius * (1 - t * 0.42);
        const grad = ctx.createRadialGradient(w.x, w.y, 0, w.x, w.y, r);
        const a = fade * 0.24;
        if (w.hue === 'crimson') {
          grad.addColorStop(0, `rgba(255, 42, 58, ${a})`);
          grad.addColorStop(0.45, `rgba(190, 12, 28, ${a * 0.55})`);
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        } else if (w.hue === 'scarlet') {
          grad.addColorStop(0, `rgba(255, 78, 34, ${a * 0.9})`);
          grad.addColorStop(0.45, `rgba(210, 22, 24, ${a * 0.45})`);
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        } else {
          grad.addColorStop(0, `rgba(255, 148, 64, ${a * 0.72})`);
          grad.addColorStop(0.45, `rgba(225, 42, 24, ${a * 0.38})`);
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(w.x, w.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Render glowing ember particles
      for (let i = 0; i < sparks.length; i++) {
        const s = sparks[i];
        s.phase += dt * s.flickerSpeed;
        s.x += (s.vx + Math.sin(s.phase * 0.7) * 18) * dt;
        s.y += s.vy * dt;

        if (s.y < -18 || s.x < -30 || s.x > width + 30) {
          sparks[i] = spawnSpark(false);
          continue;
        }

        const heightFade = Math.min(1, s.y / (height * 0.22));
        const flicker = 0.55 + 0.45 * Math.sin(s.phase);
        const alpha = s.alpha * flicker * heightFade;

        // Soft bloom halo
        ctx.globalAlpha = alpha * 0.42;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 3.1, 0, Math.PI * 2);
        ctx.fill();

        // Hot core spark
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#fff1e6';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const ctrl = controllerRef.current;
    if (!ctrl) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    ctrl.setPointerTilt(nx, ny);
  };

  const handlePointerLeave = () => {
    controllerRef.current?.setPointerTilt(0, 0);
  };

  const handleTriggerStart = () => {
    if (exiting) return;
    ensureAudioUnlocked();
    setExiting(true);
    transitionTimerRef.current = window.setTimeout(() => {
      onStart();
    }, 360);
  };

  return (
    <section
      aria-label="Shadow Knight Opening Intro"
      onPointerDown={ensureAudioUnlocked}
      onClick={handleTriggerStart}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`absolute inset-0 z-30 overflow-hidden bg-[#050308] cursor-pointer transition-all duration-400 ease-out ${
        exiting ? 'opacity-0 scale-[1.03] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Isolated 3D WebGL Viewport with Smooth Cinematic Zoom-In */}
      <div
        ref={mountRef}
        className="sk-intro-zoom absolute inset-0 h-full w-full"
        aria-hidden="true"
      />

      {/* Graceful Fallback if WebGL is unavailable */}
      {webglFailed && (
        <div
          className="sk-intro-zoom absolute inset-0 bg-[radial-gradient(circle_at_72%_46%,rgba(220,28,56,0.38),rgba(18,10,20,0.94)_48%,#050308_85%)]"
          aria-hidden="true"
        />
      )}

      {/* Atmospheric Contrast Scrims */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050308]/92 via-[#050308]/50 to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050308]/88 via-transparent to-[#050308]/55"
        aria-hidden="true"
      />

      {/* Cinematic Red Fire & Glowing Particle Canvas */}
      <canvas
        ref={fireCanvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      />

      {/* Top-Right Minimal Audio Mute / Unmute Control */}
      <div className="absolute top-3 right-3 sm:top-5 sm:right-6 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            ensureAudioUnlocked();
            onToggleMute();
          }}
          aria-label={muted ? 'Unmute intro audio' : 'Mute intro audio'}
          title={muted ? 'Sound Off' : 'Sound On'}
          className="sk-panel flex h-11 items-center gap-2 rounded-lg px-3 text-zinc-200 hover:border-red-400/70 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 transition-colors cursor-pointer"
        >
          {muted ? <VolumeX className="h-5 w-5 text-red-400" /> : <Volume2 className="h-5 w-5 text-zinc-100" />}
          <span className="hidden sm:inline text-[11px] font-semibold tracking-[0.18em] uppercase text-zinc-300">
            {muted ? 'Muted' : 'Sound'}
          </span>
        </button>
      </div>

      {/* Responsive Left-Center / Mobile-Centered Custom SHADOW KNIGHT Logo & TAP TO CONTINUE */}
      <div className="relative z-10 flex h-full w-full items-center justify-center md:justify-start px-4 sm:px-10 lg:px-16">
        <div className="relative flex w-full max-w-[330px] sm:max-w-[440px] lg:max-w-[540px] flex-col items-center">
          {/* Pulsing Crimson Fire Backlight Behind Logo */}
          <div
            aria-hidden="true"
            className="sk-fire-pulse pointer-events-none absolute -inset-x-6 top-6 bottom-12 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(235,20,38,0.34),rgba(140,8,20,0.12)_54%,transparent_76%)] blur-2xl"
          />

          {/* Custom SHADOW KNIGHT Logo Artwork (Crown + Slashed Silver SHADOW + Crimson KNIGHT + RISE OF DARKNESS) */}
          <div className="sk-logo relative w-full select-none">
            <svg
              viewBox="0 0 640 370"
              role="img"
              aria-label="Shadow Knight: Rise of Darkness"
              className="w-full h-auto overflow-visible drop-shadow-[0_14px_30px_rgba(0,0,0,0.95)]"
            >
              <defs>
                {/* Crimson Neon Glow & Depth Filters */}
                <filter id="sk-art-red-glow" x="-30%" y="-35%" width="160%" height="170%">
                  <feGaussianBlur in="SourceAlpha" stdDeviation="6" result="b1" />
                  <feFlood floodColor="#ff1b2d" floodOpacity="0.85" result="c1" />
                  <feComposite in="c1" in2="b1" operator="in" result="g1" />
                  <feGaussianBlur in="SourceAlpha" stdDeviation="16" result="b2" />
                  <feFlood floodColor="#b8061a" floodOpacity="0.6" result="c2" />
                  <feComposite in="c2" in2="b2" operator="in" result="g2" />
                  <feMerge>
                    <feMergeNode in="g2" />
                    <feMergeNode in="g1" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                <filter id="sk-art-silver-shadow" x="-20%" y="-25%" width="140%" height="150%">
                  <feDropShadow dx="0" dy="5" stdDeviation="3" floodColor="#040204" floodOpacity="0.98" />
                  <feDropShadow dx="0" dy="0" stdDeviation="9" floodColor="#ff192c" floodOpacity="0.52" />
                </filter>

                <filter id="sk-art-flare-glow" x="-40%" y="-200%" width="180%" height="500%">
                  <feGaussianBlur stdDeviation="5" result="fb" />
                  <feMerge>
                    <feMergeNode in="fb" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                {/* Brushed Metallic Silver Face for SHADOW */}
                <linearGradient id="sk-art-silver" x1="15%" y1="0%" x2="85%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="20%" stopColor="#eef2f8" />
                  <stop offset="46%" stopColor="#a6afbf" />
                  <stop offset="52%" stopColor="#586070" />
                  <stop offset="76%" stopColor="#dde3ee" />
                  <stop offset="100%" stopColor="#6c7382" />
                </linearGradient>

                {/* Fierce Jagged Crimson Gradient for KNIGHT */}
                <linearGradient id="sk-art-crimson" x1="0%" y1="0%" x2="10%" y2="100%">
                  <stop offset="0%" stopColor="#ff4048" />
                  <stop offset="32%" stopColor="#f21122" />
                  <stop offset="72%" stopColor="#ba0716" />
                  <stop offset="100%" stopColor="#69020a" />
                </linearGradient>

                {/* Crown Red Metallic Gradient */}
                <linearGradient id="sk-art-crown" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ff3b45" />
                  <stop offset="55%" stopColor="#d90b1c" />
                  <stop offset="100%" stopColor="#6e020b" />
                </linearGradient>

                {/* Horizontal Crimson Flare Beam */}
                <linearGradient id="sk-art-flare-line" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ff1e2d" stopOpacity="0" />
                  <stop offset="22%" stopColor="#e61224" stopOpacity="0.7" />
                  <stop offset="50%" stopColor="#ff9ca6" stopOpacity="1" />
                  <stop offset="78%" stopColor="#e61224" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#ff1e2d" stopOpacity="0" />
                </linearGradient>

                <radialGradient id="sk-art-flare-core" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                  <stop offset="30%" stopColor="#ff404d" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#ff1a2a" stopOpacity="0" />
                </radialGradient>

                {/* Specular Metallic Sweep */}
                <linearGradient id="sk-art-shine" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                  <stop offset="42%" stopColor="#ffffff" stopOpacity="0.1" />
                  <stop offset="50%" stopColor="#ffffff" stopOpacity="0.78" />
                  <stop offset="58%" stopColor="#ffffff" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>

                <clipPath id="sk-art-shadow-clip">
                  <g transform="translate(322, 168) skewX(-10)">
                    <text
                      x="0"
                      y="0"
                      textAnchor="middle"
                      fontFamily="'Cinzel', Georgia, serif"
                      fontWeight="900"
                      fontSize="94"
                      letterSpacing="3"
                    >
                      SHADOW
                    </text>
                  </g>
                </clipPath>
              </defs>

              {/* ===== 1. DYNAMIC SLASH & FLAME SWOOSH BACKDROP ===== */}
              <g aria-hidden="true" filter="url(#sk-art-red-glow)">
                <path
                  d="M72,216 C128,154 205,112 315,102 C255,126 196,158 142,202 Z"
                  fill="#170408"
                  stroke="#df1226"
                  strokeWidth="1.5"
                />
                <path
                  d="M52,232 L134,174 L112,208 L208,152 L176,184 L58,242 Z"
                  fill="#e11226"
                  fillOpacity="0.88"
                />
                <path
                  d="M428,144 L548,108 L496,144 L568,136 L478,164 Z"
                  fill="#d40e22"
                  fillOpacity="0.75"
                />
              </g>

              {/* ===== 2. TILTED RED 3-POINTED CROWN ABOVE SHADOW ===== */}
              <g transform="translate(178, 62) rotate(-13)" filter="url(#sk-art-red-glow)" aria-hidden="true">
                {/* Outer Crown Silhouette */}
                <path
                  d="M-56,28 L-64,-18 L-28,6 L0,-34 L28,6 L64,-18 L56,28 Z"
                  fill="url(#sk-art-crown)"
                  stroke="#ff5c66"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                {/* Dark Cutout Inner Facets */}
                <path
                  d="M-42,19 L-47,-4 L-22,12 L0,-16 L22,12 L47,-4 L42,19 Z"
                  fill="#190205"
                  fillOpacity="0.72"
                />
                {/* Crown Base Band */}
                <rect x="-54" y="25" width="108" height="7" rx="2" fill="#e01224" stroke="#ff7a82" strokeWidth="1" />
                {/* Glowing Tip Jewels */}
                <circle cx="-64" cy="-21" r="4.8" fill="#ff3342" stroke="#ffc2c7" strokeWidth="1" />
                <circle cx="0" cy="-37" r="6" fill="#ff3342" stroke="#ffd6da" strokeWidth="1.2" />
                <circle cx="64" cy="-21" r="4.8" fill="#ff3342" stroke="#ffc2c7" strokeWidth="1" />
              </g>

              {/* ===== 3. METALLIC SILVER SLASHED "SHADOW" WORDMARK ===== */}
              <g filter="url(#sk-art-silver-shadow)">
                <g transform="translate(322, 168) skewX(-10)">
                  {/* Heavy Obsidian Extrusion */}
                  <text
                    x="0"
                    y="6"
                    textAnchor="middle"
                    fontFamily="'Cinzel', Georgia, serif"
                    fontWeight="900"
                    fontSize="94"
                    letterSpacing="3"
                    fill="#080204"
                    stroke="#080204"
                    strokeWidth="9"
                    strokeLinejoin="round"
                  >
                    SHADOW
                  </text>
                  {/* Fiery Crimson Edge Stroke */}
                  <text
                    x="0"
                    y="0"
                    textAnchor="middle"
                    fontFamily="'Cinzel', Georgia, serif"
                    fontWeight="900"
                    fontSize="94"
                    letterSpacing="3"
                    fill="none"
                    stroke="#b30b1d"
                    strokeWidth="4.5"
                    strokeLinejoin="round"
                  >
                    SHADOW
                  </text>
                  {/* Dark Steel Chisel Rim */}
                  <text
                    x="0"
                    y="0"
                    textAnchor="middle"
                    fontFamily="'Cinzel', Georgia, serif"
                    fontWeight="900"
                    fontSize="94"
                    letterSpacing="3"
                    fill="none"
                    stroke="#1c202a"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  >
                    SHADOW
                  </text>
                  {/* Metallic Brushed Silver Fill */}
                  <text
                    x="0"
                    y="0"
                    textAnchor="middle"
                    fontFamily="'Cinzel', Georgia, serif"
                    fontWeight="900"
                    fontSize="94"
                    letterSpacing="3"
                    fill="url(#sk-art-silver)"
                  >
                    SHADOW
                  </text>
                </g>

                {/* Animated Silver Sheen Sweep */}
                <g clipPath="url(#sk-art-shadow-clip)" aria-hidden="true">
                  <g className="sk-shine">
                    <rect
                      x="0"
                      y="60"
                      width="150"
                      height="140"
                      transform="skewX(-24)"
                      fill="url(#sk-art-shine)"
                    />
                  </g>
                </g>
              </g>

              {/* ===== 4. FIERCE CRIMSON RED "KNIGHT" WORDMARK ===== */}
              <g filter="url(#sk-art-red-glow)">
                {/* Sharp Sweeping Crimson Wing Slash Tails */}
                <path
                  d="M78,284 L126,246 L112,262 L72,294 Z M488,218 L576,184 L526,216 L562,216 L496,238 Z"
                  fill="#ef1224"
                  aria-hidden="true"
                />

                <g transform="translate(320, 268) skewX(-11)">
                  {/* Deep Black Shadow Base */}
                  <text
                    x="0"
                    y="6"
                    textAnchor="middle"
                    fontFamily="'Cinzel', Georgia, serif"
                    fontWeight="900"
                    fontSize="102"
                    letterSpacing="3"
                    fill="#090103"
                    stroke="#090103"
                    strokeWidth="10"
                    strokeLinejoin="round"
                  >
                    KNIGHT
                  </text>
                  {/* Bright Ember Outline */}
                  <text
                    x="0"
                    y="0"
                    textAnchor="middle"
                    fontFamily="'Cinzel', Georgia, serif"
                    fontWeight="900"
                    fontSize="102"
                    letterSpacing="3"
                    fill="none"
                    stroke="#ff626b"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  >
                    KNIGHT
                  </text>
                  {/* Main Crimson Red Fill */}
                  <text
                    x="0"
                    y="0"
                    textAnchor="middle"
                    fontFamily="'Cinzel', Georgia, serif"
                    fontWeight="900"
                    fontSize="102"
                    letterSpacing="3"
                    fill="url(#sk-art-crimson)"
                  >
                    KNIGHT
                  </text>
                </g>
              </g>

              {/* ===== 5. RISE OF DARKNESS SUBTITLE & RED FLARE BEAM ===== */}
              <g className="sk-sub">
                {/* Flanking Crimson Lines */}
                <line x1="78" y1="308" x2="152" y2="308" stroke="#e61428" strokeWidth="2.2" />
                <line x1="488" y1="308" x2="562" y2="308" stroke="#e61428" strokeWidth="2.2" />

                <text
                  x="320"
                  y="314"
                  textAnchor="middle"
                  fontFamily="'Cinzel', 'Plus Jakarta Sans', sans-serif"
                  fontWeight="700"
                  fontSize="19"
                  letterSpacing="8"
                  fill="#f3f5fa"
                  filter="url(#sk-art-silver-shadow)"
                >
                  RISE OF DARKNESS
                </text>

                {/* Glowing Crimson Horizontal Lens Flare */}
                <g filter="url(#sk-art-flare-glow)" aria-hidden="true">
                  <rect x="70" y="334" width="500" height="2.6" rx="1.3" fill="url(#sk-art-flare-line)" />
                  <ellipse cx="320" cy="335.3" rx="34" ry="8" fill="url(#sk-art-flare-core)" />
                  <circle cx="320" cy="335.3" r="3.4" fill="#ffffff" />
                </g>
              </g>
            </svg>
          </div>

          {/* TAP TO CONTINUE Button */}
          <div
            className="mt-3 sm:mt-5"
            style={{
              animation: 'introFadeUp 700ms cubic-bezier(0.16, 1, 0.3, 1) 700ms both',
            }}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleTriggerStart();
              }}
              className="sk-breathe group relative inline-flex min-h-[46px] items-center justify-center gap-3.5 rounded-md border border-red-400/35 bg-[#0a060b]/85 px-7 sm:px-9 py-2.5 sm:py-3 text-xs sm:text-sm font-display font-bold tracking-[0.34em] text-[#f3eef6] transition-transform duration-150 hover:border-red-400/80 hover:bg-[#16080f]/90 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-400 cursor-pointer whitespace-nowrap"
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 rotate-45 bg-[#ff1e34] shadow-[0_0_12px_#ff1e34] transition-transform duration-150 group-hover:rotate-90"
              />
              <span>TAP TO CONTINUE</span>
              <span
                aria-hidden="true"
                className="h-2 w-2 rotate-45 bg-[#ff1e34] shadow-[0_0_12px_#ff1e34] transition-transform duration-150 group-hover:rotate-90"
              />
            </button>
          </div>
        </div>
      </div>

      {/* Quiet Bottom-Left Legal Mark */}
      <div className="pointer-events-none absolute bottom-3 left-5 sm:left-10 lg:left-16 z-10 text-[10px] tracking-[0.18em] text-[#8d8796]">
        © 2026 SHADOW KNIGHT
      </div>
    </section>
  );
};
