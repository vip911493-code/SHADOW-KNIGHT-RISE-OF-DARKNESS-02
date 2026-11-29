import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpCircle,
  Check,
  Crown,
  Package,
  Shield,
  Sparkles,
  Sword,
} from 'lucide-react';
import {
  EQUIPMENT_CATALOG,
  EQUIPMENT_CATEGORY_LABELS,
  EQUIPMENT_RARITY_COLORS,
  EquipmentCategory,
  EquipmentItemDef,
  MAX_EQUIPMENT_LEVEL,
  findEquipmentById,
  getEquipmentStats,
  getEquipmentUpgradeCost,
  getEquippedCatalogBonus,
} from '../game/equipmentCatalog';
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
import { EquipmentArtwork2D } from './EquipmentArtwork2D';
import { PurchaseConfirmModal, PurchaseConfirmPayload } from './PurchaseConfirmModal';

type ArmoryTab =
  | 'all'
  | EquipmentCategory
  | 'legendary'
  | 'relics';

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
  onPurchaseEquipment: (itemId: string) => void;
  onEquipEquipment: (itemId: string) => void;
  onUpgradeEquipment: (itemId: string) => void;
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
  onPurchaseEquipment,
  onEquipEquipment,
  onUpgradeEquipment,
  onClose,
}) => {
  const [tab, setTab] = useState<ArmoryTab>(
    initialTab === 'weapons' ? 'all' : 'armor'
  );
  const [sellMode, setSellMode] = useState(false);
  const [confirmPayload, setConfirmPayload] =
    useState<PurchaseConfirmPayload | null>(null);

  const bonus = getGearBonus(saveData.equipped);
  const catalogBonus = getEquippedCatalogBonus(saveData);
  const equippedWeapon = getLegendaryWeapon(saveData.equippedWeapon);
  const equippedCatalogWeapon = saveData.equippedWeaponId
    ? findEquipmentById(saveData.equippedWeaponId)
    : null;
  const equippedCatalogArmor = saveData.equippedArmorId
    ? findEquipmentById(saveData.equippedArmorId)
    : null;
  const ownedEquipment = saveData.ownedEquipment ?? {};
  const ownedCount = Object.keys(ownedEquipment).length;
  const slots: GearSlot[] = ['w', 'a', 'r'];

  const filteredCatalog = useMemo<EquipmentItemDef[]>(() => {
    if (tab === 'all') return EQUIPMENT_CATALOG;
    if (tab === 'legendary') return EQUIPMENT_CATALOG.filter((i) => i.isLegendary);
    if (tab === 'relics') return [];
    return EQUIPMENT_CATALOG.filter((i) => i.category === tab);
  }, [tab]);

  const tabOptions: Array<{ key: ArmoryTab; label: string }> = [
    { key: 'all', label: `All (${EQUIPMENT_CATALOG.length})` },
    { key: 'sword', label: 'Swords (15)' },
    { key: 'dual-blades', label: 'Dual Blades (8)' },
    { key: 'axe-hammer', label: 'Axes & Hammers (7)' },
    { key: 'spear', label: 'Spears (5)' },
    { key: 'dagger', label: 'Daggers (5)' },
    { key: 'armor', label: 'Armor (10)' },
    { key: 'legendary', label: 'Legendary (10)' },
    { key: 'relics', label: `Relic Bag (${saveData.inventory.length}/${BAG_CAPACITY})` },
  ];

  const openConfirmPurchase = (item: EquipmentItemDef) => {
    const lv1 = getEquipmentStats(item, 1);
    const rarityColor = EQUIPMENT_RARITY_COLORS[item.rarity];
    const statsSummary: string[] = [];
    if (lv1.damage > 0) statsSummary.push(`+${lv1.damage} DMG`);
    if (lv1.defense > 0) statsSummary.push(`+${lv1.defense}% DEF`);
    if (lv1.bonusHp > 0) statsSummary.push(`+${lv1.bonusHp} HP`);
    if (lv1.critChancePct > 0) statsSummary.push(`+${lv1.critChancePct}% CRIT`);
    if (lv1.critDamagePct > 0) statsSummary.push(`+${lv1.critDamagePct}% CRIT DMG`);
    if (lv1.attackSpeedPct > 0) statsSummary.push(`+${lv1.attackSpeedPct}% ASPD`);
    if (lv1.moveSpeedPct > 0) statsSummary.push(`+${lv1.moveSpeedPct}% SPD`);
    if (item.abilityKey !== 'none') statsSummary.push(item.abilityLabel);

    setConfirmPayload({
      title: item.name,
      subtitle: EQUIPMENT_CATEGORY_LABELS[item.category],
      rarityLabel: item.isLegendary ? 'LEGENDARY ARTIFACT' : item.rarity.toUpperCase(),
      rarityColor,
      price: item.price,
      statsSummary,
      description: item.description,
      icon: <EquipmentArtwork2D item={item} size={56} />,
      onConfirm: () => onPurchaseEquipment(item.id),
    });
  };

  const activeFeedback = weaponFeedback ?? gearFeedback;

  return (
    <div className="screen-enter absolute inset-0 z-30 flex items-center justify-center bg-black/90 p-2 sm:p-4 overflow-hidden">
      <div
        className="modal-enter flex max-h-[94vh] w-full max-w-6xl flex-col rounded-xl border bg-[#0c0c14] p-3.5 sm:p-5 overflow-hidden"
        style={{
          borderColor: `${heroColor}66`,
          boxShadow: `0 0 36px ${heroColor}22`,
        }}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-zinc-800/80 pb-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-black/60 px-3 text-xs font-semibold text-zinc-200 hover:border-white/40 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-2xl font-extrabold text-zinc-100 truncate">
                Armory & Fighting Gear ({ownedCount}/{EQUIPMENT_CATALOG.length})
              </h2>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono-tabular text-[11px] font-semibold text-emerald-400">
                <span>
                  DMG +{catalogBonus.totalFlatDamage} · DEF +{catalogBonus.totalDefensePct}% · HP +
                  {catalogBonus.totalBonusHp}
                </span>
                {catalogBonus.critChancePct > 0 && (
                  <span className="text-amber-300">· CRIT +{catalogBonus.critChancePct}%</span>
                )}
                {equippedCatalogWeapon && (
                  <span className="text-amber-200">· {equippedCatalogWeapon.name}</span>
                )}
                {equippedCatalogArmor && (
                  <span className="text-sky-300">· {equippedCatalogArmor.name}</span>
                )}
                {!equippedCatalogWeapon && equippedWeapon && (
                  <span className="text-amber-200">· {equippedWeapon.name}</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 font-mono-tabular text-xs sm:text-sm font-bold shrink-0">
            <span className="text-amber-300">{saveData.bank.toLocaleString('en-US')} Gold</span>
            <span className="text-zinc-600" aria-hidden="true">·</span>
            <span className="text-cyan-300">{saveData.gems.toLocaleString('en-US')} Gems</span>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-1 shrink-0">
          {tabOptions.map((opt) => {
            const active = tab === opt.key;
            const isLeg = opt.key === 'legendary';
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setTab(opt.key)}
                className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? isLeg
                      ? 'border-amber-300 bg-amber-400 text-zinc-950'
                      : 'text-zinc-950 border-transparent'
                    : isLeg
                    ? 'border-amber-400/40 bg-amber-950/35 text-amber-200 hover:border-amber-300'
                    : 'border-white/15 bg-black/55 text-zinc-300 hover:text-white'
                }`}
                style={active && !isLeg ? { backgroundColor: heroColor } : undefined}
              >
                {isLeg && <Crown className="h-3.5 w-3.5" />}
                {opt.key === 'relics' && <Package className="h-3.5 w-3.5" />}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Feedback Banner */}
        {activeFeedback && (
          <div className="mt-2 rounded-lg border border-amber-400/40 bg-amber-950/35 px-3 py-1.5 text-xs font-semibold text-amber-200 shrink-0">
            {activeFeedback}
          </div>
        )}

        {/* Main Scrollable Content */}
        <div className="mt-2.5 flex-1 overflow-y-auto pr-1">
          {tab !== 'relics' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 pb-2">
              {filteredCatalog.map((item) => {
                const ownedLv = ownedEquipment[item.id] ?? 0;
                const isOwned = ownedLv >= 1;
                const isEquipped =
                  item.slot === 'weapon'
                    ? saveData.equippedWeaponId === item.id
                    : saveData.equippedArmorId === item.id;
                const displayLv = isOwned ? ownedLv : 1;
                const stats = getEquipmentStats(item, displayLv);
                const rarityColor = EQUIPMENT_RARITY_COLORS[item.rarity];
                const canAffordBuy = saveData.bank >= item.price;
                const isMaxLv = ownedLv >= MAX_EQUIPMENT_LEVEL;
                const upgCost = isOwned ? getEquipmentUpgradeCost(item, ownedLv) : 0;
                const canAffordUpg = saveData.bank >= upgCost;

                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-xl border bg-[#11111b] p-3 transition-colors"
                    style={{
                      borderColor: isEquipped
                        ? rarityColor
                        : item.isLegendary
                        ? `${rarityColor}88`
                        : isOwned
                        ? `${rarityColor}55`
                        : 'rgba(255,255,255,0.14)',
                      boxShadow: isEquipped
                        ? `0 0 20px ${rarityColor}33`
                        : item.isLegendary
                        ? `0 0 14px ${rarityColor}1a`
                        : 'none',
                    }}
                  >
                    <div className="flex items-start gap-3">
                      {/* Artwork Frame */}
                      <div
                        className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border bg-black/65"
                        style={{
                          borderColor: `${rarityColor}66`,
                          background: `radial-gradient(circle at 50% 45%, ${item.primaryColor}45 0%, #090910 85%)`,
                        }}
                      >
                        <EquipmentArtwork2D item={item} size={54} />
                        {isOwned && (
                          <span className="absolute -bottom-1.5 rounded border border-amber-300/60 bg-black px-1.5 py-0.2 font-mono-tabular text-[10px] font-extrabold text-amber-200">
                            Lv.{ownedLv}
                          </span>
                        )}
                      </div>

                      {/* Name & Stats */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className="rounded px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider"
                            style={{
                              backgroundColor: `${rarityColor}22`,
                              color: rarityColor,
                            }}
                          >
                            {item.isLegendary ? '★ LEGENDARY' : item.rarity}
                          </span>
                          <span className="text-[10px] font-semibold text-zinc-400">
                            {item.slot === 'weapon' ? 'Weapon' : 'Armor'}
                          </span>
                        </div>

                        <h3
                          className="mt-1 font-display text-sm font-extrabold truncate"
                          style={{ color: item.isLegendary ? '#fef08a' : '#f4f4f5' }}
                        >
                          {item.name}
                        </h3>

                        <div className="mt-1 flex flex-wrap gap-1 font-mono-tabular text-[11px] font-bold">
                          {stats.damage > 0 && (
                            <span className="rounded bg-rose-950/60 px-1.5 py-0.5 text-rose-200">
                              +{stats.damage} DMG
                            </span>
                          )}
                          {stats.defense > 0 && (
                            <span className="rounded bg-sky-950/60 px-1.5 py-0.5 text-sky-200">
                              +{stats.defense}% DEF
                            </span>
                          )}
                          {stats.bonusHp > 0 && (
                            <span className="rounded bg-emerald-950/60 px-1.5 py-0.5 text-emerald-200">
                              +{stats.bonusHp} HP
                            </span>
                          )}
                          {stats.critChancePct > 0 && (
                            <span className="rounded bg-amber-950/60 px-1.5 py-0.5 text-amber-200">
                              +{stats.critChancePct}% CRIT
                            </span>
                          )}
                          {stats.attackSpeedPct > 0 && (
                            <span className="rounded bg-cyan-950/60 px-1.5 py-0.5 text-cyan-200">
                              +{stats.attackSpeedPct}% ASPD
                            </span>
                          )}
                        </div>

                        {item.abilityKey !== 'none' && (
                          <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300">
                            <Sparkles className="h-3 w-3 shrink-0" />
                            <span>{item.abilityLabel}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <p className="mt-2 text-[11px] text-zinc-400 leading-snug line-clamp-2">
                      {item.description}
                    </p>

                    {/* Action Footer */}
                    <div className="mt-2.5 flex items-center gap-2 border-t border-white/10 pt-2">
                      {!isOwned ? (
                        <button
                          type="button"
                          onClick={() => openConfirmPurchase(item)}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-extrabold transition-all cursor-pointer"
                          style={{
                            borderColor: canAffordBuy ? rarityColor : 'rgba(255,255,255,0.18)',
                            background: canAffordBuy
                              ? `linear-gradient(135deg, ${rarityColor}, #92400e)`
                              : '#18181b',
                            color: canAffordBuy ? '#09090b' : '#a1a1aa',
                          }}
                        >
                          {item.slot === 'weapon' ? (
                            <Sword className="h-3.5 w-3.5" />
                          ) : (
                            <Shield className="h-3.5 w-3.5" />
                          )}
                          <span>PURCHASE · {item.price.toLocaleString('en-US')}g</span>
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => onEquipEquipment(item.id)}
                            className={`flex flex-1 items-center justify-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                              isEquipped
                                ? 'border-emerald-400/70 bg-emerald-950/60 text-emerald-200 hover:bg-emerald-900/60'
                                : 'border-sky-400/60 bg-sky-950/50 text-sky-100 hover:bg-sky-900/60'
                            }`}
                          >
                            {isEquipped && <Check className="h-3.5 w-3.5" />}
                            <span>{isEquipped ? 'EQUIPPED' : 'EQUIP'}</span>
                          </button>

                          <button
                            type="button"
                            disabled={isMaxLv || !canAffordUpg}
                            onClick={() => onUpgradeEquipment(item.id)}
                            className="flex items-center justify-center gap-1 rounded-lg border border-amber-400/50 bg-amber-950/45 px-2.5 py-1.5 text-[11px] font-bold text-amber-200 hover:border-amber-300 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer whitespace-nowrap"
                          >
                            <ArrowUpCircle className="h-3.5 w-3.5" />
                            <span>
                              {isMaxLv
                                ? 'MAX Lv.10'
                                : `UPG ${upgCost.toLocaleString('en-US')}g`}
                            </span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4 pb-2">
              {/* Legacy Equipped Relic Slots */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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

              {/* Dropped Relic Bag */}
              <div>
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-semibold tracking-wider text-zinc-400 font-mono-tabular">
                    RELIC BAG {saveData.inventory.length}/{BAG_CAPACITY} · +{bonus.atkPct}% ATK · +
                    {bonus.hpPct}% HP
                  </span>
                  <button
                    type="button"
                    onClick={() => setSellMode((prev) => !prev)}
                    className={`rounded-md border px-3 py-1 text-xs font-bold text-white transition-colors cursor-pointer ${
                      sellMode
                        ? 'border-red-400 bg-red-900/80 hover:bg-red-800'
                        : 'border-indigo-400/50 bg-[#202248] hover:border-indigo-300'
                    }`}
                  >
                    {sellMode ? 'Sell Mode: ON' : 'Sell Mode: OFF'}
                  </button>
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

              {/* Legacy 6 Forge Relics */}
              <div className="border-t border-white/10 pt-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-2">
                  Runic Forge Weapons ({saveData.ownedWeapons.length}/{LEGENDARY_WEAPONS.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {LEGENDARY_WEAPONS.map((weapon) => {
                    const owned = saveData.ownedWeapons.includes(weapon.id);
                    const equipped = saveData.equippedWeapon === weapon.id;
                    const affordable = saveData.bank >= weapon.cost;

                    return (
                      <button
                        key={weapon.id}
                        type="button"
                        onClick={() => onBuyOrEquipWeapon(weapon.id)}
                        className="flex flex-col justify-between rounded-xl border bg-[#12121c] p-3 text-left transition-colors hover:bg-[#181826] cursor-pointer"
                        style={{
                          borderColor: equipped
                            ? weapon.glowColor
                            : owned
                            ? `${weapon.glowColor}66`
                            : 'rgba(255,255,255,0.14)',
                        }}
                      >
                        <div>
                          <div className="flex items-baseline justify-between gap-2">
                            <span
                              className="font-display text-sm font-extrabold"
                              style={{ color: weapon.glowColor }}
                            >
                              {weapon.icon} {weapon.name}
                            </span>
                            <span className="font-mono-tabular text-[11px] font-semibold text-zinc-200">
                              {weapon.effectLabel}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] text-zinc-400 leading-snug">
                            {weapon.description}
                          </p>
                        </div>

                        <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2 text-xs font-semibold">
                          <span className="text-zinc-400">
                            {equipped ? 'Active' : owned ? 'Owned' : `${weapon.cost}g`}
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
                            {equipped ? 'Unequip' : owned ? 'Equip' : `Forge ${weapon.cost}g`}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-zinc-800/80 pt-2.5 shrink-0">
          <span className="text-xs text-zinc-400">
            50 Weapons & Gear · 10 Legendary Artifacts · Levels 1–10
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-6 py-1.5 text-xs sm:text-sm font-bold text-zinc-950 transition-opacity hover:opacity-90 cursor-pointer"
            style={{ backgroundColor: heroColor }}
          >
            Done
          </button>
        </div>
      </div>

      <PurchaseConfirmModal
        payload={confirmPayload}
        currentGold={saveData.bank}
        onClose={() => setConfirmPayload(null)}
      />
    </div>
  );
};
