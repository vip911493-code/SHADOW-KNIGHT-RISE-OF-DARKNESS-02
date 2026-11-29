import React from 'react';
import { HudSnapshot, ShopUpgradeKey } from '../game/types';

interface BattleShopModalProps {
  heroColor: string;
  hud: HudSnapshot;
  onBuyUpgrade: (key: ShopUpgradeKey) => void;
  onNextStage: () => void;
}

export const BattleShopModal: React.FC<BattleShopModalProps> = ({
  heroColor,
  hud,
  onBuyUpgrade,
  onNextStage,
}) => {
  const shopItems: Array<{
    key: ShopUpgradeKey;
    label: string;
    detail: string;
    cost: number;
    rankText: string;
    disabled: boolean;
    maxed: boolean;
  }> = [
    {
      key: 'damage',
      label: 'Attack +20%',
      detail: 'Boosts melee, skill, and ultimate damage',
      cost: 40 + hud.upgrades.damage * 30,
      rankText: `Lv ${hud.upgrades.damage}/5`,
      maxed: hud.upgrades.damage >= 5,
      disabled:
        hud.upgrades.damage >= 5 || hud.gold < 40 + hud.upgrades.damage * 30,
    },
    {
      key: 'health',
      label: 'Max HP +400',
      detail: 'Increases max health and heals +400 HP',
      cost: 40 + hud.upgrades.health * 30,
      rankText: `Lv ${hud.upgrades.health}/5`,
      maxed: hud.upgrades.health >= 5,
      disabled:
        hud.upgrades.health >= 5 || hud.gold < 40 + hud.upgrades.health * 30,
    },
    {
      key: 'cooldown',
      label: 'Cooldown -10%',
      detail: 'Reduces all active skill cooldowns',
      cost: 50 + hud.upgrades.cooldown * 40,
      rankText: `Lv ${hud.upgrades.cooldown}/5`,
      maxed: hud.upgrades.cooldown >= 5,
      disabled:
        hud.upgrades.cooldown >= 5 || hud.gold < 50 + hud.upgrades.cooldown * 40,
    },
    {
      key: 'heal',
      label: 'Full Heal',
      detail: 'Restores health completely before next stage',
      cost: 40,
      rankText: hud.hp >= hud.maxHp ? 'Full' : `${hud.hp}/${hud.maxHp}`,
      maxed: hud.hp >= hud.maxHp,
      disabled: hud.hp >= hud.maxHp || hud.gold < 40,
    },
  ];

  return (
    <div className="screen-enter absolute inset-0 z-30 flex items-center justify-center bg-black/75 p-4 overflow-y-auto">
      <div
        className="modal-enter w-full max-w-2xl rounded-xl border bg-[#0c0c14] p-5 sm:p-7"
        style={{ borderColor: `${heroColor}66` }}
      >
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 border-b border-zinc-800/80 pb-4">
          <div>
            <div className="text-xs font-medium tracking-widest text-zinc-400">
              {hud.heroName} · Preparing for Stage {hud.stage + 1}
              {hud.mode === 'story' ? `/${hud.maxStage}` : ' · Endless ∞'}
            </div>
            <h2
              className="mt-1 font-display text-2xl sm:text-3xl font-extrabold"
              style={{ color: heroColor }}
            >
              Stage {hud.stage} Clear!
            </h2>
          </div>

          <div className="flex items-center gap-4 text-sm">
            <div className="font-mono-tabular text-zinc-300">
              HP <span className="font-semibold text-zinc-100">{hud.hp}/{hud.maxHp}</span>
            </div>
            <div className="font-mono-tabular text-zinc-300">
              Gold <span className="font-bold text-amber-300">{hud.gold}g</span>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {shopItems.map((item) => {
            const affordable = hud.gold >= item.cost;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onBuyUpgrade(item.key)}
                disabled={item.disabled}
                className={`flex flex-col justify-between rounded-lg border p-3.5 text-left transition-colors ${
                  item.disabled
                    ? 'border-zinc-800 bg-zinc-950/60 opacity-60 cursor-not-allowed'
                    : 'border-zinc-700 bg-zinc-900/80 hover:border-amber-300/70 cursor-pointer'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-base font-bold text-zinc-100">
                    {item.label}
                  </span>
                  <span className="font-mono-tabular text-xs font-medium text-zinc-400">
                    {item.rankText}
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-400">{item.detail}</p>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-zinc-500">
                    {item.maxed
                      ? item.key === 'heal'
                        ? 'Health full'
                        : 'Max rank'
                      : 'Click to purchase'}
                  </span>
                  <span
                    className={`font-mono-tabular font-bold ${
                      item.maxed
                        ? 'text-zinc-500'
                        : affordable
                        ? 'text-amber-300'
                        : 'text-red-400'
                    }`}
                  >
                    {item.maxed && item.key !== 'heal' ? 'MAX' : `${item.cost}g`}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <span className="text-xs text-zinc-400">Advancing restores +500 HP.</span>
          <button
            type="button"
            onClick={onNextStage}
            className="rounded-lg px-6 py-2.5 text-sm font-bold text-zinc-950 transition-opacity hover:opacity-90 whitespace-nowrap cursor-pointer"
            style={{ backgroundColor: heroColor }}
          >
            Next Stage ▶
          </button>
        </div>
      </div>
    </div>
  );
};
