import React, { useState } from 'react';
import { ArrowLeft, Shield, Sword } from 'lucide-react';
import {
  BAG_CAPACITY,
  GEAR_SELL_PRICES,
  GearSlot,
  RARITY_COLORS,
  RARITY_NAMES,
  SLOT_ICONS,
  SLOT_LABELS,
  formatGearStat,
  getGearBonus,
} from '../game/gear';
import { SaveData } from '../game/types';
import {
  LEGENDARY_WEAPONS,
  LegendaryWeaponId,
  getLegendaryWeapon,
} from '../game/weapons';

interface InventoryScreenProps {
  initialTab?: 'gear' | 'weapons';
  heroColor: string;
  saveData: SaveData;
  gearFeedback: string | null;
  weaponFeedback: string | null;
  onEquipItem: (index: number) => void;
  onUnequipSlot: (slot: GearSlot) => void;
  onSellItem: (index: number) => void;
  onBuyOrEquipWeapon: (id: LegendaryWeaponId) => void;
  onClose: () => void;
}

export const InventoryScreen: React.FC<InventoryScreenProps> = ({
  initialTab = 'gear',
  heroColor,
  saveData,
  gearFeedback,
  weaponFeedback,
  onEquipItem,
  onUnequipSlot,
  onSellItem,
  onBuyOrEquipWeapon,
  onClose,
}) => {
  const [tab, setTab] = useState<'gear' | 'weapons'>(initialTab);
  const [sellMode, setSellMode] = useState(false);

  const bonus = getGearBonus(saveData.equipped);
  const equippedWeapon = getLegendaryWeapon(saveData.equippedWeapon);
  const slots: GearSlot[] = ['w', 'a', 'r'];

  return (
    <div className="screen-enter absolute inset-0 z-30 flex items-center justify-center bg-black/88 p-3 sm:p-5 overflow-y-auto overscroll-contain">
      <div
        className="modal-enter w-full max-w-4xl rounded-xl border bg-[#0c0c14] p-4 sm:p-6 my-auto"
        style={{
          borderColor: `${heroColor}66`,
          boxShadow: `0 0 36px ${heroColor}20`,
        }}
      >
        {/* Header & Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 pb-3.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-black/60 px-3 text-xs font-semibold text-zinc-200 hover:border-white/40 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-zinc-100">
                Armory & Weapons Vault
              </h2>
              <div className="mt-0.5 font-mono-tabular text-xs font-semibold text-emerald-400">
                ATK +{bonus.atkPct}% · HP +{bonus.hpPct}% · CRIT {bonus.critPct}%
                {equippedWeapon ? ` · ${equippedWeapon.name}` : ''}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 font-mono-tabular text-xs sm:text-sm font-bold">
            <span className="text-amber-300">{saveData.bank.toLocaleString()} Gold</span>
            <span className="text-zinc-600" aria-hidden="true">·</span>
            <span className="text-cyan-300">{saveData.gems.toLocaleString()} Gems</span>
          </div>
        </div>

        {/* Category Switcher */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-lg border border-white/15 bg-black/65 p-1 gap-1">
            <button
              type="button"
              onClick={() => setTab('gear')}
              className={`inline-flex items-center gap-1.5 rounded-md px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'gear'
                  ? 'text-zinc-950'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
              style={tab === 'gear' ? { backgroundColor: heroColor } : undefined}
            >
              <Shield className="h-3.5 w-3.5" />
              <span>Armor & Gear ({saveData.inventory.length}/{BAG_CAPACITY})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('weapons')}
              className={`inline-flex items-center gap-1.5 rounded-md px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'weapons'
                  ? 'text-zinc-950'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
              style={tab === 'weapons' ? { backgroundColor: heroColor } : undefined}
            >
              <Sword className="h-3.5 w-3.5" />
              <span>Legendary Weapons ({saveData.ownedWeapons.length}/6)</span>
            </button>
          </div>

          <span className="text-xs text-zinc-400">
            {tab === 'gear'
              ? 'Equip relics across Weapon, Armor & Ring slots'
              : 'Legendary blades glow on every hero in combat'}
          </span>
        </div>

        {tab === 'gear' ? (
          <>
            {/* Equipped Slots */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {slots.map((slot) => {
                const item = saveData.equipped[slot];
                const color = item ? RARITY_COLORS[item.rarity] : '#52525b';
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => {
                      if (item) onUnequipSlot(slot);
                    }}
                    disabled={!item}
                    className={`rounded-lg border bg-[#12121c] p-3 text-left transition-colors ${
                      item ? 'hover:bg-[#191928] cursor-pointer' : 'cursor-default opacity-70'
                    }`}
                    style={{ borderColor: color }}
                  >
                    <div className="text-[10px] font-semibold tracking-wider text-zinc-400">
                      {SLOT_LABELS[slot]}
                    </div>
                    {item ? (
                      <>
                        <div className="mt-1 text-sm font-bold truncate" style={{ color }}>
                          {SLOT_ICONS[slot]} {item.name}
                        </div>
                        <div className="mt-0.5 text-xs text-zinc-300 font-mono-tabular">
                          {formatGearStat(item)} · {RARITY_NAMES[item.rarity]}
                        </div>
                      </>
                    ) : (
                      <div className="mt-2 text-xs text-zinc-500 text-center py-1">— empty —</div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Bag Grid */}
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold tracking-wider text-zinc-400 font-mono-tabular">
                  BAG {saveData.inventory.length}/{BAG_CAPACITY}
                </span>
                <span className="text-amber-300 font-medium">
                  {gearFeedback ??
                    (sellMode
                      ? 'Sell Mode ON: tap a bag item to sell for gold'
                      : 'Tap bag item to equip · Tap equipped slot to remove')}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
                {Array.from({ length: BAG_CAPACITY }).map((_, idx) => {
                  const item = saveData.inventory[idx];
                  if (!item) {
                    return (
                      <div
                        key={`empty-${idx}`}
                        className="h-20 rounded-lg border border-dashed border-zinc-800 bg-black/20"
                      />
                    );
                  }
                  const color = RARITY_COLORS[item.rarity];
                  const price = GEAR_SELL_PRICES[item.rarity] ?? 10;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => (sellMode ? onSellItem(idx) : onEquipItem(idx))}
                      className="flex h-20 flex-col justify-between rounded-lg border bg-[#12121c] p-2.5 text-left hover:bg-[#1a1a28] transition-colors cursor-pointer"
                      style={{ borderColor: color }}
                    >
                      <div className="flex items-start gap-1.5 min-w-0">
                        <span className="text-base leading-none shrink-0" style={{ color }}>
                          {SLOT_ICONS[item.slot]}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate" style={{ color }}>
                            {item.name}
                          </div>
                          <div className="text-[10px] text-zinc-400">
                            {RARITY_NAMES[item.rarity]}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between font-mono-tabular text-[11px] font-semibold">
                        <span className="text-zinc-100">{formatGearStat(item)}</span>
                        {sellMode && <span className="text-amber-300">+{price}g</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800/80 pt-3">
              <button
                type="button"
                onClick={() => setSellMode((prev) => !prev)}
                className={`rounded-lg border px-4 py-2 text-xs sm:text-sm font-bold text-white transition-colors cursor-pointer ${
                  sellMode
                    ? 'border-red-400 bg-red-900/80 hover:bg-red-800'
                    : 'border-indigo-400/50 bg-[#202248] hover:border-indigo-300'
                }`}
              >
                {sellMode ? 'Sell Mode: ON' : 'Sell Mode: OFF'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-6 py-2 text-xs sm:text-sm font-bold text-zinc-950 transition-opacity hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: heroColor }}
              >
                Done
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {LEGENDARY_WEAPONS.map((weapon) => {
                const owned = saveData.ownedWeapons.includes(weapon.id);
                const equipped = saveData.equippedWeapon === weapon.id;
                const affordable = saveData.bank >= weapon.cost;

                return (
                  <button
                    key={weapon.id}
                    type="button"
                    onClick={() => onBuyOrEquipWeapon(weapon.id)}
                    className="flex flex-col justify-between rounded-xl border bg-[#12121c] p-4 text-left transition-colors hover:bg-[#181826] cursor-pointer"
                    style={{
                      borderColor: equipped
                        ? weapon.glowColor
                        : owned
                        ? `${weapon.glowColor}66`
                        : 'rgba(255,255,255,0.14)',
                      boxShadow: equipped ? `0 0 22px ${weapon.glowColor}33` : 'none',
                    }}
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span
                          className="font-display text-lg font-extrabold"
                          style={{ color: weapon.glowColor }}
                        >
                          {weapon.icon} {weapon.name}
                        </span>
                        <span className="font-mono-tabular text-xs font-semibold text-zinc-200">
                          {weapon.effectLabel}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
                        {weapon.description}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-2.5 text-xs font-semibold">
                      <span className="text-zinc-400">
                        {equipped ? 'Active on all heroes' : owned ? 'Owned' : `${weapon.cost}g`}
                      </span>
                      <span
                        className="font-mono-tabular"
                        style={{
                          color: equipped
                            ? weapon.glowColor
                            : owned
                            ? '#a7f3d0'
                            : affordable
                            ? '#fcd34d'
                            : '#71717a',
                        }}
                      >
                        {equipped
                          ? 'Equipped (Unequip)'
                          : owned
                          ? 'Equip'
                          : `Forge ${weapon.cost}g`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800/80 pt-3">
              <span className="text-xs font-medium text-amber-300">
                {weaponFeedback ?? ''}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-6 py-2 text-xs sm:text-sm font-bold text-zinc-950 transition-opacity hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: heroColor }}
              >
                Done
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
