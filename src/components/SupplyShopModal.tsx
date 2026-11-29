import React from 'react';
import { ArrowLeft, Coins, Gem, Package, ShoppingBag, Sparkles, Sword } from 'lucide-react';
import { BAG_CAPACITY } from '../game/gear';
import { HeroDef, SaveData } from '../game/types';

export type SupplyOfferId = 'war-chest' | 'mythic-chest' | 'skill-tome' | 'gold-pouch';

interface SupplyShopModalProps {
  selectedHero: HeroDef;
  saveData: SaveData;
  feedback: string | null;
  onBuyOffer: (offerId: SupplyOfferId, heroId: string) => void;
  onOpenWeapons: () => void;
  onOpenGear: () => void;
  onClose: () => void;
}

export const SupplyShopModal: React.FC<SupplyShopModalProps> = ({
  selectedHero,
  saveData,
  feedback,
  onBuyOffer,
  onOpenWeapons,
  onOpenGear,
  onClose,
}) => {
  const bagFull = saveData.inventory.length >= BAG_CAPACITY;

  const offers: Array<{
    id: SupplyOfferId;
    title: string;
    subtitle: string;
    currency: 'gold' | 'gems';
    cost: number;
    badge: string;
    accent: string;
    icon: React.ReactNode;
    disabled: boolean;
  }> = [
    {
      id: 'war-chest',
      title: 'Obsidian War Cache',
      subtitle: 'Forge a guaranteed Boss-tier Weapon, Armor, or Ring directly into your Armory bag.',
      currency: 'gold',
      cost: 200,
      badge: `Bag ${saveData.inventory.length}/${BAG_CAPACITY}`,
      accent: '#f59e0b',
      icon: <Package className="h-5 w-5 text-amber-300" />,
      disabled: bagFull || saveData.bank < 200,
    },
    {
      id: 'mythic-chest',
      title: 'Crimson Vault Chest',
      subtitle: 'Unlock a high-tier Endgame Relic drop plus +150 bonus Gold.',
      currency: 'gems',
      cost: 15,
      badge: 'Relic + 150g',
      accent: '#ef4444',
      icon: <ShoppingBag className="h-5 w-5 text-rose-400" />,
      disabled: bagFull || saveData.gems < 15,
    },
    {
      id: 'skill-tome',
      title: 'Ancient Skill Tome',
      subtitle: `Grant +1 Skill Point directly to ${selectedHero.name}'s Mastery Tree.`,
      currency: 'gems',
      cost: 12,
      badge: '+1 Skill Point',
      accent: selectedHero.color,
      icon: <Sparkles className="h-5 w-5" style={{ color: selectedHero.color }} />,
      disabled: saveData.gems < 12,
    },
    {
      id: 'gold-pouch',
      title: 'Royal Gold Coffer',
      subtitle: 'Exchange 10 Shadow Gems for +350 Gold to train attributes or unlock heroes.',
      currency: 'gems',
      cost: 10,
      badge: '+350 Gold',
      accent: '#38bdf8',
      icon: <Coins className="h-5 w-5 text-amber-300" />,
      disabled: saveData.gems < 10,
    },
  ];

  return (
    <div className="screen-enter absolute inset-0 z-30 flex items-center justify-center bg-black/88 p-3 sm:p-5 overflow-y-auto overscroll-contain">
      <div
        className="modal-enter w-full max-w-4xl rounded-xl border bg-[#0c0c14] p-4 sm:p-6 my-auto"
        style={{
          borderColor: `${selectedHero.color}66`,
          boxShadow: `0 0 36px ${selectedHero.color}20`,
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-black/60 px-3 text-xs font-semibold text-zinc-200 hover:border-white/40 transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-zinc-100">
                Crimson Merchant · Shop & Rewards
              </h2>
              <p className="text-xs text-zinc-400">
                Spend Gold & Gems on relic caches, skill tomes, or open the Weapons Vault.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 font-mono-tabular text-xs sm:text-sm font-bold">
            <span className="rounded-lg border border-amber-500/35 bg-amber-950/30 px-2.5 py-1 text-amber-300">
              {saveData.bank.toLocaleString()} Gold
            </span>
            <span className="rounded-lg border border-cyan-500/35 bg-cyan-950/30 px-2.5 py-1 text-cyan-300">
              {saveData.gems.toLocaleString()} Gems
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="flex flex-col justify-between rounded-xl border bg-[#11121c] p-4"
              style={{
                borderColor: `${offer.accent}55`,
                boxShadow: `0 0 18px ${offer.accent}14`,
              }}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-black/60"
                    >
                      {offer.icon}
                    </div>
                    <div>
                      <h3 className="font-display text-base font-extrabold text-zinc-100">
                        {offer.title}
                      </h3>
                      <span
                        className="font-mono-tabular text-[11px] font-bold"
                        style={{ color: offer.accent }}
                      >
                        {offer.badge}
                      </span>
                    </div>
                  </div>
                </div>
                <p className="mt-2.5 text-xs text-zinc-300 leading-relaxed">
                  {offer.subtitle}
                </p>
              </div>

              <button
                type="button"
                disabled={offer.disabled}
                onClick={() => onBuyOffer(offer.id, selectedHero.id)}
                className={`mt-4 flex h-10 w-full items-center justify-between rounded-lg border px-4 text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap ${
                  offer.disabled
                    ? 'border-zinc-800 bg-zinc-950 text-zinc-500 cursor-not-allowed'
                    : 'border-amber-400/60 bg-amber-950/40 text-amber-100 hover:border-amber-300 hover:bg-amber-900/50 cursor-pointer'
                }`}
              >
                <span>
                  {(offer.id === 'war-chest' || offer.id === 'mythic-chest') && bagFull
                    ? 'Bag Full (12/12)'
                    : 'Purchase'}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono-tabular">
                  {offer.currency === 'gems' ? (
                    <Gem className="h-3.5 w-3.5 text-cyan-300" />
                  ) : (
                    <Coins className="h-3.5 w-3.5 text-amber-300" />
                  )}
                  <span>
                    {offer.cost} {offer.currency === 'gems' ? 'Gems' : 'Gold'}
                  </span>
                </span>
              </button>
            </div>
          ))}
        </div>

        {/* Footer Shortcuts & Feedback */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5">
          <span className="text-xs font-semibold text-amber-300 min-h-[1rem]">
            {feedback ?? ''}
          </span>

          <div className="flex flex-wrap items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onOpenGear}
              className="rounded-lg border border-indigo-400/50 bg-[#1c1d3c] px-3.5 py-2 text-xs font-bold text-indigo-100 hover:border-indigo-300 transition-colors cursor-pointer"
            >
              Open Armory Bag
            </button>
            <button
              type="button"
              onClick={onOpenWeapons}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/50 bg-[#241b12] px-3.5 py-2 text-xs font-bold text-amber-200 hover:border-amber-300 transition-colors cursor-pointer"
            >
              <Sword className="h-3.5 w-3.5" />
              <span>Legendary Weapons</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
