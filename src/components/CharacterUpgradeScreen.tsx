import React, { useState } from 'react';
import {
  ArrowLeft,
  Flame,
  Heart,
  Lock,
  Palette,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import { PLAYABLE_ROSTER_HEROES } from '../game/characterRoster';
import {
  HERO_UPGRADE_STATS,
  MAX_HERO_UPGRADE_LV,
  getHeroArtworkPath,
  getHeroEffectiveStats,
  getHeroUpgradeCost,
  sanitizeHeroUpgradeRank,
} from '../game/heroes';
import { getEmptySkillTreeState } from '../game/skillTree';
import { HeroDef, HeroUpgradeStatKey, SaveData } from '../game/types';
import { getLegendaryWeapon } from '../game/weapons';
import { formatTimeMs } from './GameHud';
import { Hero3DPreview } from './Hero3DPreview';

interface CharacterUpgradeScreenProps {
  hero: HeroDef;
  saveData: SaveData;
  bestTimes: Record<string, number | null>;
  feedback: string | null;
  onSelectHero: (hero: HeroDef) => void;
  onUnlockHero: (hero: HeroDef) => void;
  onUpgradeStat: (heroId: string, stat: HeroUpgradeStatKey) => void;
  onOpenSkillTree: (hero: HeroDef) => void;
  onOpenCustomize: (hero: HeroDef) => void;
  onOpenRealms: () => void;
  onBattleNow: (hero: HeroDef) => void;
  onBack: () => void;
}

const STAT_ICONS: Record<HeroUpgradeStatKey, React.ReactNode> = {
  atkLv: <Swords className="h-4 w-4 text-rose-400" />,
  hpLv: <Heart className="h-4 w-4 text-emerald-400" />,
  defLv: <Shield className="h-4 w-4 text-sky-400" />,
  spdLv: <Zap className="h-4 w-4 text-amber-300" />,
};

export const CharacterUpgradeScreen: React.FC<CharacterUpgradeScreenProps> = ({
  hero,
  saveData,
  bestTimes,
  feedback,
  onSelectHero,
  onUnlockHero,
  onUpgradeStat,
  onOpenSkillTree,
  onOpenCustomize,
  onOpenRealms,
  onBattleNow,
  onBack,
}) => {
  const [flourishTick, setFlourishTick] = useState(0);

  const unlocked = saveData.unlockedIds.includes(hero.id);
  const stats = getHeroEffectiveStats(hero, saveData);
  const rank = sanitizeHeroUpgradeRank(saveData.heroUpgrades?.[hero.id]);
  const treeState = saveData.skillTrees[hero.id] ?? getEmptySkillTreeState();
  const equippedWeapon = getLegendaryWeapon(saveData.equippedWeapon);
  const bestMs = bestTimes[hero.id] ?? null;

  const handleTrainStat = (stat: HeroUpgradeStatKey) => {
    onUpgradeStat(hero.id, stat);
    setFlourishTick((n) => n + 1);
  };

  return (
    <div className="screen-enter absolute inset-0 z-30 flex flex-col bg-[#06060b]/96 p-3 sm:p-5 lg:p-6 overflow-y-auto overscroll-contain">
      {/* Top Bar */}
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-black/70 px-3 text-xs font-semibold text-zinc-200 hover:border-white/40 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
          <div>
            <h1 className="font-display text-lg sm:text-2xl font-extrabold tracking-wide text-zinc-50">
              Warrior Sanctum · Details & Training
            </h1>
            <p className="text-[11px] sm:text-xs text-zinc-400">
              Inspect 3D stance, train permanent hero attributes, and review combat arts.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 font-mono-tabular text-xs sm:text-sm">
          <span className="rounded-lg border border-amber-500/35 bg-amber-950/25 px-3 py-1.5 font-bold text-amber-300">
            {saveData.bank.toLocaleString()} Gold
          </span>
          <span className="rounded-lg border border-cyan-500/35 bg-cyan-950/25 px-3 py-1.5 font-bold text-cyan-300">
            {saveData.gems.toLocaleString()} Gems
          </span>
        </div>
      </div>

      {/* Hero Quick Switcher Strip */}
      <div className="mx-auto mt-3 flex w-full max-w-6xl items-center gap-1.5 overflow-x-auto pb-1 shrink-0">
        {PLAYABLE_ROSTER_HEROES.map((h) => {
          const isCurrent = h.id === hero.id;
          const isOwned = saveData.unlockedIds.includes(h.id);
          return (
            <button
              key={h.id}
              type="button"
              onClick={() => onSelectHero(h)}
              className="flex shrink-0 items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left transition-all cursor-pointer"
              style={{
                borderColor: isCurrent ? h.color : 'rgba(255,255,255,0.12)',
                backgroundColor: isCurrent ? `${h.color}20` : '#0d0d16',
                boxShadow: isCurrent ? `0 0 14px ${h.color}33` : 'none',
              }}
            >
              <img
                src={getHeroArtworkPath(h.id)}
                alt={h.name}
                referrerPolicy="no-referrer"
                className={`h-7 w-7 object-contain object-center ${
                  isOwned ? '' : 'opacity-45 grayscale'
                }`}
              />
              <span
                className="text-xs font-bold whitespace-nowrap"
                style={{ color: isCurrent ? h.color : isOwned ? '#e4e4e7' : '#71717a' }}
              >
                {h.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Content Split */}
      <div className="mx-auto mt-3 grid w-full max-w-6xl flex-1 grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: 3D Preview + Hero Combat Profile */}
        <div className="flex flex-col gap-3 lg:col-span-5">
          <Hero3DPreview
            hero={hero}
            weaponGlowColor={equippedWeapon?.glowColor ?? null}
            locked={!unlocked}
            flourishTrigger={flourishTick}
            className="h-[250px] sm:h-[300px] lg:h-[320px] w-full"
          />

          <div
            className="rounded-xl border bg-[#0c0c15] p-3.5 sm:p-4"
            style={{ borderColor: `${hero.color}44` }}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h2
                    className="font-display text-xl sm:text-2xl font-extrabold"
                    style={{ color: hero.color }}
                  >
                    {hero.name}
                  </h2>
                  <span
                    className="rounded border px-2 py-0.5 font-mono-tabular text-[11px] font-bold"
                    style={{
                      borderColor: `${hero.color}66`,
                      color: hero.color,
                      backgroundColor: `${hero.color}18`,
                    }}
                  >
                    LV {stats.level}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-zinc-400">{hero.roleHint}</p>
              </div>
              <div className="text-right font-mono-tabular">
                <div className="text-xs text-zinc-400">COMBAT POWER</div>
                <div className="text-lg font-extrabold text-amber-300">{stats.power}</div>
              </div>
            </div>

            {/* Effective Combat Telemetry */}
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono-tabular">
              <div className="rounded-lg border border-white/10 bg-black/45 px-2.5 py-2">
                <div className="text-[10px] text-zinc-500">MAX HP</div>
                <div className="text-sm font-bold text-emerald-300">{stats.maxHp}</div>
              </div>
              <div className="rounded-lg border border-white/10 bg-black/45 px-2.5 py-2">
                <div className="text-[10px] text-zinc-500">ATK BONUS</div>
                <div className="text-sm font-bold text-rose-300">+{stats.atkBonusPct}%</div>
              </div>
              <div className="rounded-lg border border-white/10 bg-black/45 px-2.5 py-2">
                <div className="text-[10px] text-zinc-500">ARMOR RED.</div>
                <div className="text-sm font-bold text-sky-300">{stats.defPct}%</div>
              </div>
              <div className="rounded-lg border border-white/10 bg-black/45 px-2.5 py-2">
                <div className="text-[10px] text-zinc-500">SPD / CRIT</div>
                <div className="text-sm font-bold text-amber-200">
                  {stats.moveSpeed} · {stats.critBonusPct}%
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-xs">
              <span className="font-mono-tabular text-zinc-400">
                Best Clear: {bestMs !== null ? formatTimeMs(bestMs) : 'Uncharted'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenSkillTree(hero)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/60 px-2.5 py-1.5 text-xs font-semibold text-zinc-100 hover:border-white/40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="h-3.5 w-3.5" style={{ color: hero.color }} />
                  <span>Skill Tree ({treeState.unlocked.length}/12)</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenCustomize(hero)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/60 px-2.5 py-1.5 text-xs font-semibold text-zinc-100 hover:border-white/40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Palette className="h-3.5 w-3.5 text-amber-300" />
                  <span>Customize</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Training Upgrades + Active Skills */}
        <div className="flex flex-col justify-between gap-3 lg:col-span-7">
          <div className="rounded-xl border border-white/12 bg-[#0c0c15] p-3.5 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
              <div>
                <h3 className="font-display text-base sm:text-lg font-extrabold text-zinc-100">
                  Attribute Training
                </h3>
                <p className="text-xs text-zinc-400">
                  Permanent combat bonuses bound to {hero.name} across Story & Endless.
                </p>
              </div>
              {feedback && (
                <span className="text-xs font-semibold text-amber-300">{feedback}</span>
              )}
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {HERO_UPGRADE_STATS.map((meta) => {
                const lv = rank[meta.key];
                const maxed = lv >= MAX_HERO_UPGRADE_LV;
                const cost = getHeroUpgradeCost(lv);
                const affordable = saveData.bank >= cost;
                const disabled = !unlocked || maxed || !affordable;

                return (
                  <div
                    key={meta.key}
                    className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#12121e] p-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {STAT_ICONS[meta.key]}
                          <span className="font-display text-sm font-bold text-zinc-100">
                            {meta.label}
                          </span>
                        </div>
                        <span className="font-mono-tabular text-xs font-bold text-amber-300">
                          Lv {lv}/{MAX_HERO_UPGRADE_LV}
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] font-semibold text-emerald-300">
                        {meta.perRankLabel}
                      </div>
                      <p className="mt-0.5 text-[11px] text-zinc-400">{meta.description}</p>

                      {/* Rank Pips */}
                      <div className="mt-2.5 flex items-center gap-1">
                        {Array.from({ length: MAX_HERO_UPGRADE_LV }).map((_, idx) => (
                          <span
                            key={idx}
                            className="h-1.5 flex-1 rounded-sm transition-colors"
                            style={{
                              backgroundColor:
                                idx < lv ? hero.color : 'rgba(255,255,255,0.1)',
                              boxShadow:
                                idx < lv ? `0 0 6px ${hero.color}88` : 'none',
                            }}
                          />
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => handleTrainStat(meta.key)}
                      className={`mt-3 flex h-9 w-full items-center justify-between rounded-lg border px-3 text-xs font-bold transition-colors whitespace-nowrap ${
                        !unlocked
                          ? 'border-zinc-800 bg-zinc-950 text-zinc-500 cursor-not-allowed'
                          : maxed
                          ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300 cursor-default'
                          : affordable
                          ? 'border-amber-400/60 bg-amber-950/40 text-amber-200 hover:border-amber-300 hover:bg-amber-900/50 cursor-pointer'
                          : 'border-zinc-800 bg-zinc-950/70 text-zinc-500 cursor-not-allowed'
                      }`}
                    >
                      <span>
                        {!unlocked
                          ? 'Hero Locked'
                          : maxed
                          ? 'Mastered'
                          : `Train ${meta.shortLabel}`}
                      </span>
                      <span className="font-mono-tabular">
                        {maxed ? 'MAX' : `${cost}g`}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Combat Skills Overview */}
          <div className="rounded-xl border border-white/12 bg-[#0c0c15] p-3.5 sm:p-4">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-rose-400" />
                <h3 className="font-display text-sm sm:text-base font-bold text-zinc-100">
                  Signature Combat Arts
                </h3>
              </div>
              <span className="text-[11px] font-mono-tabular text-zinc-400">
                U / I / O · Ult M
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {hero.skills.map((skill, idx) => (
                <div
                  key={skill.name}
                  className="rounded-lg border border-white/10 bg-black/50 p-2.5"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-sm font-bold text-zinc-100 truncate">
                      <span style={{ color: hero.color }}>{skill.icon}</span> {skill.name}
                    </span>
                    <span className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-zinc-300">
                      {['U', 'I', 'O'][idx]}
                    </span>
                  </div>
                  <div className="mt-1 font-mono-tabular text-[11px] text-zinc-400">
                    DMG Scale +{stats.atkBonusPct}%
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-white/12 bg-[#0c0c15] p-3.5">
            <button
              type="button"
              onClick={onOpenRealms}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-white/20 bg-black/70 px-4 text-xs sm:text-sm font-bold text-zinc-100 hover:border-white/45 transition-colors cursor-pointer whitespace-nowrap"
            >
              Choose Realm & Stage
            </button>

            {unlocked ? (
              <button
                type="button"
                onClick={() => onBattleNow(hero)}
                className="inline-flex h-10 flex-1 sm:flex-none items-center justify-center gap-2 rounded-lg px-7 text-sm font-extrabold text-zinc-950 transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: hero.color,
                  boxShadow: `0 0 22px ${hero.color}55`,
                }}
              >
                <Swords className="h-4 w-4" />
                <span>ENTER BATTLE</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onUnlockHero(hero)}
                className={`inline-flex h-10 flex-1 sm:flex-none items-center justify-center gap-2 rounded-lg border px-6 text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                  saveData.bank >= hero.unlockCost
                    ? 'border-amber-300 bg-amber-500 text-zinc-950 hover:bg-amber-400'
                    : 'border-zinc-700 bg-zinc-900 text-zinc-400'
                }`}
              >
                <Lock className="h-4 w-4" />
                <span>Unlock for {hero.unlockCost}g</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
