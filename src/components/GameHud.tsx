import React, { useEffect, useRef, useState } from 'react';
import { Lock, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { getHeroArtworkPath } from '../game/heroes';
import {
  ButtonSizeTier,
  HudLevelUpPayload,
  HudSnapshot,
  SkillSlot,
} from '../game/types';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  showTouchControls: boolean;
  rotated?: boolean;
  buttonSize?: ButtonSizeTier;
  hudBaseEm?: number;
  levelUpPayload?: HudLevelUpPayload | null;
  onDismissLevelUp?: () => void;
  onUnlockAudio?: () => void;
  onToggleMute: () => void;
  onPause: () => void;
  onTriggerSkill: (slot: SkillSlot) => void;
  onTriggerDash: () => void;
  onTriggerUlt: () => void;
  onTriggerUniqueSkill: () => void;
  onTouchJoystick: (dx: number, dy: number) => void;
  onTouchJump: (held: boolean, justPressed: boolean) => void;
  onTouchAttack: (held: boolean, justPressed: boolean) => void;
}

export function formatTimeMs(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getComboRank(hits: number): string {
  if (hits >= 80) return 'GODLIKE';
  if (hits >= 50) return 'BRUTAL';
  if (hits >= 25) return 'SUCH SKILL';
  if (hits >= 10) return 'GREAT';
  return 'NICE';
}

const GameHudInner: React.FC<GameHudProps> = ({
  hud,
  muted,
  rotated = false,
  buttonSize = 1,
  hudBaseEm = 13,
  levelUpPayload = null,
  onDismissLevelUp,
  onUnlockAudio,
  onToggleMute,
  onPause,
  onTriggerSkill,
  onTriggerDash,
  onTriggerUlt,
  onTriggerUniqueSkill,
  onTouchJoystick,
  onTouchJump,
  onTouchAttack,
}) => {
  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const ragePct = Math.max(0, Math.min(100, hud.rage));
  const shieldPct =
    hud.shieldHp > 0
      ? Math.max(4, Math.min(100, (hud.shieldHp / Math.max(1, hud.maxShieldHp || hud.shieldHp)) * 100))
      : 0;
  const ultActive = hud.ultTimerMs > 0;
  const ultReady = ragePct >= 100 && !ultActive;
  const ultFrac =
    ultActive && hud.ultMaxMs > 0
      ? Math.max(0, Math.min(1, hud.ultTimerMs / hud.ultMaxMs))
      : 0;

  const uniqueMax = Math.max(1, hud.uniqueSkillMaxCdMs);
  const uniquePct = Math.max(0, Math.min(100, (hud.uniqueSkillCdMs / uniqueMax) * 100));
  const uniqueReady = hud.uniqueSkillCdMs <= 0;

  const bossPct = Math.max(
    0,
    Math.min(100, (hud.bossHp / Math.max(1, hud.bossMaxHp)) * 100)
  );
  const bossArmorPct = Math.max(0, Math.min(100, (bossPct - 50) * 2));
  const wavePct = Math.max(
    0,
    Math.min(100, (hud.kills / Math.max(1, hud.targetKills)) * 100)
  );

  const dashMax = Math.max(1, hud.dashMaxCdMs);
  const dashPct = Math.max(0, Math.min(100, (hud.dashCdMs / dashMax) * 100));

  const clusterScale = [0.86, 1, 1.15][buttonSize] ?? 1;

  // Track skill cooldown completion to trigger the bright flash animation
  const prevSkillReadyRef = useRef<[boolean, boolean, boolean]>([true, true, true]);
  const [flashCounts, setFlashCounts] = useState<[number, number, number]>([0, 0, 0]);

  useEffect(() => {
    const r0 = hud.skillCdsMs[0] <= 0;
    const r1 = hud.skillCdsMs[1] <= 0;
    const r2 = hud.skillCdsMs[2] <= 0;
    const prev = prevSkillReadyRef.current;

    if ((!prev[0] && r0) || (!prev[1] && r1) || (!prev[2] && r2)) {
      setFlashCounts((fc) => [
        !prev[0] && r0 ? fc[0] + 1 : fc[0],
        !prev[1] && r1 ? fc[1] + 1 : fc[1],
        !prev[2] && r2 ? fc[2] + 1 : fc[2],
      ]);
    }
    prevSkillReadyRef.current = [r0, r1, r2];
  }, [hud.skillCdsMs]);

  // Joystick state (supports rotated portrait-to-landscape transform + desktop mouse drag)
  const joyPointerIdRef = useRef<number | null>(null);
  const joyOriginClientRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const joyMaxRadiusRef = useRef<number>(45);
  const [joyKnob, setJoyKnob] = useState<{
    ox: number | null;
    oy: number | null;
    x: number;
    y: number;
    active: boolean;
  }>({
    ox: null,
    oy: null,
    x: 0,
    y: 0,
    active: false,
  });

  const handleJoyPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (joyPointerIdRef.current !== null) return;
    joyPointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if pointer capture is unsupported
    }
    const rect = e.currentTarget.getBoundingClientRect();
    let localX = e.clientX - rect.left;
    let localY = e.clientY - rect.top;
    if (rotated) {
      localX = e.clientY - rect.top;
      localY = rect.right - e.clientX;
    }
    joyMaxRadiusRef.current = Math.max(32, Math.min(54, hudBaseEm * 3.3));
    joyOriginClientRef.current = { x: e.clientX, y: e.clientY };
    setJoyKnob({ ox: localX, oy: localY, x: 0, y: 0, active: true });
    onTouchJoystick(0, 0);
  };

  const handleJoyPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerIdRef.current !== e.pointerId) return;
    const maxR = joyMaxRadiusRef.current;
    const rawDx = e.clientX - joyOriginClientRef.current.x;
    const rawDy = e.clientY - joyOriginClientRef.current.y;
    let dx = rotated ? rawDy : rawDx;
    let dy = rotated ? -rawDx : rawDy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setJoyKnob((prev) => ({ ...prev, x: dx, y: dy, active: true }));
    onTouchJoystick(dx / maxR, dy / maxR);
  };

  const handleJoyPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerIdRef.current !== e.pointerId) return;
    joyPointerIdRef.current = null;
    setJoyKnob({ ox: null, oy: null, x: 0, y: 0, active: false });
    onTouchJoystick(0, 0);
  };

  const skillButtonPositions: Array<{
    slot: SkillSlot;
    right: string;
    bottom: string;
    keyHint: string;
  }> = [
    { slot: '1', right: '9.6em', bottom: '5.8em', keyHint: 'U' },
    { slot: '2', right: '13.6em', bottom: '3.8em', keyHint: 'I' },
    { slot: '3', right: '8.4em', bottom: '0.6em', keyHint: 'O' },
  ];

  const skillSvgs = [
    // Skill 1: Starburst slash
    <svg key="sk1" viewBox="0 0 24 24" className="h-[52%] w-[52%] drop-shadow-[0_0_0.3em_rgba(255,255,255,0.6)]" aria-hidden="true">
      <path d="M12 2l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#fff" />
    </svg>,
    // Skill 2: Spear / pierce diamond
    <svg key="sk2" viewBox="0 0 24 24" className="h-[52%] w-[52%] drop-shadow-[0_0_0.3em_rgba(255,255,255,0.6)]" aria-hidden="true">
      <path d="M12 2l4 10-4 10-4-10z" fill="#fff" />
    </svg>,
    // Skill 3: Nova crest
    <svg key="sk3" viewBox="0 0 24 24" className="h-[52%] w-[52%] drop-shadow-[0_0_0.3em_rgba(255,255,255,0.6)]" aria-hidden="true">
      <path d="M12 3l2.6 5.5L20 9.4l-4 4.1.9 5.5-4.9-2.7L7.1 19l.9-5.5-4-4.1 5.4-.9z" fill="#fff" />
    </svg>,
  ];

  return (
    <div
      className="sk-hud pointer-events-none absolute inset-0 z-10 overflow-hidden text-white"
      style={
        {
          '--hud-accent': hud.heroColor,
          '--hud-accent2': '#f3e8ff',
          '--hud-em': `${hudBaseEm}px`,
        } as React.CSSProperties
      }
    >
      {/* ===== PLAYER PORTRAIT + JAGGED FRAME + SLANTED HP & RAGE BARS ===== */}
      <div className="absolute top-[0.8em] left-[0.9em] flex items-start">
        <div className="sk-hud-frame relative h-[5.4em] w-[5.4em] z-[2] shrink-0">
          <div className="sk-hud-portrait absolute inset-[0.25em] grid place-items-center overflow-hidden rounded-full border-[0.18em] border-[#1b1b22]">
            <img
              src={getHeroArtworkPath(hud.heroId)}
              alt={hud.heroName}
              referrerPolicy="no-referrer"
              draggable={false}
              className="h-full w-full object-contain object-center p-[0.2em] select-none"
            />
          </div>
          <div className="absolute -right-[0.45em] bottom-[0.45em] z-[3] grid h-[1.85em] w-[1.85em] place-items-center rounded-full border-[0.14em] border-[#8d8d98] bg-[#111] font-mono-tabular text-[0.82em] font-black">
            {hud.stage}
          </div>
        </div>

        <div className="-ml-[0.55em] mt-[0.85em] w-[18.5em]">
          <div className="sk-hud-hpbar relative h-[1.55em] border-t border-[#444] bg-[#0b0b0e]">
            <div
              className="trail absolute left-0 top-[0.18em] bottom-[0.18em] bg-white opacity-85"
              style={{ width: `${hpPct}%` }}
            />
            <div
              className="fill absolute left-0 top-[0.18em] bottom-[0.18em]"
              style={{ width: `${hpPct}%` }}
            />
            <b
              className="absolute inset-0 grid place-items-center font-display text-[0.92em] font-bold tracking-wider"
              style={{ textShadow: '0 0 0.3em #000, 0 0.1em 0 #000' }}
            >
              {hud.hp}
            </b>
          </div>

          <div
            className={`sk-hud-ragebar mt-[0.25em] h-[0.42em] w-[78%] bg-[#111] ${
              ultReady || ultActive ? 'full' : ''
            }`}
          >
            <span
              className="block h-full transition-[width] duration-150"
              style={{
                width: `${ultActive ? ultFrac * 100 : ragePct}%`,
                background: ultActive
                  ? hud.heroColor
                  : 'linear-gradient(90deg, #f59e0b, #f5c14a)',
              }}
            />
          </div>

          {hud.shieldHp > 0 && (
            <div className="mt-[0.2em] flex items-center gap-[0.45em]">
              <div className="h-[0.42em] w-[65%] overflow-hidden rounded-sm border border-cyan-400/50 bg-[#08151d]">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-sky-200 transition-[width] duration-150"
                  style={{ width: `${shieldPct}%` }}
                />
              </div>
              <span className="font-mono-tabular text-[0.68em] font-bold text-cyan-300">
                +{hud.shieldHp} SHIELD
              </span>
            </div>
          )}

          <div
            className="mt-[0.28em] flex flex-wrap items-center gap-[0.55em] pl-[0.5em] text-[0.72em] font-semibold text-zinc-200/90"
            style={{ textShadow: '0 1px 2px #000' }}
          >
            <span className="truncate font-display tracking-wider text-zinc-100">
              {hud.heroName}
            </span>
            <span className="rounded border border-amber-400/35 bg-amber-950/50 px-[0.38em] py-[0.05em] font-mono-tabular text-[0.88em] font-bold text-amber-200">
              LV {hud.playerLevel}
            </span>
            <span className="font-mono-tabular text-[#f5c14a]">{hud.gold}g</span>
            {!hud.bossActive && (
              <span className="font-mono-tabular text-zinc-300">
                {hud.kills}/{hud.targetKills}
              </span>
            )}
            {hud.speedBoostMs > 0 && (
              <span className="rounded border border-emerald-400/50 bg-emerald-950/60 px-[0.4em] py-[0.05em] font-mono-tabular text-[0.85em] font-bold text-emerald-300">
                SPEED+
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ===== TOP CENTER: BOSS BAR OR SLANTED STAGE PROGRESS ===== */}
      {hud.bossActive ? (
        <div
          className="absolute top-[0.8em] left-1/2 -translate-x-[45%] w-[26em] transition-opacity duration-500"
          style={{ opacity: 1 }}
        >
          <svg
            className="absolute left-1/2 -top-[0.55em] z-[2] w-[5em] -translate-x-1/2"
            viewBox="0 0 100 40"
            aria-hidden="true"
          >
            <path
              d="M50 8 L30 2 L36 14 L14 6 L22 22 L2 20 L24 34 L50 26 L76 34 L98 20 L78 22 L86 6 L64 14 L70 2Z"
              fill="#0b0b0e"
              stroke={hud.bossEnraged ? '#ef4444' : '#555'}
              strokeWidth="1.2"
            />
            <path
              d="M42 18 l5 4 M58 18 l-5 4"
              stroke={hud.bossEnraged ? '#ff4444' : '#34e0d8'}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>

          <div className="sk-hud-bosshp relative mt-[0.6em] h-[1.3em] border-t border-[#555] bg-[#0b0b0e]">
            <div
              className="trail absolute left-0 top-[0.15em] bottom-[0.15em] bg-white opacity-80"
              style={{ width: `${bossPct}%` }}
            />
            <div
              className="fill absolute left-0 top-[0.15em] bottom-[0.15em]"
              style={{ width: `${bossPct}%` }}
            />
          </div>

          <div className="ml-[3%] mt-[0.2em] h-[0.35em] w-[60%] bg-[#111]">
            <span
              className="block h-full bg-[#f5c14a] transition-[width] duration-300"
              style={{ width: `${bossArmorPct}%` }}
            />
          </div>

          <div
            className="mt-[0.18em] text-center font-display text-[0.9em] font-bold tracking-[0.1em]"
            style={{ textShadow: '0 0 0.4em #000' }}
          >
            {hud.bossIsEpic ? 'Epic ' : ''}
            {hud.bossName}
            {hud.bossEnraged && (
              <span className="ml-[0.5em] text-red-400">· ENRAGED</span>
            )}
          </div>
        </div>
      ) : (
        <div className="hidden sm:block absolute top-[0.9em] left-1/2 -translate-x-[45%] w-[21em]">
          <div className="flex items-center justify-between px-[0.4em] text-[0.72em] font-display tracking-[0.08em] text-zinc-200">
            <span className="truncate">
              {hud.mode === 'endless'
                ? `STAGE ${hud.stage} ∞`
                : `STAGE ${hud.stage}/${hud.maxStage}`}{' '}
              · {hud.mapName}
            </span>
            <span className="font-mono-tabular text-zinc-300">
              {hud.kills}/{hud.targetKills}
            </span>
          </div>
          <div className="sk-hud-bosshp relative mt-[0.25em] h-[0.55em] border-t border-white/25 bg-[#0b0b0e]">
            <div
              className="h-full bg-amber-500 transition-[width] duration-150"
              style={{ width: `${wavePct}%` }}
            />
          </div>
        </div>
      )}

      {/* ===== TOP RIGHT: PAUSE, MUTE & TIMER ===== */}
      <div className="pointer-events-auto absolute top-[0.8em] right-[0.9em] flex items-center gap-[0.45em]">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          className="grid h-[2.6em] w-[2.6em] place-items-center border-[0.15em] border-[#777] bg-[#0d0d10] text-zinc-200 hover:border-white cursor-pointer"
        >
          {muted ? (
            <VolumeX className="h-[1.15em] w-[1.15em]" />
          ) : (
            <Volume2 className="h-[1.15em] w-[1.15em]" />
          )}
        </button>

        <button
          type="button"
          onClick={onPause}
          aria-label="Pause"
          className="sk-hud-pause relative grid h-[2.6em] w-[2.6em] place-items-center border-[0.15em] border-[#777] bg-[#0d0d10] hover:border-white cursor-pointer"
        />
      </div>

      <div
        className="absolute top-[3.9em] right-0 py-[0.25em] pr-[0.9em] pl-[2em] font-display text-[1em] font-bold tracking-wider"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(0, 0, 0, 0.85) 40%)',
        }}
      >
        {formatTimeMs(hud.elapsedMs)}
      </div>

      {/* ===== COMBO COUNTER (LEFT MID) ===== */}
      {hud.hits >= 2 && (
        <div
          className="sk-hud-combo-pop absolute left-[5%] top-[44%] origin-left"
        >
          <div
            className="pointer-events-none absolute -inset-x-[2em] -inset-y-[1em] -z-[1]"
            style={{
              background: 'radial-gradient(ellipse at 40% 50%, rgba(0,0,0,0.85), transparent 65%)',
            }}
          />
          <div className="sk-hud-combo-rank font-display text-[2.3em] font-black italic leading-none">
            {getComboRank(hud.hits)}
          </div>
          <div
            className="font-display text-[1.9em] font-black italic text-[#ff4a3a]"
            style={{
              textShadow: '0 0.08em 0 #000, 0 0 0.6em rgba(255, 60, 40, 0.6)',
            }}
          >
            {hud.hits} Hits
          </div>
        </div>
      )}

      {/* ===== STAGE / BOSS BANNER & TOAST ===== */}
      {hud.stageBannerTimerMs > 0 && (
        <div
          key={`${hud.stage}-${hud.bossActive ? 'boss' : 'wave'}`}
          className="sk-hud-banner-in pointer-events-none absolute inset-x-0 top-[36%] text-center"
        >
          <div className="sk-hud-banner-line mx-auto mb-[0.8em] h-px w-[40%]" />
          <h2
            className="font-display text-[2.4em] font-black tracking-[0.12em] uppercase"
            style={{
              textShadow: `0 0 1em ${hud.heroColor}, 0 0.1em 0 #000`,
            }}
          >
            {hud.bossActive
              ? `${hud.bossIsEpic ? 'Epic Boss: ' : 'Boss: '}${hud.bossName}`
              : `Stage ${hud.stage} · ${hud.mapName}`}
          </h2>
          <p className="mt-[0.4em] text-[0.85em] tracking-[0.2em] text-[#ccc]">
            {hud.bossActive
              ? 'Watch for red dash warnings, ground shockwaves & bursts'
              : `${hud.mapHazard} · Defeat ${hud.targetKills} shadow foes to summon ${hud.bossName}`}
          </p>
        </div>
      )}

      {hud.toastText && (
        <div
          className="pointer-events-none absolute top-[22%] left-1/2 -translate-x-1/2 rounded-lg border bg-black/80 px-[1em] py-[0.35em] text-[0.85em] font-bold tracking-wide"
          style={{
            color: hud.toastColor,
            borderColor: `${hud.toastColor}66`,
          }}
        >
          {hud.toastText}
        </div>
      )}

      {/* ===== JOYSTICK (LEFT HALF TOUCH/DRAG ZONE) ===== */}
      <div
        onPointerDown={handleJoyPointerDown}
        onPointerMove={handleJoyPointerMove}
        onPointerUp={handleJoyPointerEnd}
        onPointerCancel={handleJoyPointerEnd}
        className="pointer-events-auto absolute left-0 top-[6em] bottom-0 w-[45%] touch-none"
      >
        <div
          className="pointer-events-none absolute h-[9em] w-[9em] rounded-full border border-white/10"
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.03) 60%, transparent 70%)',
            ...(joyKnob.active && joyKnob.ox !== null && joyKnob.oy !== null
              ? {
                  left: `${joyKnob.ox}px`,
                  top: `${joyKnob.oy}px`,
                  transform: 'translate(-50%, -50%)',
                }
              : {
                  left: '3em',
                  bottom: '2.2em',
                }),
          }}
        >
          <div
            className="absolute left-1/2 top-1/2 -m-[1.9em] h-[3.8em] w-[3.8em] rounded-full border-[0.25em] border-[#2a2a2f]"
            style={{
              background: 'radial-gradient(circle at 40% 35%, #6b6b72, #3a3a40)',
              boxShadow: '0 0.3em 0.8em rgba(0,0,0,0.6)',
              transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)`,
            }}
          />
        </div>
      </div>

      {/* ===== RADIAL SKILL CLUSTER (BOTTOM RIGHT) ===== */}
      <div
        className="pointer-events-auto absolute right-[1em] bottom-[1em] h-[14em] w-[20em] origin-bottom-right"
        style={{ transform: `scale(${clusterScale})` }}
      >
        {/* Basic Attack (Big Gold-Rimmed Orb) */}
        <button
          type="button"
          aria-label="Attack"
          onPointerDown={(e) => {
            e.preventDefault();
            onUnlockAudio?.();
            if (window.Game?.actions) {
              window.Game.actions.atk();
              onTouchAttack(true, false);
            } else {
              onTouchAttack(true, true);
            }
          }}
          onPointerUp={(e) => {
            e.preventDefault();
            onTouchAttack(false, false);
          }}
          onPointerLeave={() => onTouchAttack(false, false)}
          onPointerCancel={() => onTouchAttack(false, false)}
          className="sk-hud-sk sk-hud-sk-big absolute right-[2.6em] bottom-0 grid h-[6.6em] w-[6.6em] place-items-center overflow-hidden rounded-full cursor-pointer"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-[52%] w-[52%] drop-shadow-[0_0_0.3em_rgba(255,255,255,0.6)]"
            aria-hidden="true"
          >
            <path d="M4 20 18 6l2-4-4 2L2 18z" fill="#fff" />
            <path
              d="M5 15l4 4M3 21l2-2"
              stroke="#fff"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>

        {/* Jump */}
        <button
          type="button"
          aria-label="Jump"
          onPointerDown={(e) => {
            e.preventDefault();
            onUnlockAudio?.();
            if (window.Game?.actions) {
              window.Game.actions.jump();
              onTouchJump(true, false);
            } else {
              onTouchJump(true, true);
            }
          }}
          onPointerUp={(e) => {
            e.preventDefault();
            onTouchJump(false, false);
          }}
          onPointerLeave={() => onTouchJump(false, false)}
          onPointerCancel={() => onTouchJump(false, false)}
          className="sk-hud-sk absolute right-0 bottom-[6.4em] grid h-[4.4em] w-[4.4em] place-items-center overflow-hidden rounded-full cursor-pointer"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-[52%] w-[52%] drop-shadow-[0_0_0.3em_rgba(255,255,255,0.6)]"
            aria-hidden="true"
          >
            <path d="M12 3l6 7h-4v8h-4v-8H6z" fill="#fff" />
          </svg>
        </button>

        {/* Dash */}
        <button
          type="button"
          aria-label="Dash"
          onPointerDown={(e) => {
            e.preventDefault();
            onUnlockAudio?.();
            if (window.Game?.actions) {
              window.Game.actions.dash();
            } else {
              onTriggerDash();
            }
          }}
          className="sk-hud-sk absolute right-[3.6em] bottom-[9.2em] grid h-[4.4em] w-[4.4em] place-items-center overflow-hidden rounded-full cursor-pointer"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-[52%] w-[52%] drop-shadow-[0_0_0.3em_rgba(255,255,255,0.6)]"
            aria-hidden="true"
          >
            <path
              d="M4 7h10M2 12h12M4 17h10"
              stroke="#fff"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path d="M14 5l7 7-7 7z" fill="#fff" />
          </svg>
          {hud.dashCdMs > 0 && (
            <div
              className="sk-hud-cd pointer-events-none absolute inset-0 grid place-items-center rounded-full font-display text-[1.05em]"
              style={{
                '--cd-p': dashPct,
                textShadow: '0 0 0.3em #000',
              } as React.CSSProperties}
            >
              {Math.ceil(hud.dashCdMs / 1000)}s
            </div>
          )}
        </button>

        {/* Hero Skills 1, 2, 3 */}
        {skillButtonPositions.map((pos, idx) => {
          const cdMs = hud.skillCdsMs[idx];
          const maxMs = Math.max(1, hud.skillMaxCdsMs[idx]);
          const pct = Math.max(0, Math.min(100, (cdMs / maxMs) * 100));
          const ready = cdMs <= 0;
          const skillDef = hud.skills[idx];
          const flashKey = flashCounts[idx];
          const legActive = idx === 0 ? hud.legendaryKit : null;

          return (
            <button
              key={`${pos.slot}-${flashKey}`}
              type="button"
              title={
                legActive
                  ? `${legActive.activeName} (${legActive.activeDmgPct}% DMG · ${pos.keyHint})`
                  : `${skillDef.name} (${pos.keyHint})`
              }
              aria-label={legActive ? legActive.activeName : skillDef.name}
              onPointerDown={(e) => {
                e.preventDefault();
                onUnlockAudio?.();
                if (window.Game?.actions) {
                  if (pos.slot === '1') window.Game.actions.s1();
                  else if (pos.slot === '2') window.Game.actions.s2();
                  else window.Game.actions.s3();
                } else {
                  onTriggerSkill(pos.slot);
                }
              }}
              className={`sk-hud-sk ${
                flashKey > 0 && ready ? 'sk-hud-flash' : ''
              } absolute grid h-[4.4em] w-[4.4em] place-items-center overflow-hidden rounded-full cursor-pointer`}
              style={{ right: pos.right, bottom: pos.bottom }}
            >
              {skillSvgs[idx]}
              {legActive && ready && (
                <span className="pointer-events-none absolute bottom-[0.35em] rounded bg-black/75 px-[0.35em] font-mono-tabular text-[0.58em] font-extrabold text-amber-200">
                  {legActive.activeDmgPct}%
                </span>
              )}
              {!ready && (
                <div
                  className="sk-hud-cd pointer-events-none absolute inset-0 grid place-items-center rounded-full font-display text-[1.1em]"
                  style={
                    {
                      '--cd-p': pct,
                      textShadow: '0 0 0.3em #000',
                    } as React.CSSProperties
                  }
                >
                  {Math.ceil(cdMs / 1000)}s
                </div>
              )}
            </button>
          );
        })}

        {/* Unique Skill Orb (Key E / H) */}
        <button
          type="button"
          title={
            !hud.uniqueSkillUnlockedSystem
              ? 'Unique Skill unlocks at Level 5'
              : hud.uniqueSkill
              ? `${hud.uniqueSkill.name} Lv.${hud.uniqueSkill.level} (E)`
              : 'Equip a Unique Skill from the Spin Wheel'
          }
          aria-label={hud.uniqueSkill?.name ?? 'Unique Skill'}
          onPointerDown={(e) => {
            e.preventDefault();
            onUnlockAudio?.();
            if (window.Game?.actions) {
              window.Game.actions.uniqueSkill();
            } else {
              onTriggerUniqueSkill();
            }
          }}
          className={`${
            !hud.uniqueSkillUnlockedSystem || !hud.uniqueSkill
              ? 'sk-hud-sk-locked opacity-75'
              : 'sk-hud-sk'
          } absolute right-[13.6em] bottom-[8.4em] grid h-[4.4em] w-[4.4em] place-items-center overflow-hidden rounded-full border-[0.22em] cursor-pointer transition-transform active:scale-90`}
          style={
            hud.uniqueSkillUnlockedSystem && hud.uniqueSkill
              ? {
                  borderColor: hud.uniqueSkill.color,
                  boxShadow: `0 0 0 0.14em #111, 0 0 1.2em ${hud.uniqueSkill.color}99`,
                }
              : undefined
          }
        >
          {!hud.uniqueSkillUnlockedSystem ? (
            <div className="flex flex-col items-center gap-[0.12em] font-display text-[0.72em] text-zinc-300">
              <Lock className="h-[1.35em] w-[1.35em] text-zinc-400" />
              <span>LV 5</span>
            </div>
          ) : !hud.uniqueSkill ? (
            <div className="flex flex-col items-center gap-[0.12em] font-display text-[0.72em] text-amber-200">
              <Sparkles className="h-[1.35em] w-[1.35em] text-amber-300" />
              <span>SPIN</span>
            </div>
          ) : (
            <>
              <div className="flex flex-col items-center">
                <Sparkles
                  className="h-[1.55em] w-[1.55em] drop-shadow-[0_0_0.35em_rgba(255,255,255,0.85)]"
                  style={{ color: '#ffffff' }}
                />
                <span className="mt-[0.1em] font-mono-tabular text-[0.62em] font-black tracking-tight text-amber-200">
                  E · L{hud.uniqueSkill.level}
                </span>
              </div>
              {!uniqueReady && (
                <div
                  className="sk-hud-cd pointer-events-none absolute inset-0 grid place-items-center rounded-full font-display text-[1.05em]"
                  style={
                    {
                      '--cd-p': uniquePct,
                      textShadow: '0 0 0.3em #000',
                    } as React.CSSProperties
                  }
                >
                  {Math.ceil(hud.uniqueSkillCdMs / 1000)}s
                </div>
              )}
            </>
          )}
        </button>

        {/* Ultimate Awakening (Bottom-Left Arc Slot, Key L) */}
        <div className="absolute right-[13em] -bottom-[0.35em] flex flex-col items-center">
          <div
            className="relative grid h-[4.5em] w-[4.5em] place-items-center rounded-full p-[0.22em]"
            style={{
              background: ultActive
                ? `conic-gradient(${hud.heroColor} ${Math.round(ultFrac * 360)}deg, rgba(255,255,255,0.14) 0deg)`
                : ultReady
                ? `conic-gradient(#fde047 0deg, ${hud.heroColor} 180deg, #fde047 360deg)`
                : `conic-gradient(${hud.heroColor} ${Math.round(ragePct * 3.6)}deg, rgba(255,255,255,0.12) 0deg)`,
              boxShadow: ultReady
                ? `0 0 1.4em ${hud.heroColor}, 0 0 0.45em #fde047`
                : ultActive
                ? `0 0 1.1em ${hud.heroColor}`
                : undefined,
            }}
          >
            <button
              type="button"
              title={
                hud.legendaryKit
                  ? `${hud.legendaryKit.ultimateName} · ${hud.legendaryKit.ultimateSubLabel} (${hud.legendaryKit.ultimateDmgPct}% DMG · L)`
                  : 'Ultimate Awakening (L)'
              }
              aria-label={hud.legendaryKit?.ultimateName ?? 'Ultimate Awakening'}
              onPointerDown={(e) => {
                e.preventDefault();
                onUnlockAudio?.();
                if (window.Game?.actions) {
                  window.Game.actions.ult();
                } else {
                  onTriggerUlt();
                }
              }}
              className={`${
                ultReady || ultActive ? 'sk-hud-sk sk-hud-sk-big' : 'sk-hud-sk-locked'
              } relative grid h-full w-full place-items-center overflow-hidden rounded-full cursor-pointer transition-transform active:scale-90`}
            >
              {ultActive ? (
                <div className="flex flex-col items-center font-display text-[0.92em] font-bold text-white">
                  <span>{Math.ceil(hud.ultTimerMs / 1000)}s</span>
                </div>
              ) : ultReady ? (
                <div className="flex flex-col items-center">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-[1.8em] w-[1.8em] drop-shadow-[0_0_0.45em_#fff]"
                    aria-hidden="true"
                  >
                    <path d="M13 2L4 14h7l-1 8 10-12h-7z" fill="#fff" />
                  </svg>
                  {hud.legendaryKit && (
                    <span className="font-mono-tabular text-[0.54em] font-black text-amber-200 leading-none">
                      {hud.legendaryKit.ultimateDmgPct}%
                    </span>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center gap-[0.06em] font-display text-[0.76em] text-[#ccc]">
                  <svg viewBox="0 0 24 24" className="h-[1.15em] w-[1.15em]" aria-hidden="true">
                    <path d="M13 2L4 14h7l-1 8 10-12h-7z" fill="#bbb" />
                  </svg>
                  <span className="font-mono-tabular font-bold">{ragePct}%</span>
                </div>
              )}
            </button>
          </div>
          {hud.legendaryKit && (
            <span
              className="pointer-events-none mt-[0.15em] max-w-[8.6em] truncate rounded bg-black/80 px-[0.42em] py-[0.04em] font-display text-[0.55em] font-bold uppercase tracking-wider border border-white/15"
              style={{ color: ultReady || ultActive ? '#fde047' : '#d4d4d8' }}
            >
              {hud.legendaryKit.ultimateName}
            </span>
          )}
        </div>
      </div>

      {/* ===== LEVEL UP WINGED CREST OVERLAY ===== */}
      {levelUpPayload && (
        <div
          role="button"
          tabIndex={0}
          onClick={onDismissLevelUp}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onDismissLevelUp?.();
            }
          }}
          className="pointer-events-auto absolute inset-0 z-30 flex flex-col items-center justify-center cursor-pointer"
          style={{
            background:
              'radial-gradient(ellipse at 50% 40%, rgba(40,8,8,0.85), rgba(0,0,0,0.95))',
          }}
        >
          <svg className="sk-hud-crest w-[30em]" viewBox="0 0 600 200" aria-hidden="true">
            <defs>
              <linearGradient id="skHudWingG" x1="0" x2="1">
                <stop offset="0" stopColor="#e0f7ff" />
                <stop offset="1" stopColor="#0ea5e9" />
              </linearGradient>
              <linearGradient id="skHudGoldG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff3c4" />
                <stop offset="0.5" stopColor="#f5c14a" />
                <stop offset="1" stopColor="#a16207" />
              </linearGradient>
              <radialGradient id="skHudOrb">
                <stop offset="0" stopColor="#fff" />
                <stop offset="0.4" stopColor="#818cf8" />
                <stop offset="1" stopColor="#1e1b4b" />
              </radialGradient>
            </defs>
            <g className="sk-hud-wing">
              <path
                d="M210 120 C150 110 90 60 60 30 C90 70 100 80 120 90 C90 90 70 80 50 70 C80 100 110 115 140 118 C110 125 90 125 70 122 C110 140 160 140 210 132Z"
                fill="url(#skHudWingG)"
                opacity="0.9"
              />
              <path
                d="M390 120 C450 110 510 60 540 30 C510 70 500 80 480 90 C510 90 530 80 550 70 C520 100 490 115 460 118 C490 125 510 125 530 122 C490 140 440 140 390 132Z"
                fill="url(#skHudWingG)"
                opacity="0.9"
              />
            </g>
            <path
              d="M190 100 L300 70 L410 100 L400 150 L300 165 L200 150Z"
              fill="#2a0707"
              stroke="url(#skHudGoldG)"
              strokeWidth="4"
            />
            <path
              d="M285 165 L300 182 L315 165"
              fill="none"
              stroke="url(#skHudGoldG)"
              strokeWidth="4"
            />
            <circle
              cx="300"
              cy="48"
              r="20"
              fill="url(#skHudOrb)"
              stroke="url(#skHudGoldG)"
              strokeWidth="4"
            />
            <text
              x="300"
              y="135"
              textAnchor="middle"
              fontFamily="Cinzel, serif"
              fontWeight="900"
              fontSize="38"
              fill="url(#skHudGoldG)"
              stroke="#3a1a00"
              strokeWidth="1"
            >
              LEVEL UP
            </text>
          </svg>

          <div className="mt-[0.4em] w-[24em]">
            {levelUpPayload.stats.map((row, idx) => {
              const improved = row.next !== row.prev;
              return (
                <div
                  key={row.label}
                  className={`sk-hud-lvup-row grid grid-cols-[1fr_3.5em_2em_3.5em] items-center px-[1em] py-[0.42em] ${
                    idx === 0 ? 'text-[1.2em] text-[#f3e2c0]' : 'text-[1em] text-[#bbb]'
                  }`}
                  style={{
                    animationDelay: `${0.45 + idx * 0.14}s`,
                    background:
                      idx === 0
                        ? 'linear-gradient(90deg, transparent, rgba(120,10,10,0.6), transparent)'
                        : undefined,
                  }}
                >
                  <span>{row.label}</span>
                  <span className="text-right font-mono-tabular">{row.prev}</span>
                  <i className="m-auto block h-0 w-0 border-y-[0.4em] border-y-transparent border-l-[0.55em] border-l-[#ccc]" />
                  <span
                    className={`font-mono-tabular ${
                      improved ? 'text-[#4ade80] font-bold' : ''
                    }`}
                  >
                    {row.next}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="sk-hud-blink mt-[1.4em] text-[0.9em] text-[#aaa]">
            Tap to continue
          </div>
        </div>
      )}
    </div>
  );
};

export const GameHud = React.memo(GameHudInner);

