import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Compass, Lock, Skull, Swords } from 'lucide-react';
import {
  BATTLE_MAPS,
  BattleMapId,
  getBattleMapDef,
  getStoryMapForStage,
} from '../game/maps';
import { GameMode, HeroDef, RunStartOptions, SaveData } from '../game/types';

interface RealmSelectScreenProps {
  selectedHero: HeroDef;
  saveData: SaveData;
  onSelectMode: (mode: GameMode) => void;
  onSelectEndlessMap: (mapId: BattleMapId) => void;
  onLaunchRun: (hero: HeroDef, options?: RunStartOptions) => void;
  onOpenBosses: () => void;
  onBack: () => void;
}

const STORY_STAGES = [
  {
    stage: 1,
    title: 'Stage 1 · Shadowed Canopy',
    boss: 'Stone Brute',
    mapId: getStoryMapForStage(1),
    enemies: 'Fiends, Shadow Hounds & Gargoyle Bats',
  },
  {
    stage: 2,
    title: 'Stage 2 · Frozen Citadel',
    boss: 'Void Mage',
    mapId: getStoryMapForStage(2),
    enemies: 'Frost Hounds, Void Archers & Ice Hazards',
  },
  {
    stage: 3,
    title: 'Stage 3 · Caldera Abyss',
    boss: 'Wolf Lord',
    mapId: getStoryMapForStage(3),
    enemies: 'Feral Packs & Molten Lava Pits',
  },
  {
    stage: 4,
    title: 'Stage 4 · Obsidian Keep',
    boss: 'Blood Titan',
    mapId: getStoryMapForStage(4),
    enemies: 'Crimson Guards & Falling Boulders',
  },
  {
    stage: 5,
    title: 'Stage 5 · Sovereign Throne',
    boss: 'Shadow King',
    mapId: getStoryMapForStage(5),
    enemies: 'Final Gauntlet + Twin Boss Loot Drops',
  },
];

