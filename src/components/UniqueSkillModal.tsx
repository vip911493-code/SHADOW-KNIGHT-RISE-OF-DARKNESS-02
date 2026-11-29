import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Crown,
  Flame,
  Lock,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import { getHeroEffectiveStats } from '../game/heroes';
import { getRosterImageAsset } from '../game/rosterAssets';
import { HeroDef, SaveData } from '../game/types';
import {
  MAX_UNIQUE_SKILL_LEVEL,
  RARITY_META,
  SKILL_SYSTEM_UNLOCK_LEVEL,
  SPIN_COIN_COST,
  SPIN_GEM_COST,
  SpinWheelResult,
  UNIQUE_SKILLS,
  UniqueSkillDef,
  UniqueSkillRarity,
  computeDefenseAwareDamage,
  createFreshSkillSystemState,
  getEffectiveSkillSystemLevel,
  getEquippedUniqueSkillForHero,
  getMaxUpgradeableSkillLevel,
  getNextSkillCapPlayerLevel,
  getSkillUpgradeCost,
  getUniqueSkillStats,
  getXpForNextPlayerLevel,
} from '../game/uniqueSkills';

interface UniqueSkillModalProps {
  selectedHero: HeroDef;
  saveData: SaveData;
  feedback: string | null;
  onPlaySpinTick?: () => void;
  onSpinWheel: (
    currency: 'free' | 'coins' | 'gems',
    heroId: string
  ) => SpinWheelResult | null;
  onEquipSkill: (heroId: string, skillId: string | null) => void;
  onUpgradeSkill: (skillId: string, heroId: string) => void;
  onClose: () => void;
}

type InventoryFilter = 'all' | 'unlocked' | 'locked' | UniqueSkillRarity;

const SLICE_COUNT = UNIQUE_SKILLS.length; // 20
const SLICE_DEG = 360 / SLICE_COUNT; // 18 deg

