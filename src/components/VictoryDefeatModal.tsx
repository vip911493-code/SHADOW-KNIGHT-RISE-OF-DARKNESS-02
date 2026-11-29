import React, { useEffect, useState } from 'react';
import { PLAYABLE_ROSTER_HEROES, findAnyHeroById } from '../game/characterRoster';
import { getHeroArtworkPath } from '../game/heroes';
import { RunSummary, SaveData } from '../game/types';
import { formatTimeMs } from './GameHud';

interface VictoryDefeatModalProps {
  outcome: 'VICTORY' | 'GAME_OVER';
  summary: RunSummary;
  saveData: SaveData;
  onContinueVictory: () => void;
  onRetry: () => void;
  onMainMenu: () => void;
}

export const VictoryDefeatModal: React.FC<VictoryDefeatModalProps> = ({
  outcome,
  summary,
  onContinueVictory,
  onRetry,
  onMainMenu,
}) => {
  const hero = findAnyHeroById(summary.heroId) ?? PLAYABLE_ROSTER_HEROES[0];

  const isVictory = outcome === 'VICTORY';
  const targetGold = isVictory
    ? summary.isFinalVictory
      ? summary.goldEarned
      : summary.stageGold
    : summary.goldEarned;
  const targetKills = isVictory
    ? summary.isFinalVictory
      ? summary.totalKills
      : summary.stageKills
    : summary.totalKills;
  const targetTimeMs = isVictory
    ? summary.isFinalVictory
      ? summary.elapsedMs
      : summary.stageTimeMs
    : summary.elapsedMs;

  const [displayGold, setDisplayGold] = useState(0);
  const [displayKills, setDisplayKills] = useState(0);
  const [displayTimeMs, setDisplayTimeMs] = useState(0);

  // Count-up animation for Victory rewards & Defeat stats
  useEffect(() => {
    let rafId = 0;
    const durationMs = isVictory ? 950 : 650;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayGold(Math.round(targetGold * eased));
      setDisplayKills(Math.round(targetKills * eased));
      setDisplayTimeMs(Math.round(targetTimeMs * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isVictory, targetGold, targetKills, targetTimeMs]);

  if (isVictory) {
    return (
      <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/80 p-3 sm:p-5 overflow-y-auto">
        <div
          className="w-full max-w-xl rounded-2xl border bg-[#0c0a12]/95 p-5 sm:p-6 shadow-2xl"
          style={{
            borderColor: '#f59e0b66',
            boxShadow: `0 0 50px rgba(239, 68, 68, 0.22), 0 0 28px ${hero.color}24`,
          }}
        >
          {/* Animated Red-Gold VICTORY Title */}
          <div className="text-center">
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300/80">
              {summary.heroName} ·{' '}
              {summary.mode === 'endless'
                ? `Endless Stage ${summary.stageReached} Cleared`
                : `Stage ${summary.stageReached}/${summary.maxStage} Cleared`}
              {summary.isNewBest ? ' · New Best Time!' : ''}
            </div>
            <h2
              className="mt-1 font-display text-4xl sm:text-5xl font-black tracking-wider bg-gradient-to-b from-yellow-200 via-amber-400 to-red-600 bg-clip-text text-transparent animate-[victoryTitleIn_0.55s_cubic-bezier(0.22,1,0.36,1)_forwards]"
              style={{
                filter: 'drop-shadow(0 0 18px rgba(239, 68, 68, 0.55))',
              }}
            >
              VICTORY
            </h2>
          </div>

          {/* Full-Body Hero Victory Showcase + Rewards Panel */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-[190px_1fr] gap-4 items-center">
            <div className="flex flex-col items-center">
              <div
                className="relative aspect-[4/5] w-[168px] sm:w-[180px] overflow-hidden rounded-xl border border-amber-400/35 p-2 flex items-center justify-center"
                style={{
                  background: `radial-gradient(circle at 50% 48%, ${hero.color}38 0%, ${hero.bgBottom}44 55%, #08060c 100%)`,
                  boxShadow: `0 0 28px ${hero.color}30`,
                }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4 rounded-full border border-dashed opacity-50 animate-spin"
                  style={{ borderColor: `${hero.color}88`, animationDuration: '18s' }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-2 left-1/2 h-3 w-[70%] -translate-x-1/2 rounded-full blur-sm"
                  style={{
                    background: `radial-gradient(ellipse at center, #f59e0b88 0%, transparent 100%)`,
                  }}
                />
                <img
                  src={getHeroArtworkPath(hero.id)}
                  alt={`${hero.name} victory pose`}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="relative z-10 h-full w-full object-contain object-center select-none"
                  style={{
                    filter: `drop-shadow(0 10px 18px rgba(0,0,0,0.95)) drop-shadow(0 0 12px ${hero.color}55)`,
                  }}
                />
              </div>

              {/* 1 to 3 Stars */}
              <div className="mt-2.5 flex items-center gap-2" aria-label={`${summary.stars} out of 3 stars`}>
                {[1, 2, 3].map((starIdx) => {
                  const earned = starIdx <= summary.stars;
                  return (
                    <span
                      key={starIdx}
                      className={`inline-block text-2xl sm:text-3xl leading-none ${
                        earned
                          ? 'text-amber-300 animate-[starPopIn_0.45s_cubic-bezier(0.22,1,0.36,1)_both]'
                          : 'text-zinc-700'
                      }`}
                      style={
                        earned
                          ? {
                              animationDelay: `${180 + (starIdx - 1) * 160}ms`,
                              filter: 'drop-shadow(0 0 10px rgba(251, 191, 36, 0.7))',
                            }
                          : undefined
                      }
                    >
                      ★
                    </span>
                  );
                })}
              </div>
              <div className="mt-0.5 font-mono-tabular text-[11px] text-zinc-400">
                HP Left {summary.hpLeftPct}% · {summary.stars}/3 Stars
              </div>
            </div>

            {/* Count-up Rewards List */}
            <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-white/10 bg-black/35 p-4">
              <div className="text-[11px] font-bold uppercase tracking-widest text-amber-300/80">
                {summary.isFinalVictory ? 'Campaign Rewards' : 'Stage Rewards'}
              </div>

              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="text-sm text-zinc-300">Gold Earned</span>
                <span className="font-mono-tabular text-lg font-extrabold text-amber-300">
                  +{displayGold}g
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="text-sm text-zinc-300">Enemies Defeated</span>
                <span className="font-mono-tabular text-lg font-extrabold text-zinc-100">
                  {displayKills}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="text-sm text-zinc-300">Time Taken</span>
                <span className="font-mono-tabular text-lg font-extrabold text-sky-300">
                  {formatTimeMs(displayTimeMs)}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs text-zinc-400 pt-0.5 font-mono-tabular">
                <span>Bank Total: {summary.bankTotal}g</span>
                <span>
                  {summary.itemsFound > 0
                    ? `Loot Found: ${summary.itemsFound}`
                    : `Max Combo: ${summary.maxHits}`}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-5 flex items-center gap-3">
            <button
              type="button"
              onClick={onContinueVictory}
              className="flex-1 rounded-lg bg-gradient-to-r from-amber-400 via-amber-300 to-red-500 px-5 py-2.5 text-sm font-extrabold text-zinc-950 shadow-lg hover:brightness-110 transition-all whitespace-nowrap cursor-pointer"
            >
              Continue
            </button>
            <button
              type="button"
              onClick={onMainMenu}
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-zinc-200 hover:border-zinc-500 transition-colors whitespace-nowrap cursor-pointer"
            >
              Main Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  // DEFEAT SCREEN
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/82 p-4 overflow-y-auto">
      <div
        className="w-full max-w-md rounded-2xl border border-red-500/45 bg-[#0e080c]/95 p-6 sm:p-7 shadow-2xl"
        style={{
          boxShadow: '0 0 48px rgba(239, 68, 68, 0.24)',
        }}
      >
        <div className="text-center">
          <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-red-300/75">
            {summary.heroName} ·{' '}
            {summary.mode === 'endless'
              ? `Endless Stage ${summary.stageReached}`
              : `Stage ${summary.stageReached}/${summary.maxStage}`}
          </div>
          <h2
            className="mt-1 font-display text-4xl sm:text-5xl font-black tracking-wider text-red-500 animate-[defeatTitleIn_0.4s_ease-out_forwards]"
            style={{
              textShadow: '0 0 24px rgba(239, 68, 68, 0.55)',
            }}
          >
            DEFEAT
          </h2>
          <p className="mt-1.5 text-sm text-zinc-300">
            The shadow legion overwhelmed your stand.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-y border-red-900/50 py-4 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">Time</span>
            <span className="font-mono-tabular font-semibold text-zinc-100">
              {formatTimeMs(displayTimeMs)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">Enemies</span>
            <span className="font-mono-tabular font-semibold text-zinc-100">
              {displayKills}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">Gold Earned</span>
            <span className="font-mono-tabular font-semibold text-amber-300">
              +{displayGold}g
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">Bank Total</span>
            <span className="font-mono-tabular font-semibold text-amber-300">
              {summary.bankTotal}g
            </span>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={onRetry}
            className="flex-1 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-red-500 transition-colors whitespace-nowrap cursor-pointer"
          >
            Retry
          </button>
          <button
            type="button"
            onClick={onMainMenu}
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-zinc-200 hover:border-zinc-500 transition-colors whitespace-nowrap cursor-pointer"
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
};