export const RealmSelectScreen: React.FC<RealmSelectScreenProps> = ({
  selectedHero,
  saveData,
  onSelectMode,
  onSelectEndlessMap,
  onLaunchRun,
  onOpenBosses,
  onBack,
}) => {
  const maxUnlockedStage = Math.min(5, Math.max(1, saveData.bestStage + 1));
  const [pickedStage, setPickedStage] = useState<number>(maxUnlockedStage);
  const heroUnlocked = saveData.unlockedIds.includes(selectedHero.id);

  const selectedStageMeta =
    STORY_STAGES.find((s) => s.stage === pickedStage) ?? STORY_STAGES[0];
  const selectedStageMap = getBattleMapDef(selectedStageMeta.mapId);
  const endlessMap = getBattleMapDef(saveData.endlessMap);

  return (
    <div className="screen-enter absolute inset-0 z-30 flex flex-col bg-[#06060b]/96 p-3 sm:p-5 lg:p-6 overflow-y-auto overscroll-contain">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3 shrink-0">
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
              Realms & Campaign Stages
            </h1>
            <p className="text-[11px] sm:text-xs text-zinc-400">
              Select a Story stage or Endless realm · Hero: {selectedHero.name}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenBosses}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-500/50 bg-rose-950/30 px-3 text-xs font-bold text-rose-200 hover:border-rose-400 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Skull className="h-3.5 w-3.5" />
            <span>Boss Sanctum</span>
          </button>
          <div className="inline-flex rounded-lg border border-white/15 bg-black/70 p-0.5">
            <button
              type="button"
              onClick={() => onSelectMode('story')}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                saveData.mode === 'story'
                  ? 'bg-red-900/85 text-white border border-red-400/70'
                  : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
              }`}
            >
              Story Mode
            </button>
            <button
              type="button"
              onClick={() => onSelectMode('endless')}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                saveData.mode === 'endless'
                  ? 'bg-red-900/85 text-white border border-red-400/70'
                  : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
              }`}
            >
              Endless ∞
            </button>
          </div>
        </div>
      </div>

      {/* 4 Dark Fantasy Realms Showcase */}
      <div className="mx-auto mt-4 w-full max-w-6xl">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-display text-sm sm:text-base font-bold text-zinc-200 flex items-center gap-2">
            <Compass className="h-4 w-4 text-emerald-400" />
            <span>The Four Shadow Realms</span>
          </h2>
          <span className="font-mono-tabular text-xs text-zinc-400">
            {saveData.mode === 'endless'
              ? `Endless Map: ${endlessMap.name}`
              : `Story Stage ${pickedStage}/5 · ${selectedStageMap.name}`}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {BATTLE_MAPS.map((map) => {
            const isSelectedRealm =
              saveData.mode === 'endless'
                ? saveData.endlessMap === map.id
                : selectedStageMap.id === map.id;
            const stageForMap =
              map.id === 'dark-forest'
                ? 1
                : map.id === 'ice-kingdom'
                ? 2
                : map.id === 'lava-world'
                ? 3
                : 4;
            const realmUnlocked =
              saveData.mode === 'endless' || stageForMap <= maxUnlockedStage;

            return (
              <button
                key={map.id}
                type="button"
                onClick={() => {
                  if (saveData.mode === 'endless') {
                    onSelectEndlessMap(map.id);
                  } else if (realmUnlocked) {
                    setPickedStage(stageForMap);
                  }
                }}
                className="flex flex-col justify-between rounded-xl border p-4 text-left transition-all cursor-pointer"
                style={{
                  background: `linear-gradient(155deg, ${map.skyTop}ee, ${map.skyBottom}aa 65%, #07070c 100%)`,
                  borderColor: isSelectedRealm ? map.accent : 'rgba(255,255,255,0.14)',
                  boxShadow: isSelectedRealm ? `0 0 24px ${map.accent}35` : 'none',
                  opacity: realmUnlocked ? 1 : 0.55,
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-display text-base sm:text-lg font-extrabold"
                      style={{ color: isSelectedRealm ? map.accent : '#f4f4f5' }}
                    >
                      {map.name}
                    </span>
                    {!realmUnlocked && <Lock className="h-3.5 w-3.5 text-zinc-400" />}
                  </div>
                  <div className="mt-1 inline-block rounded border border-white/15 bg-black/55 px-2 py-0.5 text-[11px] font-semibold text-zinc-200">
                    Hazard: {map.hazardLabel}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-2 text-[11px] text-zinc-300 font-mono-tabular">
                  <span>
                    {saveData.mode === 'endless'
                      ? 'x1.5 Gold Scaling'
                      : `Story Stage ${stageForMap}${map.id === 'dragon-castle' ? '–5' : ''}`}
                  </span>
                  <span style={{ color: isSelectedRealm ? map.accent : '#a1a1aa' }}>
                    {isSelectedRealm ? 'Selected' : realmUnlocked ? 'Select' : 'Locked'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Story Stages List or Endless Briefing */}
      <div className="mx-auto mt-4 w-full max-w-6xl flex-1">
        {saveData.mode === 'story' ? (
          <div className="rounded-xl border border-white/12 bg-[#0c0c15] p-3.5 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
              <h3 className="font-display text-base sm:text-lg font-extrabold text-zinc-100">
                Campaign Stages (1–5)
              </h3>
              <span className="font-mono-tabular text-xs text-zinc-400">
                Cleared: {saveData.bestStage}/5
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              {STORY_STAGES.map((st) => {
                const stMap = getBattleMapDef(st.mapId);
                const unlocked = st.stage <= maxUnlockedStage;
                const cleared = st.stage <= saveData.bestStage;
                const active = pickedStage === st.stage;

                return (
                  <button
                    key={st.stage}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => setPickedStage(st.stage)}
                    className={`flex flex-col justify-between rounded-xl border p-3 text-left transition-all ${
                      unlocked
                        ? 'cursor-pointer hover:-translate-y-0.5'
                        : 'opacity-45 cursor-not-allowed'
                    }`}
                    style={{
                      borderColor: active
                        ? stMap.accent
                        : cleared
                        ? 'rgba(52,211,153,0.4)'
                        : 'rgba(255,255,255,0.12)',
                      backgroundColor: active ? '#151526' : '#0f0f18',
                      boxShadow: active ? `0 0 18px ${stMap.accent}33` : 'none',
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className="font-mono-tabular text-[11px] font-bold"
                          style={{ color: stMap.accent }}
                        >
                          {stMap.name}
                        </span>
                        {cleared ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        ) : !unlocked ? (
                          <Lock className="h-3.5 w-3.5 text-zinc-500" />
                        ) : null}
                      </div>
                      <div className="mt-1 font-display text-sm font-bold text-zinc-100">
                        {st.title}
                      </div>
                      <p className="mt-1 text-[11px] text-zinc-400">{st.enemies}</p>
                    </div>

                    <div className="mt-3 border-t border-white/10 pt-2 text-[11px] flex items-center justify-between">
                      <span className="text-rose-300 font-semibold">Boss: {st.boss}</span>
                      <span className="font-mono-tabular text-zinc-400">
                        {unlocked ? (active ? 'Ready' : 'Pick') : 'Locked'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-white/12 bg-[#0c0c15] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3
                className="font-display text-xl font-extrabold"
                style={{ color: endlessMap.accent }}
              >
                Endless ∞ · {endlessMap.name}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-zinc-300">
                Battle escalating waves indefinitely with x1.5 gold rewards. Active Hazard:{' '}
                <span className="font-semibold text-white">{endlessMap.hazardLabel}</span>.
              </p>
              <p className="mt-1 font-mono-tabular text-xs text-amber-300">
                Personal Best: Stage {saveData.bestEndlessStage}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Launch Footer */}
      <div className="mx-auto mt-4 flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 rounded-xl border border-white/12 bg-[#0c0c15] p-3.5 shrink-0">
        <div className="text-xs text-zinc-300">
          {!heroUnlocked ? (
            <span className="text-amber-300 font-semibold">
              {selectedHero.name} is locked. Unlock them in Heroes first to deploy.
            </span>
          ) : saveData.mode === 'story' ? (
            <span>
              Deploying <strong style={{ color: selectedHero.color }}>{selectedHero.name}</strong> into{' '}
              <strong className="text-white">{selectedStageMeta.title}</strong> ({selectedStageMap.name})
            </span>
          ) : (
            <span>
              Deploying <strong style={{ color: selectedHero.color }}>{selectedHero.name}</strong> into{' '}
              <strong className="text-white">Endless · {endlessMap.name}</strong>
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={!heroUnlocked}
          onClick={() => {
            if (saveData.mode === 'story') {
              onLaunchRun(selectedHero, {
                startStage: pickedStage,
                mapId: selectedStageMap.id,
              });
            } else {
              onLaunchRun(selectedHero, {
                startStage: 1,
                mapId: saveData.endlessMap,
              });
            }
          }}
          className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg px-7 text-sm font-extrabold transition-opacity whitespace-nowrap ${
            heroUnlocked
              ? 'text-zinc-950 hover:opacity-90 cursor-pointer'
              : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
          }`}
          style={
            heroUnlocked
              ? {
                  backgroundColor: selectedHero.color,
                  boxShadow: `0 0 22px ${selectedHero.color}44`,
                }
              : undefined
          }
        >
          <Swords className="h-4 w-4" />
          <span>
            {saveData.mode === 'story'
              ? `DEPLOY TO STAGE ${pickedStage}`
              : 'ENTER ENDLESS'}
          </span>
        </button>
      </div>
    </div>
  );
};
