import React from 'react';
import { ArrowLeft, CheckCircle2, Flame, ShieldAlert, Skull, Swords } from 'lucide-react';
import { BattleMapId, getBattleMapDef, getStoryMapForStage } from '../game/maps';
import { HeroDef, RunStartOptions, SaveData } from '../game/types';

interface BossDef {
  stage: number;
  name: string;
  title: string;
  color: string;
  hp: number;
  realmId: BattleMapId;
  traits: string;
  rewardText: string;
}

const BOSS_ROSTER: BossDef[] = [
  {
    stage: 1,
    name: 'Stone Brute',
    title: 'Warden of the Canopy',
    color: '#ff9900',
    hp: 4500,
    realmId: getStoryMapForStage(1),
    traits: 'Crushing ground slams & heavy knockback charge.',
    rewardText: '+50g · +1 SP · Rare Gear Drop',
  },
  {
    stage: 2,
    name: 'Void Mage',
    title: 'Archon of the Citadels',
    color: '#cc55ff',
    hp: 6000,
    realmId: getStoryMapForStage(2),
    traits: 'Arcane shadow volleys & icy arena footing.',
    rewardText: '+50g · +1 SP · Rare+ Gear Drop',
  },
  {
    stage: 3,
    name: 'Wolf Lord',
    title: 'Ashfang Sovereign',
    color: '#ffaa33',
    hp: 7500,
    realmId: getStoryMapForStage(3),
    traits: 'Blistering feral dashes amidst molten lava pits.',
    rewardText: '+50g · +1 SP · Epic Chance Drop',
  },
  {
    stage: 4,
    name: 'Blood Titan',
    title: 'Dread Executioner',
    color: '#ff5555',
    hp: 9000,
    realmId: getStoryMapForStage(4),
    traits: 'Enraged crimson shockwaves & falling boulders.',
    rewardText: '+50g · +1 SP · Epic Gear Drop',
  },
  {
    stage: 5,
    name: 'Shadow King',
    title: 'Lord of Eternal Night',
    color: '#88ffff',
    hp: 10500,
    realmId: getStoryMapForStage(5),
    traits: 'Phase teleports, triple volleys & twin chest drops.',
    rewardText: '+50g · +1 SP · 2x Epic/Legend Drops',
  },
];

interface BossSelectScreenProps {
  selectedHero: HeroDef;
  saveData: SaveData;
  onChallengeBoss: (hero: HeroDef, options: RunStartOptions) => void;
  onBack: () => void;
}

export const BossSelectScreen: React.FC<BossSelectScreenProps> = ({
  selectedHero,
  saveData,
  onChallengeBoss,
  onBack,
}) => {
  const heroUnlocked = saveData.unlockedIds.includes(selectedHero.id);
  const defeated = saveData.defeatedBossStages ?? [];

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
            <h1 className="font-display text-lg sm:text-2xl font-extrabold tracking-wide text-zinc-50 flex items-center gap-2">
              <Skull className="h-5 w-5 text-rose-500" />
              <span>Boss Sanctum · Direct Hunt</span>
            </h1>
            <p className="text-[11px] sm:text-xs text-zinc-400">
              Skip minion waves and duel any Shadow Boss immediately as {selectedHero.name}.
            </p>
          </div>
        </div>

        <div className="font-mono-tabular text-xs sm:text-sm font-bold text-rose-300">
          Bosses Vanquished: {defeated.length}/5
        </div>
      </div>

      {!heroUnlocked && (
        <div className="mx-auto mt-3 w-full max-w-6xl rounded-xl border border-amber-500/40 bg-amber-950/30 px-4 py-2.5 text-xs font-semibold text-amber-200">
          {selectedHero.name} is currently locked. Select or unlock an owned hero to enter boss duels.
        </div>
      )}

      <div className="mx-auto mt-4 grid w-full max-w-6xl grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {BOSS_ROSTER.map((boss) => {
          const mapDef = getBattleMapDef(boss.realmId);
          const isDefeated = defeated.includes(boss.stage) || boss.stage <= saveData.bestStage;

          return (
            <div
              key={boss.stage}
              className="flex flex-col justify-between rounded-xl border bg-[#0d0d16] p-4 transition-all"
              style={{
                borderColor: `${boss.color}66`,
                boxShadow: `0 0 24px ${boss.color}18`,
              }}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className="font-mono-tabular text-[10px] font-bold uppercase tracking-widest"
                      style={{ color: boss.color }}
                    >
                      Stage {boss.stage} Boss · {mapDef.name}
                    </span>
                    <h2
                      className="mt-0.5 font-display text-xl font-extrabold"
                      style={{ color: boss.color }}
                    >
                      {boss.name}
                    </h2>
                    <p className="text-xs text-zinc-400">{boss.title}</p>
                  </div>

                  {isDefeated ? (
                    <span className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-950/40 px-2 py-0.5 text-[10px] font-bold text-emerald-300 whitespace-nowrap">
                      <CheckCircle2 className="h-3 w-3" />
                      <span>Vanquished</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded border border-rose-500/40 bg-rose-950/40 px-2 py-0.5 text-[10px] font-bold text-rose-300 whitespace-nowrap">
                      <ShieldAlert className="h-3 w-3" />
                      <span>Active Threat</span>
                    </span>
                  )}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 font-mono-tabular text-xs">
                  <div className="rounded-lg border border-white/10 bg-black/50 px-2.5 py-1.5">
                    <div className="text-[10px] text-zinc-500">BOSS HP</div>
                    <div className="font-bold text-rose-300">{boss.hp.toLocaleString()}</div>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-black/50 px-2.5 py-1.5">
                    <div className="text-[10px] text-zinc-500">ARENA HAZARD</div>
                    <div className="font-bold text-zinc-200 truncate">{mapDef.hazardLabel}</div>
                  </div>
                </div>

                <p className="mt-3 text-xs text-zinc-300 leading-relaxed flex items-start gap-1.5">
                  <Flame className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: boss.color }} />
                  <span>{boss.traits}</span>
                </p>
              </div>

              <div className="mt-4 border-t border-white/10 pt-3">
                <div className="mb-2.5 text-[11px] font-mono-tabular text-amber-300">
                  Rewards: {boss.rewardText}
                </div>
                <button
                  type="button"
                  disabled={!heroUnlocked}
                  onClick={() =>
                    onChallengeBoss(selectedHero, {
                      startStage: boss.stage,
                      mapId: boss.realmId,
                      bossOnly: true,
                    })
                  }
                  className={`flex h-10 w-full items-center justify-center gap-2 rounded-lg text-xs sm:text-sm font-extrabold transition-opacity whitespace-nowrap ${
                    heroUnlocked
                      ? 'text-zinc-950 hover:opacity-90 cursor-pointer'
                      : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                  }`}
                  style={
                    heroUnlocked
                      ? {
                          backgroundColor: boss.color,
                          boxShadow: `0 0 18px ${boss.color}44`,
                        }
                      : undefined
                  }
                >
                  <Swords className="h-4 w-4" />
                  <span>CHALLENGE {boss.name.toUpperCase()}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