function polarToCartesian(cx: number, cy: number, r: number, angleDegFromTop: number) {
  const rad = ((angleDegFromTop - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function makeSlicePath(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startDeg: number,
  endDeg: number
): string {
  const p1 = polarToCartesian(cx, cy, rOuter, startDeg);
  const p2 = polarToCartesian(cx, cy, rOuter, endDeg);
  const p3 = polarToCartesian(cx, cy, rInner, endDeg);
  const p4 = polarToCartesian(cx, cy, rInner, startDeg);
  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 0 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

export const UniqueSkillModal: React.FC<UniqueSkillModalProps> = ({
  selectedHero,
  saveData,
  feedback,
  onPlaySpinTick,
  onSpinWheel,
  onEquipSkill,
  onUpgradeSkill,
  onClose,
}) => {
  const sys = saveData.skillSystem ?? createFreshSkillSystemState();
  const effectiveLv = getEffectiveSkillSystemLevel(selectedHero.id, saveData);
  const systemUnlocked = effectiveLv >= SKILL_SYSTEM_UNLOCK_LEVEL;
  const maxSkillCap = getMaxUpgradeableSkillLevel(effectiveLv);
  const nextCapPlayerLv = getNextSkillCapPlayerLevel(maxSkillCap);
  const equippedSkill = getEquippedUniqueSkillForHero(selectedHero.id, saveData);
  const heroEffectiveStats = getHeroEffectiveStats(selectedHero, saveData);

  const playerLv = sys.playerLevel;
  const xpNeeded = getXpForNextPlayerLevel(playerLv);
  const xpPct = Math.max(
    4,
    Math.min(100, Math.round((sys.playerXp / Math.max(1, xpNeeded)) * 100))
  );

  const unlockedCount = useMemo(
    () => UNIQUE_SKILLS.filter((s) => Boolean(sys.unlockedSkills[s.id])).length,
    [sys.unlockedSkills]
  );

  const [activeTab, setActiveTab] = useState<'wheel' | 'inventory'>('wheel');
  const [filter, setFilter] = useState<InventoryFilter>('all');
  const [wheelAngle, setWheelAngle] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [revealedResult, setRevealedResult] = useState<SpinWheelResult | null>(null);
  const [pendingResult, setPendingResult] = useState<SpinWheelResult | null>(null);

  const rafRef = useRef<number | null>(null);
  const angleRef = useRef(0);
  const lastPegRef = useRef(-1);
  const tickCallbackRef = useRef(onPlaySpinTick);
  tickCallbackRef.current = onPlaySpinTick;

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const startSpinAnimation = (result: SpinWheelResult) => {
    const idx = UNIQUE_SKILLS.findIndex((s) => s.id === result.skill.id);
    const sliceIdx = idx >= 0 ? idx : 0;

    // Slice center sits at (sliceIdx + 0.5) * SLICE_DEG degrees clockwise from top.
    // Rotating the wheel clockwise by `targetAngle` places slice center under top needle (0 deg)
    // when targetAngle ≡ (360 - sliceCenterDeg) mod 360.
    const sliceCenterDeg = (sliceIdx + 0.5) * SLICE_DEG;
    const jitter = (Math.random() - 0.5) * (SLICE_DEG * 0.45);
    const desiredMod = (360 - sliceCenterDeg + jitter + 720) % 360;

    const startAngle = angleRef.current;
    const currentMod = ((startAngle % 360) + 360) % 360;
    const deltaMod = (desiredMod - currentMod + 360) % 360;
    const extraTurns = 6 * 360;
    const endAngle = startAngle + extraTurns + deltaMod;

    setSpinning(true);
    setRevealedResult(null);
    setPendingResult(result);
    lastPegRef.current = Math.floor(startAngle / SLICE_DEG);

    const startTime = performance.now();
    const durationMs = 3200;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = easeOutQuart(t);
      const cur = startAngle + (endAngle - startAngle) * eased;
      angleRef.current = cur;
      setWheelAngle(cur);

      const peg = Math.floor(cur / SLICE_DEG);
      if (peg !== lastPegRef.current) {
        lastPegRef.current = peg;
        tickCallbackRef.current?.();
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
        setSpinning(false);
        setRevealedResult(result);
        setPendingResult(null);
      }
    };

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }
    rafRef.current = requestAnimationFrame(step);
  };

  const handleSkipSpin = () => {
    if (!spinning || !pendingResult) return;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const idx = UNIQUE_SKILLS.findIndex((s) => s.id === pendingResult.skill.id);
    const sliceIdx = idx >= 0 ? idx : 0;
    const sliceCenterDeg = (sliceIdx + 0.5) * SLICE_DEG;
    const finalAngle =
      Math.ceil(angleRef.current / 360) * 360 + ((360 - sliceCenterDeg) % 360);
    angleRef.current = finalAngle;
    setWheelAngle(finalAngle);
    setSpinning(false);
    setRevealedResult(pendingResult);
    setPendingResult(null);
  };

  const handleTriggerSpin = (currency: 'free' | 'coins' | 'gems') => {
    if (spinning) return;
    const result = onSpinWheel(currency, selectedHero.id);
    if (!result) return;
    startSpinAnimation(result);
  };

  const filteredSkills = useMemo(() => {
    return UNIQUE_SKILLS.filter((skill) => {
      const isOwned = Boolean(sys.unlockedSkills[skill.id]);
      if (filter === 'unlocked') return isOwned;
      if (filter === 'locked') return !isOwned;
      if (
        filter === 'Rare' ||
        filter === 'Epic' ||
        filter === 'Legendary' ||
        filter === 'Mythic'
      ) {
        return skill.rarity === filter;
      }
      return true;
    });
  }, [filter, sys.unlockedSkills]);

  const activeReveal = revealedResult;
  const activeRevealMeta = activeReveal ? RARITY_META[activeReveal.rarity] : null;
  const activeRevealState = activeReveal
    ? sys.unlockedSkills[activeReveal.skill.id]
    : undefined;
  const activeRevealStats = activeReveal
    ? getUniqueSkillStats(activeReveal.skill, activeRevealState?.level ?? 1)
    : null;

  return (
    <div className="screen-enter absolute inset-0 z-30 flex items-center justify-center bg-black/88 p-2.5 sm:p-4 overflow-y-auto overscroll-contain">
      <div
        className="modal-enter w-full max-w-5xl rounded-2xl border bg-[#0b0a12] p-3.5 sm:p-5 my-auto shadow-2xl"
        style={{
          borderColor: systemUnlocked
            ? 'rgba(245, 193, 74, 0.45)'
            : 'rgba(161, 161, 170, 0.3)',
          boxShadow: systemUnlocked
            ? '0 0 42px rgba(245, 158, 11, 0.16)'
            : '0 0 32px rgba(0, 0, 0, 0.7)',
        }}
      >
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-zinc-800/80 pb-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-400 shrink-0" />
              <h2 className="font-display text-lg sm:text-2xl font-extrabold tracking-wide text-amber-100">
                Unique Skill System &amp; Spin Wheel
              </h2>
              <span
                className="rounded-md border px-2 py-0.5 font-mono-tabular text-[11px] font-bold"
                style={{
                  borderColor: systemUnlocked ? '#4ade8066' : '#f59e0b66',
                  backgroundColor: systemUnlocked
                    ? 'rgba(22, 101, 52, 0.25)'
                    : 'rgba(120, 53, 15, 0.3)',
                  color: systemUnlocked ? '#86efac' : '#fde68a',
                }}
              >
                {systemUnlocked
                  ? `LV. ${effectiveLv} · MAX SKILL LV. ${maxSkillCap}`
                  : `LOCKED · LV. ${effectiveLv} / ${SKILL_SYSTEM_UNLOCK_LEVEL}`}
              </span>
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              Champion:{' '}
              <span className="font-semibold text-zinc-100">{selectedHero.name}</span>
              {' · '}
              {equippedSkill ? (
                <span style={{ color: equippedSkill.color }}>
                  Equipped: {equippedSkill.name} (Key E)
                </span>
              ) : (
                <span>No Unique Skill equipped</span>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular">
            <span className="rounded-lg border border-purple-400/35 bg-purple-950/35 px-2.5 py-1 font-bold text-purple-200">
              Fragments: {sys.fragments}
            </span>
            <span className="rounded-lg border border-amber-400/35 bg-amber-950/35 px-2.5 py-1 font-bold text-amber-300">
              {saveData.bank.toLocaleString()}g
            </span>
            <span className="rounded-lg border border-sky-400/35 bg-sky-950/35 px-2.5 py-1 font-bold text-sky-300">
              {saveData.gems.toLocaleString()} Gems
            </span>
            <button
              type="button"
              onClick={onClose}
              disabled={spinning}
              className="rounded-lg border border-zinc-600/80 bg-zinc-900 px-3 py-1 font-display text-xs font-bold text-zinc-200 hover:border-white disabled:opacity-50 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>

        {/* Level 1-4 Unlock Gate Banner OR Level Tier Bar */}
        {!systemUnlocked ? (
          <div className="mt-3 rounded-xl border border-amber-500/40 bg-gradient-to-r from-amber-950/45 via-[#18111c] to-rose-950/35 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-amber-400 shrink-0" />
                <span className="font-display text-sm font-bold text-amber-200">
                  Unlocks at Level {SKILL_SYSTEM_UNLOCK_LEVEL} (+1 Free Spin Bonus!)
                </span>
              </div>
              <span className="font-mono-tabular text-xs font-bold text-amber-300">
                Lv. {effectiveLv} / {SKILL_SYSTEM_UNLOCK_LEVEL} ({sys.playerXp}/{xpNeeded} XP)
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full border border-amber-500/30 bg-black/60">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-yellow-300 transition-all duration-300"
                style={{ width: `${xpPct}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-zinc-300">
              Levels 1–4 use core Shadow Arts. Defeat enemies/bosses in battle or train Hero Stats to hit Level 5 and unlock the Skill Spin Wheel &amp; all 20 Unique Skills.
            </p>
          </div>
        ) : (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#12111d] px-3 py-2 text-xs">
            <div className="flex items-center gap-2 text-zinc-300">
              <Crown className="h-4 w-4 text-amber-400 shrink-0" />
              <span>
                Champion Lv. <b className="text-amber-300">{effectiveLv}</b>
                {' · '}Skill Upgrade Cap:{' '}
                <b className="text-emerald-300">
                  Lv. {maxSkillCap}/{MAX_UNIQUE_SKILL_LEVEL}
                </b>
                {nextCapPlayerLv
                  ? ` (Reach Lv. ${nextCapPlayerLv} for next tier)`
                  : ' (Max Tier Unlocked!)'}
              </span>
            </div>
            <span className="font-mono-tabular text-[11px] text-zinc-400">
              XP {sys.playerXp}/{xpNeeded} · Free Spins:{' '}
              <b className="text-amber-300">{sys.freeSpins}</b>
            </span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('wheel')}
              className={`rounded-lg border px-3.5 py-1.5 font-display text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === 'wheel'
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                  : 'border-white/15 bg-black/40 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Skill Spin Wheel
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('inventory')}
              className={`rounded-lg border px-3.5 py-1.5 font-display text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === 'inventory'
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                  : 'border-white/15 bg-black/40 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Skill Inventory ({unlockedCount}/{UNIQUE_SKILLS.length})
            </button>
          </div>

          {feedback && (
            <div className="rounded-lg border border-amber-400/45 bg-amber-950/40 px-3 py-1 text-xs font-semibold text-amber-200">
              {feedback}
            </div>
          )}
        </div>

        {/* TAB 1: SPIN WHEEL */}
        {activeTab === 'wheel' && (
          <div className="mt-3.5 grid grid-cols-1 lg:grid-cols-[1.08fr_1fr] gap-4 items-center">
            {/* Animated Fantasy Wheel Stage */}
            <div className="relative flex flex-col items-center justify-center rounded-2xl border border-amber-500/25 bg-[radial-gradient(circle_at_50%_45%,rgba(120,25,45,0.28),rgba(9,8,16,0.95))] p-3 sm:p-4">
              {/* Top Pointer */}
              <div
                aria-hidden="true"
                className="relative z-20 -mb-3 flex flex-col items-center"
              >
                <div
                  className="h-0 w-0 border-x-[12px] border-t-[24px] border-x-transparent border-t-amber-300"
                  style={{
                    filter: 'drop-shadow(0 0 8px rgba(251, 191, 36, 0.9))',
                  }}
                />
              </div>

              {/* Rotating Wheel */}
              <div className="relative w-full max-w-[330px] aspect-square">
                <div
                  className="absolute inset-0 rounded-full pointer-events-none"
                  style={{
                    boxShadow: spinning
                      ? '0 0 42px rgba(251, 191, 36, 0.45), inset 0 0 22px rgba(244, 63, 94, 0.35)'
                      : '0 0 28px rgba(251, 191, 36, 0.2)',
                  }}
                />
                <svg
                  viewBox="0 0 400 400"
                  className="h-full w-full select-none"
                  style={{
                    transform: `rotate(${wheelAngle}deg)`,
                  }}
                >
                  <defs>
                    <radialGradient id="skWheelCenter" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#fef3c7" />
                      <stop offset="45%" stopColor="#d97706" />
                      <stop offset="100%" stopColor="#451a03" />
                    </radialGradient>
                  </defs>

                  {/* Outer Golden Rim */}
                  <circle
                    cx="200"
                    cy="200"
                    r="194"
                    fill="#140c14"
                    stroke="#f5c14a"
                    strokeWidth="4"
                  />

                  {/* 20 Skill Slices */}
                  {UNIQUE_SKILLS.map((skill, idx) => {
                    const startDeg = idx * SLICE_DEG;
                    const endDeg = startDeg + SLICE_DEG;
                    const midDeg = startDeg + SLICE_DEG / 2;
                    const rarityMeta = RARITY_META[skill.rarity];
                    const owned = Boolean(sys.unlockedSkills[skill.id]);
                    const labelPos = polarToCartesian(200, 200, 134, midDeg);
                    const pegPos = polarToCartesian(200, 200, 187, startDeg);
                    const isEven = idx % 2 === 0;

                    return (
                      <g key={skill.id}>
                        <path
                          d={makeSlicePath(200, 200, 44, 182, startDeg, endDeg)}
                          fill={rarityMeta.color}
                          fillOpacity={isEven ? 0.32 : 0.2}
                          stroke="rgba(255, 255, 255, 0.16)"
                          strokeWidth="1"
                        />
                        <path
                          d={makeSlicePath(200, 200, 174, 182, startDeg, endDeg)}
                          fill={rarityMeta.color}
                          fillOpacity={owned ? 0.92 : 0.55}
                        />
                        <text
                          x={labelPos.x}
                          y={labelPos.y}
                          fill={owned ? '#ffffff' : '#e4e4e7'}
                          fontSize="8.5"
                          fontWeight="700"
                          textAnchor="middle"
                          dominantBaseline="central"
                          transform={`rotate(${midDeg - 90} ${labelPos.x} ${labelPos.y})`}
                        >
                          {skill.heroName.split(' ')[0]}
                        </text>
                        <circle
                          cx={pegPos.x}
                          cy={pegPos.y}
                          r="3.2"
                          fill="#fde68a"
                          stroke="#451a03"
                          strokeWidth="1"
                        />
                      </g>
                    );
                  })}

                  {/* Center Hub */}
                  <circle
                    cx="200"
                    cy="200"
                    r="44"
                    fill="#120912"
                    stroke="#f5c14a"
                    strokeWidth="3.5"
                  />
                  <circle
                    cx="200"
                    cy="200"
                    r="34"
                    fill="url(#skWheelCenter)"
                  />
                  <text
                    x="200"
                    y="200"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#1c0f04"
                    fontFamily="Cinzel, serif"
                    fontWeight="900"
                    fontSize="14"
                  >
                    {spinning ? '...' : systemUnlocked ? 'SPIN' : 'LV 5'}
                  </text>
                </svg>
              </div>

              {/* Drop Rate Legend */}
              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 text-[11px] font-mono-tabular">
                {(['Rare', 'Epic', 'Legendary', 'Mythic'] as UniqueSkillRarity[]).map(
                  (r) => (
                    <span
                      key={r}
                      className="rounded border px-2 py-0.5 font-semibold"
                      style={{
                        borderColor: `${RARITY_META[r].color}55`,
                        backgroundColor: RARITY_META[r].bg,
                        color: RARITY_META[r].color,
                      }}
                    >
                      {r} {RARITY_META[r].dropChanceLabel}
                    </span>
                  )
                )}
              </div>
            </div>

            {/* Right Controls + Reward Reveal */}
            <div className="flex flex-col gap-3">
              {/* Spin Buttons */}
              <div className="rounded-xl border border-white/10 bg-[#12111d] p-3">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-display font-bold tracking-wide text-zinc-100">
                    Spin Controls
                  </span>
                  {spinning && (
                    <button
                      type="button"
                      onClick={handleSkipSpin}
                      className="rounded border border-amber-400/50 bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-200 cursor-pointer"
                    >
                      Quick Reveal
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    disabled={!systemUnlocked || spinning || sys.freeSpins < 1}
                    onClick={() => handleTriggerSpin('free')}
                    className={`rounded-lg border px-2.5 py-2 text-center font-display text-xs font-extrabold transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                      sys.freeSpins > 0 && systemUnlocked
                        ? 'border-amber-300 bg-gradient-to-b from-amber-500/35 to-amber-900/40 text-amber-100 shadow-[0_0_16px_rgba(251,191,36,0.35)]'
                        : 'border-white/15 bg-black/45 text-zinc-300'
                    }`}
                  >
                    <div>FREE SPIN</div>
                    <div className="mt-0.5 font-mono-tabular text-[11px] text-amber-300">
                      {sys.freeSpins} Available
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={
                      !systemUnlocked || spinning || saveData.bank < SPIN_COIN_COST
                    }
                    onClick={() => handleTriggerSpin('coins')}
                    className="rounded-lg border border-amber-500/45 bg-gradient-to-b from-amber-900/35 to-black/60 px-2.5 py-2 text-center font-display text-xs font-extrabold text-amber-100 hover:border-amber-300 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <div>SPIN GOLD</div>
                    <div className="mt-0.5 font-mono-tabular text-[11px] text-amber-300">
                      {SPIN_COIN_COST}g
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={
                      !systemUnlocked || spinning || saveData.gems < SPIN_GEM_COST
                    }
                    onClick={() => handleTriggerSpin('gems')}
                    className="rounded-lg border border-sky-400/45 bg-gradient-to-b from-sky-900/35 to-black/60 px-2.5 py-2 text-center font-display text-xs font-extrabold text-sky-100 hover:border-sky-300 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <div>SPIN GEMS</div>
                    <div className="mt-0.5 font-mono-tabular text-[11px] text-sky-300">
                      {SPIN_GEM_COST} Gems
                    </div>
                  </button>
                </div>
              </div>

              {/* Reward Reveal Card */}
              {activeReveal && activeRevealMeta && activeRevealStats ? (
                <div
                  className="rounded-xl border p-3.5 transition-all"
                  style={{
                    borderColor: `${activeRevealMeta.color}88`,
                    background: `linear-gradient(145deg, ${activeRevealMeta.bg}, #0d0b14 70%)`,
                    boxShadow: `0 0 26px ${activeRevealMeta.glow}`,
                  }}
                >
                  <div className="flex items-start gap-3">
                    <div className="h-20 w-16 shrink-0 overflow-hidden rounded-lg border border-white/15 bg-black/50 p-1">
                      <img
                        src={getRosterImageAsset(activeReveal.skill.heroId)}
                        alt={activeReveal.skill.heroName}
                        className="h-full w-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className="rounded px-2 py-0.5 text-[10px] font-black tracking-wider"
                          style={{
                            backgroundColor: activeRevealMeta.color,
                            color: '#09090b',
                          }}
                        >
                          {activeRevealMeta.label}
                        </span>
                        <span className="text-[11px] font-semibold text-zinc-300">
                          {activeReveal.skill.heroName} Signature
                        </span>
                      </div>
                      <h3 className="mt-1 font-display text-base font-extrabold text-white truncate">
                        {activeReveal.skill.name}
                      </h3>
                      <p className="mt-0.5 text-xs font-semibold text-amber-200/95">
                        {activeReveal.skill.mechanicsSummary}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-3 font-mono-tabular text-[11px] text-zinc-300">
                        <span>
                          DMG:{' '}
                          <b className="text-amber-300">
                            {activeRevealStats.scaledDamage}
                          </b>
                        </span>
                        <span>
                          CD:{' '}
                          <b className="text-sky-300">
                            {(activeRevealStats.cooldownMs / 1000).toFixed(1)}s
                          </b>
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="mt-2 text-xs text-zinc-300 leading-relaxed">
                    {activeReveal.skill.description}
                  </p>

                  {activeReveal.isDuplicate ? (
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-purple-400/40 bg-purple-950/40 px-3 py-2 text-xs">
                      <span className="font-semibold text-purple-200">
                        Duplicate converted into +{activeReveal.fragmentsGained}{' '}
                        Skill Fragments!
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab('inventory')}
                        className="rounded border border-purple-300/50 bg-purple-500/20 px-2.5 py-1 font-bold text-purple-100 cursor-pointer"
                      >
                        Upgrade Skills
                      </button>
                    </div>
                  ) : (
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-emerald-300">
                        New Unique Skill Unlocked!
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onEquipSkill(selectedHero.id, activeReveal.skill.id)
                        }
                        className="rounded-lg border border-emerald-400/60 bg-emerald-600/30 px-3 py-1.5 font-display text-xs font-bold text-emerald-100 hover:bg-emerald-600/45 cursor-pointer"
                      >
                        {equippedSkill?.id === activeReveal.skill.id
                          ? `Equipped on ${selectedHero.name}`
                          : `Equip to ${selectedHero.name}`}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-xl border border-white/10 bg-[#12111d] p-4 text-xs text-zinc-300 leading-relaxed">
                  <div className="flex items-center gap-2 font-display text-sm font-bold text-amber-200">
                    <Zap className="h-4 w-4 text-amber-400" />
                    <span>How Unique Skills Work</span>
                  </div>
                  <ul className="mt-2 space-y-1.5 text-zinc-400">
                    <li>
                      • Every one of the 20 champions has an exclusive Unique Skill
                      with distinct VFX, damage bracket, and combat mechanics.
                    </li>
                    <li>
                      • Duplicate spins automatically convert into{' '}
                      <b className="text-purple-300">Skill Upgrade Fragments</b>{' '}
                      (+5 / +10 / +18 / +30 by rarity).
                    </li>
                    <li>
                      • Higher Champion Levels unlock higher Skill Upgrade caps (Lv
                      3 → 5 → 7 → 9 → 10) and damage scales against enemy Defense!
                    </li>
                    <li>
                      • Press <b className="text-amber-300">E</b> (or tap the
                      Unique Skill orb) in battle to unleash your equipped art.
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: INVENTORY & LEVEL-GATED UPGRADES */}
        {activeTab === 'inventory' && (
          <div className="mt-3.5">
            {/* Filters */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { key: 'all', label: `All (${UNIQUE_SKILLS.length})` },
                    { key: 'unlocked', label: `Unlocked (${unlockedCount})` },
                    {
                      key: 'locked',
                      label: `Locked (${UNIQUE_SKILLS.length - unlockedCount})`,
                    },
                    { key: 'Rare', label: 'Rare' },
                    { key: 'Epic', label: 'Epic' },
                    { key: 'Legendary', label: 'Legendary' },
                    { key: 'Mythic', label: 'Mythic' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setFilter(item.key)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      filter === item.key
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                        : 'border-white/15 bg-black/40 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="text-[11px] font-mono-tabular text-zinc-400">
                Preview vs 20 DEF foe at {selectedHero.name} ATK ({heroEffectiveStats.attack})
              </div>
            </div>

            {/* Skill Grid */}
            <div className="mt-3 grid max-h-[52vh] grid-cols-1 md:grid-cols-2 gap-2.5 overflow-y-auto pr-1">
              {filteredSkills.map((skill: UniqueSkillDef) => {
                const ownedState = sys.unlockedSkills[skill.id];
                const isUnlocked = Boolean(ownedState);
                const skillLv = ownedState?.level ?? 1;
                const meta = RARITY_META[skill.rarity];
                const stats = getUniqueSkillStats(skill, skillLv);
                const isEquipped = equippedSkill?.id === skill.id;
                const upgradeCost = getSkillUpgradeCost(skillLv, skill.rarity);
                const atMaxLevel = skillLv >= MAX_UNIQUE_SKILL_LEVEL;
                const atTierCap = !atMaxLevel && skillLv >= maxSkillCap;
                const previewDmg = computeDefenseAwareDamage({
                  rawPower: stats.scaledDamage,
                  attackerAttack: heroEffectiveStats.attack,
                  enemyDefense: 20,
                  ignoreDefPct: skill.ignoreDefPct,
                });

                return (
                  <div
                    key={skill.id}
                    className="flex flex-col justify-between rounded-xl border p-3 transition-colors"
                    style={{
                      borderColor: isEquipped
                        ? '#4ade8099'
                        : isUnlocked
                        ? `${meta.color}66`
                        : 'rgba(255,255,255,0.1)',
                      background: isUnlocked
                        ? `linear-gradient(135deg, ${meta.bg}, #0f0d18 65%)`
                        : 'rgba(15, 14, 22, 0.72)',
                    }}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="h-16 w-12 shrink-0 overflow-hidden rounded-lg border border-white/15 bg-black/55 p-0.5">
                        <img
                          src={getRosterImageAsset(skill.heroId)}
                          alt={skill.heroName}
                          className={`h-full w-full object-contain ${
                            isUnlocked ? '' : 'opacity-45 grayscale'
                          }`}
                          referrerPolicy="no-referrer"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <span
                            className="rounded px-1.5 py-0.5 text-[10px] font-black"
                            style={{
                              backgroundColor: meta.color,
                              color: '#09090b',
                            }}
                          >
                            {meta.label}
                          </span>
                          <span className="font-mono-tabular text-[11px] font-bold text-zinc-300">
                            {isUnlocked
                              ? `Lv. ${skillLv}/${MAX_UNIQUE_SKILL_LEVEL}`
                              : 'LOCKED'}
                          </span>
                        </div>

                        <div className="mt-1 flex items-center gap-1.5">
                          <h4 className="font-display text-sm font-extrabold text-white truncate">
                            {skill.name}
                          </h4>
                          {skill.heroId === selectedHero.id && (
                            <span className="rounded border border-amber-400/40 bg-amber-500/15 px-1.5 py-0.2 text-[9px] font-bold text-amber-300">
                              SIGNATURE
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          {skill.heroName} · {skill.mechanicsSummary}
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-3 font-mono-tabular text-[11px]">
                          <span className="inline-flex items-center gap-1 text-amber-300">
                            <Swords className="h-3 w-3" />
                            Base {skill.baseDamage} → Scaled {stats.scaledDamage}
                          </span>
                          <span className="inline-flex items-center gap-1 text-emerald-300">
                            <Flame className="h-3 w-3" />~{previewDmg} Hit
                          </span>
                          <span className="inline-flex items-center gap-1 text-sky-300">
                            <Shield className="h-3 w-3" />
                            {(stats.cooldownMs / 1000).toFixed(1)}s CD
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="mt-2 text-[11px] text-zinc-400 line-clamp-2">
                      {skill.description}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2">
                      {isUnlocked ? (
                        <>
                          <button
                            type="button"
                            disabled={!systemUnlocked}
                            onClick={() =>
                              onEquipSkill(
                                selectedHero.id,
                                isEquipped ? null : skill.id
                              )
                            }
                            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer disabled:opacity-45 ${
                              isEquipped
                                ? 'border-emerald-400/60 bg-emerald-600/30 text-emerald-100'
                                : 'border-white/20 bg-white/10 text-zinc-100 hover:border-amber-300'
                            }`}
                          >
                            {isEquipped && <Check className="h-3.5 w-3.5" />}
                            <span>
                              {isEquipped
                                ? `Equipped (${selectedHero.name})`
                                : `Equip to ${selectedHero.name}`}
                            </span>
                          </button>

                          {atMaxLevel ? (
                            <span className="font-mono-tabular text-[11px] font-bold text-amber-300">
                              MAX RANK
                            </span>
                          ) : atTierCap ? (
                            <span className="font-mono-tabular text-[11px] font-semibold text-amber-300/90">
                              Reach Lv. {nextCapPlayerLv} to Upgrade
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={!systemUnlocked}
                              onClick={() =>
                                onUpgradeSkill(skill.id, selectedHero.id)
                              }
                              className="rounded-md border border-purple-400/50 bg-purple-600/25 px-2.5 py-1 font-mono-tabular text-[11px] font-bold text-purple-100 hover:bg-purple-600/40 disabled:opacity-45 cursor-pointer"
                            >
                              Upgrade · {upgradeCost.fragments} Frag +{' '}
                              {upgradeCost.gold}g
                            </button>
                          )}
                        </>
                      ) : (
                        <div className="flex w-full items-center justify-between text-[11px] text-zinc-400">
                          <span className="inline-flex items-center gap-1">
                            <Lock className="h-3.5 w-3.5 text-zinc-500" />
                            Unlock via Skill Spin Wheel
                          </span>
                          <button
                            type="button"
                            onClick={() => setActiveTab('wheel')}
                            className="rounded border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-200 cursor-pointer"
                          >
                            Go to Wheel
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
