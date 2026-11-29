import React, { useEffect, useRef, useState } from 'react';
import {
  CUSTOMIZE_TABS,
  CustomOptionId,
  CustomizeTab,
  getCustomOptionDef,
  getCustomOptionsByTab,
  getEmptyHeroCustomState,
} from '../game/customization';
import { getHeroArtworkPath } from '../game/heroes';
import {
  COMBO_DEFS,
  SHADOW_ELEMENTS,
  drawFighter,
  easeOutCubic,
  getElementForHero,
  getShadowWeaponForHero,
  idlePose,
  initCloth,
  poseLerp,
  updCloth,
} from '../game/shadowFighter';
import { HeroDef, SaveData } from '../game/types';
import { getLegendaryWeapon } from '../game/weapons';

interface CustomizeModalProps {
  hero: HeroDef;
  saveData: SaveData;
  feedback: string | null;
  onUnlockOrEquip: (
    heroId: string,
    category: CustomizeTab,
    optionId: CustomOptionId
  ) => void;
  onClose: () => void;
}

export const CustomizeModal: React.FC<CustomizeModalProps> = ({
  hero,
  saveData,
  feedback,
  onUnlockOrEquip,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<CustomizeTab>('armor');
  const [slashBurstUntil, setSlashBurstUntil] = useState<number>(0);
  const [showLiveRig, setShowLiveRig] = useState<boolean>(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const customState =
    saveData.customizations[hero.id] ?? getEmptyHeroCustomState();
  const equippedWeapon = getLegendaryWeapon(saveData.equippedWeapon);
  const options = getCustomOptionsByTab(activeTab);
  const activeAura = getCustomOptionDef(customState.equipped.aura);
  const activeSkin = getCustomOptionDef(customState.equipped.skin);
  const auraColor = activeAura?.swatchColor ?? activeSkin?.swatchColor ?? hero.color;

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();
    const weapon = getShadowWeaponForHero(hero.id);
    const el = SHADOW_ELEMENTS[getElementForHero(hero.id)];
    const rig = {
      x: 140,
      y: 260,
      f: 1 as const,
      scale: 1,
      t: 0,
      pose: idlePose(0, weapon),
      el,
      heroId: hero.id,
      custom: customState.equipped,
      weapon,
      weaponGlowColor: equippedWeapon?.glowColor ?? null,
      cape: null,
      scarf: null,
    };
    initCloth(rig, 34);

    let stageW = Math.max(200, stage.clientWidth || 260);
    let stageH = Math.max(250, stage.clientHeight || 320);

    const syncCanvas = () => {
      stageW = Math.max(200, stage.clientWidth || 260);
      stageH = Math.max(250, stage.clientHeight || 320);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(stageW * dpr);
      const targetH = Math.round(stageH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };
    syncCanvas();

    const observer = new ResizeObserver(syncCanvas);
    observer.observe(stage);

    const renderPreview = (now: number) => {
      const t = (now - start) / 1000;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = stageW;
      const h = stageH;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, hero.bgTop);
      bg.addColorStop(0.8, hero.bgBottom);
      bg.addColorStop(1, '#06060b');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Ambient radial aura behind character
      const rad = ctx.createRadialGradient(w * 0.5, h * 0.48, 8, w * 0.5, h * 0.48, w * 0.55);
      rad.addColorStop(0, `${auraColor}44`);
      rad.addColorStop(0.65, `${auraColor}12`);
      rad.addColorStop(1, 'transparent');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);

      // Ground pedestal
      const floorY = h - 28;
      ctx.fillStyle = '#07070d';
      ctx.fillRect(0, floorY, w, 28);
      ctx.strokeStyle = `${auraColor}88`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, floorY);
      ctx.lineTo(w, floorY);
      ctx.stroke();

      // Animated aura particles
      for (let i = 0; i < 10; i++) {
        const cycle = (t * 0.8 + i * 0.13) % 1;
        const px = w * 0.5 + Math.sin(t * 2.4 + i * 1.4) * (w * 0.24);
        const py = floorY - 6 - cycle * (h * 0.72);
        ctx.globalAlpha = (1 - cycle) * 0.7;
        ctx.fillStyle = i % 2 === 0 ? auraColor : '#ffffff';
        ctx.beginPath();
        ctx.arc(px, py, (1 - cycle) * 2.6 + 1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      const slashing = now < slashBurstUntil;
      if (slashing || showLiveRig) {
        const scalePx = Math.min(h * 0.13, w * 0.16);
        rig.x = w * 0.48;
        rig.y = floorY;
        rig.t = t;
        rig.custom = customState.equipped;
        rig.weaponGlowColor = equippedWeapon?.glowColor ?? null;
        if (slashing) {
          const p = 1 - Math.max(0, Math.min(1, (slashBurstUntil - now) / 560));
          const A = COMBO_DEFS[0];
          if (p < 0.35) {
            rig.pose = poseLerp(idlePose(t, weapon), A.wind, easeOutCubic(p / 0.35));
          } else if (p < 0.65) {
            rig.pose = poseLerp(A.wind, A.strike, easeOutCubic((p - 0.35) / 0.3), true);
          } else {
            rig.pose = poseLerp(A.strike, idlePose(t, weapon), easeOutCubic((p - 0.65) / 0.35));
          }
        } else {
          rig.pose = idlePose(t, weapon);
        }
        updCloth(rig, floorY, scalePx);
        drawFighter(ctx, rig, { scalePx, dpr });
      }

      ctx.restore();
      rafId = requestAnimationFrame(renderPreview);
    };

    rafId = requestAnimationFrame(renderPreview);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [
    auraColor,
    customState.equipped,
    equippedWeapon?.glowColor,
    hero,
    showLiveRig,
    slashBurstUntil,
  ]);

  const showArtworkImg = !showLiveRig && performance.now() >= slashBurstUntil;

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/85 p-3 sm:p-4 overflow-y-auto">
      <div
        className="w-full max-w-4xl rounded-xl border bg-[#0c0c14] p-4 sm:p-6"
        style={{ borderColor: `${hero.color}66` }}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 pb-3">
          <div>
            <h2
              className="font-display text-xl sm:text-2xl font-extrabold"
              style={{ color: hero.color }}
            >
              {hero.name} · Customize
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Unlock looks with banked gold · Saved per hero
            </p>
          </div>
          <div className="font-mono-tabular text-sm font-bold text-amber-300">
            Bank {saveData.bank}g
          </div>
        </div>

        {/* Body: Full-Body Showcase + 4 Tabs & 4 Options */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-[270px_1fr] gap-5 items-stretch">
          {/* Uncropped Full-Body Showcase & Live Slash Rig */}
          <div className="flex flex-col justify-between rounded-xl border border-white/15 bg-[#08080e] p-3">
            <div
              ref={stageRef}
              className="relative aspect-[4/5] w-full max-h-[300px] overflow-hidden rounded-lg mx-auto"
            >
              <canvas
                ref={canvasRef}
                className="absolute inset-0 block h-full w-full"
                aria-label={`${hero.name} live appearance preview`}
              />
              {showArtworkImg && (
                <img
                  src={getHeroArtworkPath(hero.id)}
                  alt={`${hero.name} full-body character artwork`}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="relative z-10 h-full w-full object-contain object-center p-2 pb-5 select-none"
                  style={{
                    filter: `drop-shadow(0 10px 20px rgba(0,0,0,0.9)) drop-shadow(0 0 14px ${auraColor}44)`,
                  }}
                />
              )}
            </div>
            <div className="mt-3 flex flex-col gap-2 text-xs">
              <div className="text-zinc-400 truncate">
                {CUSTOMIZE_TABS.map((tab) => {
                  const opt = getCustomOptionDef(customState.equipped[tab.id]);
                  return `${tab.label}: ${opt ? opt.name : 'Default'}`;
                }).join(' · ')}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowLiveRig((v) => !v)}
                  className="flex-1 rounded-md border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-white/10 transition-colors cursor-pointer"
                >
                  {showLiveRig ? 'Full Artwork' : 'Combat Rig'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSlashBurstUntil(performance.now() + 580);
                    window.setTimeout(() => {
                      setSlashBurstUntil(0);
                    }, 600);
                  }}
                  className="flex-1 rounded-md border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-zinc-100 hover:bg-white/15 transition-colors cursor-pointer"
                >
                  Preview Slash
                </button>
              </div>
            </div>
          </div>

          {/* 4 Tabs + 4 Options */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="inline-flex flex-wrap rounded-lg border border-white/15 bg-black/60 p-1 gap-1">
                {CUSTOMIZE_TABS.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`rounded-md px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'text-zinc-950 font-bold'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                      style={active ? { backgroundColor: hero.color } : undefined}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {options.map((opt) => {
                  const unlocked = customState.unlocked.includes(opt.id);
                  const equipped = customState.equipped[opt.category] === opt.id;
                  const affordable = saveData.bank >= opt.cost;

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onUnlockOrEquip(hero.id, opt.category, opt.id)
                      }
                      className="flex flex-col justify-between rounded-xl border bg-[#12121c] p-3.5 text-left transition-colors hover:bg-[#191928] cursor-pointer"
                      style={{
                        borderColor: equipped
                          ? hero.color
                          : unlocked
                          ? `${opt.swatchColor}66`
                          : 'rgba(255,255,255,0.14)',
                        boxShadow: equipped ? `0 0 18px ${hero.color}33` : 'none',
                      }}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="font-display text-base font-bold truncate"
                            style={{ color: opt.swatchColor }}
                          >
                            {opt.name}
                          </span>
                          <span
                            className="h-3 w-3 rounded-full shrink-0 border border-white/25"
                            style={{
                              backgroundColor: opt.bodyTint ?? opt.swatchColor,
                              boxShadow: `0 0 8px ${opt.swatchColor}`,
                            }}
                            aria-hidden="true"
                          />
                        </div>
                        <p className="mt-1 text-xs text-zinc-400 leading-relaxed">
                          {opt.description}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2 text-xs font-semibold">
                        <span className="text-zinc-400">
                          {equipped
                            ? 'Active'
                            : unlocked
                            ? 'Owned'
                            : `${opt.cost}g`}
                        </span>
                        <span
                          className="font-mono-tabular"
                          style={{
                            color: equipped
                              ? hero.color
                              : unlocked
                              ? '#a7f3d0'
                              : affordable
                              ? '#fcd34d'
                              : '#71717a',
                          }}
                        >
                          {equipped
                            ? 'Equipped (Unequip)'
                            : unlocked
                            ? 'Equip'
                            : `Unlock ${opt.cost}g`}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-800/70">
              <span className="text-xs font-medium text-amber-300">
                {feedback ?? ''}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-6 py-2 text-xs sm:text-sm font-bold text-zinc-950 transition-opacity hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: hero.color }}
              >
                ◀ Back
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
