import React from 'react';
import { Award, Sparkles, Swords, X } from 'lucide-react';
import { ROSTER_HEROES } from '../game/characterRoster';
import { getGearBonus } from '../game/gear';
import { getHeroArtworkPath } from '../game/heroes';
import { getEmptySkillTreeState } from '../game/skillTree';
import { HeroDef, SaveData } from '../game/types';
import { getLegendaryWeapon } from '../game/weapons';

interface PlayerProfileModalProps {
  selectedHero: HeroDef;
  saveData: SaveData;
  bestTimes: Record<string, number | null>;
  onOpenSkillTree: (hero: HeroDef) => void;
  onOpenCustomize: (hero: HeroDef) => void;
  onClose: () => void;
}

function getKnightRank(saveData: SaveData): string {
  const score =
    saveData.bestStage * 2 +
    saveData.bestEndlessStage +
    saveData.unlockedIds.length * 2 +
    saveData.ownedWeapons.length * 3;
  if (score >= 30) return 'Grand Abyssal Sovereign';
  if (score >= 20) return 'Crimson Highlord';
  if (score >= 12) return 'Shadow Templar';
  if (score >= 6) return 'Iron Vanguard';
  return 'Initiate Knight';
}

export const PlayerProfileModal: React.FC<PlayerProfileModalProps> = ({
  selectedHero,
  saveData,
  bestTimes,
  onOpenSkillTree,
  onOpenCustomize,
  onClose,
}) => {
  const gearBonus = getGearBonus(saveData.equipped);
  const weapon = getLegendaryWeapon(saveData.equippedWeapon);
  const tree = saveData.skillTrees[selectedHero.id] ?? getEmptySkillTreeState();
  const rankTitle = getKnightRank(saveData);
  const clearedCount = Object.values(bestTimes).filter((v) => v !== null).length;

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/80 p-3 sm:p-5 overflow-y-auto">
      <div
        className="modal-enter w-full max-w-2xl rounded-xl border bg-[#0c0c14] p-4 sm:p-6 shadow-2xl"
        style={{ borderColor: `${selectedHero.color}66` }}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-3">
            <div
              className="flex h-14 w-12 items-center justify-center overflow-hidden rounded-lg border p-0.5 shrink-0"
              style={{
                borderColor: `${selectedHero.color}88`,
                background: `radial-gradient(circle at 50% 45%, ${selectedHero.color}33 0%, #090910 100%)`,
              }}
            >
              <img
                src={getHeroArtworkPath(selectedHero.id)}
                alt={selectedHero.name}
                referrerPolicy="no-referrer"
                draggable={false}
                className="h-full w-full object-contain object-center select-none"
              />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-2xl font-extrabold text-zinc-100">
                Knight Profile
              </h2>
              <p className="text-xs font-medium text-zinc-300">
                Rank: <span style={{ color: selectedHero.color }}>{rankTitle}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Profile"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-black/50 text-zinc-300 hover:border-white/40 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Summary Stats */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="rounded-lg border border-white/10 bg-[#11121c] p-3">
            <div className="text-[11px] text-zinc-400">Active Knight</div>
            <div
              className="mt-1 font-display text-sm font-bold truncate"
              style={{ color: selectedHero.color }}
            >
              {selectedHero.name}
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-[#11121c] p-3">
            <div className="text-[11px] text-zinc-400">Story Progress</div>
            <div className="mt-1 font-mono-tabular text-sm font-bold text-zinc-100">
              Stage {saveData.bestStage} / 5
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-[#11121c] p-3">
            <div className="text-[11px] text-zinc-400">Endless Best</div>
            <div className="mt-1 font-mono-tabular text-sm font-bold text-zinc-100">
              Stage {saveData.bestEndlessStage}
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-[#11121c] p-3">
            <div className="text-[11px] text-zinc-400">Heroes Unlocked</div>
            <div className="mt-1 font-mono-tabular text-sm font-bold text-zinc-100">
              {ROSTER_HEROES.filter((h) => saveData.unlockedIds.includes(h.id)).length} / {ROSTER_HEROES.length}
            </div>
          </div>
        </div>

        {/* Loadout & Combat Bonuses */}
        <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-lg border border-white/10 bg-[#11121c] p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300">
              <Swords className="h-4 w-4 text-amber-300" />
              <span>Equipped Loadout</span>
            </div>
            <div className="mt-2.5 flex flex-col gap-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Legendary Weapon</span>
                <span
                  className="font-semibold"
                  style={{ color: weapon ? weapon.glowColor : '#a1a1aa' }}
                >
                  {weapon ? weapon.name : 'Standard Issue'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Gear ATK / HP / CRIT</span>
                <span className="font-mono-tabular font-semibold text-emerald-400">
                  +{gearBonus.atkPct}% / +{gearBonus.hpPct}% / {gearBonus.critPct}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Skill Tree Nodes</span>
                <span className="font-mono-tabular font-semibold text-zinc-200">
                  {tree.unlocked.length}/12 ({tree.points} SP avail)
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-[#11121c] p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300">
              <Award className="h-4 w-4 text-cyan-300" />
              <span>Treasury & Honor</span>
            </div>
            <div className="mt-2.5 flex flex-col gap-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Gold Reserve</span>
                <span className="font-mono-tabular font-semibold text-amber-300">
                  {saveData.bank}g
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Gems</span>
                <span className="font-mono-tabular font-semibold text-cyan-300">
                  {saveData.gems} Gems
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Hero Story Clears</span>
                <span className="font-mono-tabular font-semibold text-zinc-200">
                  {clearedCount} / {ROSTER_HEROES.length}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Quick Actions */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenSkillTree(selectedHero)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/50 px-3.5 py-2 text-xs font-semibold text-zinc-100 hover:border-white/45 transition-colors cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" style={{ color: selectedHero.color }} />
              <span>Skill Tree ({tree.points} SP)</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenCustomize(selectedHero)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/50 px-3.5 py-2 text-xs font-semibold text-zinc-100 hover:border-white/45 transition-colors cursor-pointer"
            >
              <span>Customize {selectedHero.name}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/15 bg-black/50 px-4 py-2 text-xs sm:text-sm font-medium text-zinc-300 hover:border-white/40 hover:text-white transition-colors cursor-pointer ml-auto"
          >
            Back to Lobby
          </button>
        </div>
      </div>
    </div>
  );
};
