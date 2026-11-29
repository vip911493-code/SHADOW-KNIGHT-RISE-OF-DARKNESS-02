import React, { useEffect, useRef, useState } from 'react';
import { RotateCw, Sparkles } from 'lucide-react';
import { getHeroArtworkPath } from '../game/heroes';
import { HeroDef } from '../game/types';
import {
  LobbySceneController,
  mountShadowKnightLobbyScene,
} from '../three/lobbyScene';

interface Hero3DPreviewProps {
  hero: HeroDef;
  weaponGlowColor?: string | null;
  locked?: boolean;
  flourishTrigger?: number;
  defaultMode?: '3d' | '2d';
  compact?: boolean;
  className?: string;
}

export const Hero3DPreview: React.FC<Hero3DPreviewProps> = ({
  hero,
  weaponGlowColor = null,
  locked = false,
  flourishTrigger = 0,
  defaultMode = '3d',
  compact = false,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<LobbySceneController | null>(null);
  const dragRef = useRef<{ active: boolean; lastX: number }>({
    active: false,
    lastX: 0,
  });

  const [viewMode, setViewMode] = useState<'3d' | '2d'>(defaultMode);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const effectiveView = webglUnavailable ? '2d' : viewMode;
  const accent = weaponGlowColor || hero.color;

  useEffect(() => {
    if (effectiveView !== '3d') return;
    const container = mountRef.current;
    if (!container) return;

    let ctrl: LobbySceneController | null = null;
    try {
      ctrl = mountShadowKnightLobbyScene({
        container,
        initialHeroColor: hero.color,
        initialWeaponColor: weaponGlowColor,
        onContextLost: () => setWebglUnavailable(true),
      });
      controllerRef.current = ctrl;
      setWebglUnavailable(false);
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && ctrl) {
        ctrl.resize(rect.width, rect.height);
      }
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      ctrl?.dispose();
      controllerRef.current = null;
    };
    // Mount once while in 3D mode; theme updates go via setHeroTheme below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveView]);

  useEffect(() => {
    const ctrl = controllerRef.current;
    if (!ctrl) return;
    ctrl.setHeroTheme(hero.color, weaponGlowColor);
    ctrl.triggerShowcasePose();
  }, [hero.color, hero.id, weaponGlowColor]);

  useEffect(() => {
    if (flourishTrigger > 0) {
      controllerRef.current?.triggerShowcasePose();
    }
  }, [flourishTrigger]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const ctrl = controllerRef.current;
    if (!ctrl) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      ctrl.setPointerTilt(nx, ny);
    }
    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.lastX;
      dragRef.current.lastX = e.clientX;
      ctrl.addOrbitImpulse(dx * 0.012);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = { active: true, lastX: e.clientX };
    controllerRef.current?.triggerShowcasePose();
  };

  const handlePointerEnd = () => {
    dragRef.current.active = false;
  };

  return (
    <div
      className={`relative overflow-hidden rounded-xl border bg-[#07070c] select-none ${className}`}
      style={{
        borderColor: `${accent}55`,
        boxShadow: `0 0 28px ${accent}22, inset 0 0 24px rgba(0,0,0,0.75)`,
      }}
    >
      {/* Top toolbar (no backdrop-blur over WebGL canvas) */}
      <div className="absolute top-2.5 left-2.5 right-2.5 z-20 flex items-center justify-between gap-2 pointer-events-none">
        <span
          className="rounded border px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase bg-[#0a0a12]/90"
          style={{
            borderColor: `${accent}66`,
            color: accent,
          }}
        >
          {effectiveView === '3d' ? '3D Live Pose' : '2D Full Art'}
        </span>

        <div className="flex items-center gap-1.5 pointer-events-auto">
          {effectiveView === '3d' && (
            <button
              type="button"
              onClick={() => controllerRef.current?.triggerShowcasePose()}
              title="Trigger Heroic Pose"
              aria-label="Trigger Heroic Pose"
              className="inline-flex h-7 items-center gap-1 rounded border border-white/20 bg-[#0b0b14]/90 px-2 text-[10px] font-semibold text-zinc-200 hover:border-white/50 hover:text-white transition-colors cursor-pointer"
            >
              <Sparkles className="h-3 w-3" />
              {!compact && <span>Pose</span>}
            </button>
          )}
          {!webglUnavailable && (
            <button
              type="button"
              onClick={() => setViewMode((m) => (m === '3d' ? '2d' : '3d'))}
              className="inline-flex h-7 items-center gap-1 rounded border border-amber-400/45 bg-[#120e14]/90 px-2.5 text-[10px] font-bold text-amber-200 hover:border-amber-300 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCw className="h-3 w-3" />
              <span>{effectiveView === '3d' ? '2D Art' : '3D View'}</span>
            </button>
          )}
        </div>
      </div>

      {effectiveView === '3d' ? (
        <div
          ref={mountRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerLeave={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          className="h-full w-full min-h-[210px] cursor-grab active:cursor-grabbing"
          style={{ touchAction: 'none' }}
        />
      ) : (
        <div
          className="relative flex h-full w-full min-h-[210px] items-center justify-center p-4"
          style={{
            background: `radial-gradient(circle at 50% 42%, ${accent}30 0%, ${hero.bgTop}cc 48%, #07070d 100%)`,
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-5 left-1/2 h-4 w-[62%] -translate-x-1/2 rounded-full blur-sm"
            style={{
              background: `radial-gradient(ellipse at center, ${accent}66 0%, rgba(0,0,0,0.85) 70%, transparent 100%)`,
            }}
          />
          <img
            src={getHeroArtworkPath(hero.id)}
            alt={`${hero.name} full-body artwork`}
            referrerPolicy="no-referrer"
            draggable={false}
            className={`relative z-10 h-full w-full max-h-[260px] object-contain object-center transition-transform duration-300 ${
              locked ? 'opacity-50 grayscale-[35%]' : 'opacity-100'
            }`}
            style={{
              filter: `drop-shadow(0 10px 20px rgba(0,0,0,0.92)) drop-shadow(0 0 14px ${accent}44)`,
            }}
          />
        </div>
      )}

      {/* Subtle corner badge when 3D is active */}
      {effectiveView === '3d' && (
        <div className="pointer-events-none absolute bottom-2 left-2.5 right-2.5 z-20 flex items-center justify-between text-[10px] text-zinc-400">
          <span>Drag to rotate · Tap to flourish</span>
          {locked && (
            <span className="font-semibold text-amber-300">Locked Hero</span>
          )}
        </div>
      )}
    </div>
  );
};
