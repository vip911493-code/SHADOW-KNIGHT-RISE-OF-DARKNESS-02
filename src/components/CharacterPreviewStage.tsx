import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Crown,
  Flame,
  Heart,
  Lock,
  Plus,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import {
  RosterEffectiveStats,
  RosterHeroDef,
  getRosterHeroRarity,
  toPlayableHeroDef,
} from '../game/characterRoster';
import { getCustomOptionDef } from '../game/customization';
import { findEquipmentById } from '../game/equipmentCatalog';
import { getHeroLevel } from '../game/heroes';
import { getLegendaryHeroKit } from '../game/legendaryKits';
import { getRosterImageAsset, hasRasterPortrait } from '../game/rosterAssets';
import { getEmptySkillTreeState } from '../game/skillTree';
import { HeroDef, SaveData } from '../game/types';
import {
  RARITY_META,
  SKILL_SYSTEM_UNLOCK_LEVEL,
  findSignatureSkillForHero,
  getEffectiveSkillSystemLevel,
  getEquippedUniqueSkillForHero,
  getUniqueSkillStats,
} from '../game/uniqueSkills';
import { getLegendaryWeapon } from '../game/weapons';
import { HeroArtwork2D } from './HeroArtwork2D';

interface ParticleSpec {
  left: string;
  bottom: string;
  size: number;
  dur: string;
  delay: string;
  drift: string;
  altColor: boolean;
}

const PREVIEW_PARTICLES: ParticleSpec[] = [
  { left: '14%', bottom: '8%', size: 5, dur: '3.1s', delay: '0s', drift: '-12px', altColor: false },
  { left: '24%', bottom: '15%', size: 7, dur: '3.8s', delay: '0.5s', drift: '14px', altColor: true },
  { left: '34%', bottom: '6%', size: 4, dur: '2.7s', delay: '1.1s', drift: '-8px', altColor: false },
  { left: '44%', bottom: '18%', size: 6, dur: '3.5s', delay: '0.3s', drift: '10px', altColor: true },
  { left: '54%', bottom: '10%', size: 5, dur: '2.9s', delay: '1.6s', drift: '-14px', altColor: false },
  { left: '66%', bottom: '16%', size: 7, dur: '3.9s', delay: '0.8s', drift: '16px', altColor: true },
  { left: '76%', bottom: '7%', size: 5, dur: '3.2s', delay: '1.4s', drift: '-10px', altColor: false },
];

function formatStyleLabel(slug: string): string {
  return slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

interface CharacterPreviewStageProps {
  hero: RosterHeroDef;
  stats: RosterEffectiveStats;
  totalCount: number;
  unlocked: boolean;
  isSelected: boolean;
  saveData: SaveData;
  unlockFeedback: string | null;
  onPrevHero: () => void;
  onNextHero: () => void;
  onSelectHero: (hero: RosterHeroDef) => void;
  onUnlockHero: (hero: RosterHeroDef) => void;
  onBattleHero: (hero: RosterHeroDef) => void;
  onOpenEquip: () => void;
  onOpenHeroUpgrade: (archetypeHero: HeroDef) => void;
  onOpenSkillTree: (archetypeHero: HeroDef) => void;
  onOpenUniqueSkills: (archetypeHero: HeroDef) => void;
}

export const CharacterPreviewStage: React.FC<CharacterPreviewStageProps> = ({
  hero,
  stats,
  totalCount,
  unlocked,
  isSelected,
  saveData,
  unlockFeedback,
  onPrevHero,
  onNextHero,
  onSelectHero,
  onUnlockHero,
  onBattleHero,
  onOpenEquip,
  onOpenHeroUpgrade,
  onOpenSkillTree,
  onOpenUniqueSkills,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [hero.id]);

  const orderCode = String(hero.order).padStart(2, '0');
  const canAfford = saveData.bank >= hero.unlockCost;
  const playableHero = toPlayableHeroDef(hero);
  const treeState = saveData.skillTrees[hero.id] ?? getEmptySkillTreeState();
  const level = getHeroLevel(hero.id, saveData);
  const effectiveLv = getEffectiveSkillSystemLevel(hero.id, saveData);
  const rarity = getRosterHeroRarity(hero);
  const primarySkill = hero.skills[0];
  const legKit = getLegendaryHeroKit(hero.id);
  const equippedUnique = getEquippedUniqueSkillForHero(hero.id, saveData);
  const signatureUnique = findSignatureSkillForHero(hero.id);
  const displayUnique = equippedUnique ?? signatureUnique;
  const uniqueOwnedState = saveData.skillSystem?.unlockedSkills?.[displayUnique.id];
  const uniqueUnlockedSystem = effectiveLv >= SKILL_SYSTEM_UNLOCK_LEVEL;
  const uniqueStats = getUniqueSkillStats(displayUnique, uniqueOwnedState?.level ?? 1);
  const uniqueMeta = RARITY_META[displayUnique.rarity];

  const customArmorId = saveData.customizations[hero.id]?.equipped.armor;
  const customArmorDef = customArmorId ? getCustomOptionDef(customArmorId) : null;
  const catalogArmorItem = saveData.equippedArmorId
    ? findEquipmentById(saveData.equippedArmorId)
    : null;
  const catalogArmorLv = catalogArmorItem
    ? saveData.ownedEquipment?.[catalogArmorItem.id] ?? 1
    : null;
  const equippedArmorName =
    catalogArmorItem?.name ??
    saveData.equipped.a?.name ??
    customArmorDef?.name ??
    formatStyleLabel(hero.armorStyle);

  const legendaryWeapon = getLegendaryWeapon(saveData.equippedWeapon);
  const catalogWeaponItem = saveData.equippedWeaponId
    ? findEquipmentById(saveData.equippedWeaponId)
    : null;
  const catalogWeaponLv = catalogWeaponItem
    ? saveData.ownedEquipment?.[catalogWeaponItem.id] ?? 1
    : null;
  const equippedWeaponName =
    catalogWeaponItem?.name ??
    legendaryWeapon?.name ??
    saveData.equipped.w?.name ??
    hero.weaponLabel;

  const xpMax = 1000;
  const xpValue = Math.min(xpMax, Math.max(0, (level - 1) * 120));
  const xpPct = Math.max(4, Math.min(100, (xpValue / xpMax) * 100));

  const isDiamondParticle =
    hero.elementTheme === 'frost' ||
    hero.elementTheme === 'lunar' ||
    hero.elementTheme === 'storm' ||
    hero.elementTheme === 'holy';

  return (
    <section
      aria-label={`Character details: ${hero.name}`}
      className="sk-select-right"
      style={{
        boxShadow: `0 0 32px ${hero.color}33`,
      }}
    >
      {/* Left Full-Body Hero Artwork + Atmospheric Glow */}
      <div
        key={hero.id}
        className="sk-select-hero-stage sk-panel-reveal"
        style={{
          background: `radial-gradient(circle at 48% 42%, ${hero.color}4c 0%, ${hero.bgTop}e6 62%, #09040a 100%)`,
        }}
      >
        {unlocked && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[2] overflow-hidden"
          >
            {PREVIEW_PARTICLES.map((p, idx) => {
              const particleColor = p.altColor ? hero.accentColor : hero.color;
              return (
                <span
                  key={idx}
                  className="hero-particle absolute"
                  style={
                    {
                      left: p.left,
                      bottom: p.bottom,
                      width: `${p.size}px`,
                      height: `${p.size}px`,
                      backgroundColor: particleColor,
                      borderRadius: isDiamondParticle ? '1px' : '9999px',
                      transform: isDiamondParticle ? 'rotate(45deg)' : undefined,
                      boxShadow: `0 0 12px ${particleColor}, 0 0 22px ${hero.color}`,
                      '--px-dur': p.dur,
                      '--px-delay': p.delay,
                      '--px-drift': p.drift,
                    } as React.CSSProperties
                  }
                />
              );
            })}
          </div>
        )}

        {hasRasterPortrait(hero.id) && !imgFailed ? (
          <img
            src={getRosterImageAsset(hero.id)}
            alt={`${hero.name} full-body artwork`}
            referrerPolicy="no-referrer"
            draggable={false}
            onError={() => setImgFailed(true)}
            className={`sk-select-hero-img hero-stage-enter select-none ${
              unlocked ? 'hero-float opacity-100' : 'opacity-50 grayscale-[55%]'
            }`}
            style={{
              filter: unlocked
                ? `drop-shadow(0 14px 28px rgba(0,0,0,0.95)) drop-shadow(0 0 18px ${hero.color}55)`
                : 'drop-shadow(0 8px 16px rgba(0,0,0,0.9))',
            }}
          />
        ) : !hasRasterPortrait(hero.id) ? (
          <div
            className={`sk-select-hero-img hero-stage-enter flex items-center justify-center ${
              unlocked ? 'hero-float opacity-100' : 'opacity-55 grayscale-[50%]'
            }`}
          >
            <HeroArtwork2D
              hero={hero}
              variant="full"
              locked={!unlocked}
              className="h-full w-full"
            />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 text-zinc-300">
            <Shield className="h-16 w-16" style={{ color: hero.color }} />
            <span className="font-display text-xl font-bold">{hero.name}</span>
          </div>
        )}

        {/* Roster Index Badge */}
        <span className="pointer-events-none absolute top-3 left-3 z-10 rounded-md border border-white/15 bg-black/75 px-2.5 py-0.5 text-sm font-semibold text-amber-300">
          {orderCode} / {totalCount}
        </span>

        {/* Prev / Next Chevrons */}
        <button
          type="button"
          onClick={onPrevHero}
          aria-label="Previous character"
          className="absolute left-2.5 top-1/2 z-10 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-black/70 text-zinc-200 hover:border-amber-300/80 hover:text-amber-200 transition-colors"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        <button
          type="button"
          onClick={onNextHero}
          aria-label="Next character"
          className="absolute right-4 top-1/2 z-10 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-black/70 text-zinc-200 hover:border-amber-300/80 hover:text-amber-200 transition-colors"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>

      {/* Seamless Dark Fade into Stats Column */}
      <div className="sk-select-hero-fade" />

      {/* Right RPG Details Column */}
      <div key={`${hero.id}-info`} className="sk-select-info sk-panel-reveal">
        <h2 className="sk-select-name">{hero.name}</h2>

        <div className="sk-select-rarity" style={{ color: rarity.color }}>
          <Crown className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{rarity.label}</span>
        </div>

        <div className="sk-select-lv">
          <div>
            Lv. {level} <span>/ 100</span>
          </div>
          <span className="text-lg font-semibold text-amber-300">
            PWR {stats.power.toLocaleString('en-US')}
          </span>
        </div>

        <div className="sk-select-xp">
          <div className="sk-select-xp-bar" style={{ width: `${xpPct}%` }} />
          <span className="sk-select-xp-text">
            {xpValue} / {xpMax}
          </span>
        </div>

        <div className="sk-select-stats">
          <div>
            <Heart className="h-5 w-5 text-rose-500 fill-rose-500/35 shrink-0" aria-hidden="true" />
            <span>HP</span>
            <b>{stats.health.toLocaleString('en-US')}</b>
          </div>
          <div>
            <Swords className="h-5 w-5 text-amber-300 shrink-0" aria-hidden="true" />
            <span>ATK</span>
            <b>{stats.attack.toLocaleString('en-US')}</b>
          </div>
          <div>
            <Shield className="h-5 w-5 text-sky-300 shrink-0" aria-hidden="true" />
            <span>DEF</span>
            <b>{stats.defense}%</b>
          </div>
        </div>

        {legKit && (
          <>
            <div className="sk-select-section flex items-center justify-between !mt-2 !mb-1.5 !pt-1.5 !text-[20px]">
              <span className="inline-flex items-center gap-1.5 text-amber-300">
                <Crown className="h-4 w-4 text-amber-300" aria-hidden="true" />
                <span>Legendary Kit</span>
              </span>
              <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[11px] font-bold tracking-wide text-amber-200 border border-amber-400/35">
                EXCLUSIVE
              </span>
            </div>
            <div className="space-y-1.5">
              <div
                className="flex items-center gap-2 rounded-lg border px-2 py-1.5 bg-black/45"
                style={{ borderColor: `${legKit.activeSkill.color}55` }}
              >
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                  style={{
                    background: `radial-gradient(circle, ${legKit.activeSkill.color}, #18091f)`,
                    boxShadow: `0 0 10px ${legKit.activeSkill.color}88`,
                  }}
                >
                  {legKit.activeSkill.icon}
                </div>
                <div className="min-w-0 flex-1 leading-tight">
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-[16px] font-semibold text-white">
                      {legKit.activeSkill.name}
                    </span>
                    <span className="shrink-0 rounded bg-amber-400/15 px-1.5 py-0.5 text-[11px] font-bold text-amber-300">
                      {Math.round(legKit.activeSkill.dmgPct * 100)}%
                    </span>
                  </div>
                  <div className="text-[12px] text-zinc-400 truncate">
                    Active Skill · {(legKit.activeSkill.cooldownMs / 1000).toFixed(1)}s CD
                  </div>
                </div>
              </div>

              <div
                className="flex items-center gap-2 rounded-lg border px-2 py-1.5 bg-black/55"
                style={{
                  borderColor: `${legKit.ultimate.color}88`,
                  boxShadow: `inset 0 0 12px ${legKit.ultimate.color}22`,
                }}
              >
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white"
                  style={{
                    background: `radial-gradient(circle, ${legKit.ultimate.color}, #19071f)`,
                    boxShadow: `0 0 12px ${legKit.ultimate.color}aa`,
                  }}
                >
                  <Zap className="h-4 w-4 text-amber-100" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1 leading-tight">
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-[16px] font-bold text-amber-200">
                      {legKit.ultimate.name}
                    </span>
                    <span
                      className="shrink-0 rounded px-1.5 py-0.5 text-[11px] font-bold text-zinc-950"
                      style={{ backgroundColor: legKit.ultimate.secondaryColor }}
                    >
                      {Math.round(legKit.ultimate.dmgPct * 100)}%
                    </span>
                  </div>
                  <div className="text-[12px] text-zinc-300 truncate">
                    Ultimate · {legKit.ultimate.subLabel} ·{' '}
                    {(legKit.ultimate.cooldownMs / 1000).toFixed(1)}s
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        <div
          className={`sk-select-section flex items-center justify-between ${
            legKit ? '!mt-2 !mb-1 !pt-1.5 !text-[19px]' : ''
          }`}
        >
          <span>Unique Skill</span>
          <button
            type="button"
            onClick={() => onOpenUniqueSkills(playableHero)}
            className="inline-flex items-center gap-1 rounded-md border border-amber-400/45 bg-amber-950/45 px-2 py-0.5 text-xs font-semibold text-amber-200 hover:border-amber-300 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>{uniqueUnlockedSystem ? 'Spin / Equip' : `Lv.${SKILL_SYSTEM_UNLOCK_LEVEL} Wheel`}</span>
          </button>
        </div>
        <button
          type="button"
          onClick={() => onOpenUniqueSkills(playableHero)}
          className={`sk-select-skill w-full text-left rounded-lg border border-white/10 bg-black/35 hover:border-amber-400/50 transition-colors cursor-pointer ${
            legKit ? '!p-1 !gap-2' : 'p-1.5'
          }`}
        >
          <div
            className={`sk-select-skill-icon ${legKit ? '!h-10 !w-10 !text-xl' : ''}`}
            style={{
              background: `radial-gradient(circle, ${displayUnique.color}, #18091f)`,
              boxShadow: `0 0 12px ${displayUnique.color}99`,
            }}
          >
            {primarySkill.icon}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1">
              <span
                className={`sk-select-skill-name truncate ${
                  legKit ? '!text-[17px]' : ''
                }`}
              >
                {displayUnique.name}
              </span>
              <span
                className="rounded px-1.5 py-0.2 text-[11px] font-bold shrink-0"
                style={{ backgroundColor: uniqueMeta.color, color: '#09090b' }}
              >
                {displayUnique.rarity}
              </span>
            </div>
            <div className={`sk-select-skill-desc ${legKit ? '!text-[13px]' : ''}`}>
              <span className="text-amber-300 font-semibold">{uniqueStats.scaledDamage} DMG</span>
              {' · '}
              <span>{(uniqueStats.cooldownMs / 1000).toFixed(1)}s CD</span>
              {' · '}
              <span className={equippedUnique ? 'text-emerald-300' : 'text-zinc-400'}>
                {equippedUnique
                  ? `Equipped Lv.${uniqueStats.level}`
                  : uniqueUnlockedSystem
                  ? 'Tap to Equip/Spin'
                  : `Unlocks Lv.${SKILL_SYSTEM_UNLOCK_LEVEL}`}
              </span>
            </div>
          </div>
        </button>

        <div className="sk-select-section flex items-center justify-between">
          <span>Equipment</span>
          <button
            type="button"
            onClick={() => onOpenSkillTree(playableHero)}
            className="inline-flex items-center gap-1 rounded-md border border-white/20 bg-black/60 px-2 py-0.5 text-sm font-medium text-zinc-200 hover:border-amber-300/70"
          >
            <Sparkles className="h-3.5 w-3.5" style={{ color: hero.color }} />
            <span>
              Skills {treeState.unlocked.length}/12
              {treeState.points > 0 ? ' +' : ''}
            </span>
          </button>
        </div>

        <div className="sk-select-equip">
          <button
            type="button"
            onClick={onOpenEquip}
            title={`Weapon: ${equippedWeaponName}`}
            className="sk-select-slot"
          >
            <Flame className="h-8 w-8 text-amber-300" aria-hidden="true" />
            <small>
              Lv.{catalogWeaponLv ?? (saveData.equippedWeapon ? 3 : 1)}
            </small>
          </button>
          <button
            type="button"
            onClick={onOpenEquip}
            title={`Armor: ${equippedArmorName}`}
            className="sk-select-slot"
          >
            <Shield className="h-8 w-8 text-sky-300" aria-hidden="true" />
            <small>Lv.{catalogArmorLv ?? (saveData.equipped.a ? 2 : 1)}</small>
          </button>
          <button
            type="button"
            onClick={() => onOpenHeroUpgrade(playableHero)}
            title="Upgrade Champion"
            aria-label="Upgrade Champion"
            className="sk-select-slot is-add"
          >
            <Plus className="h-8 w-8" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Feedback Toast */}
      {unlockFeedback && (
        <div className="pointer-events-none absolute left-6 bottom-[114px] z-20 rounded-lg border border-amber-300/50 bg-black/85 px-4 py-1.5 text-lg font-medium text-amber-200 shadow-lg">
          {unlockFeedback}
        </div>
      )}

      {/* Bottom Primary Actions */}
      {unlocked ? (
        <div className="sk-select-actions">
          <button
            type="button"
            onClick={() => onSelectHero(hero)}
            className={`sk-select-equip-btn ${isSelected ? 'is-done' : ''}`}
          >
            {isSelected && <Check className="h-7 w-7 stroke-[2.75]" aria-hidden="true" />}
            <span>{isSelected ? 'EQUIPPED' : 'EQUIP'}</span>
          </button>

          <button
            type="button"
            onClick={() => onBattleHero(hero)}
            className="sk-select-battle-btn"
          >
            <Swords className="h-9 w-9 shrink-0" aria-hidden="true" />
            <span>BATTLE</span>
          </button>
        </div>
      ) : (
        <div className="sk-select-actions">
          <button
            type="button"
            onClick={() => onUnlockHero(hero)}
            className="flex h-[82px] flex-1 items-center justify-center gap-3 rounded-xl border-2 px-6 text-3xl font-semibold tracking-wider transition-all"
            style={{
              borderColor: canAfford ? '#fbbf24' : 'rgba(255,255,255,0.2)',
              background: canAfford
                ? 'linear-gradient(#d97706, #78350f)'
                : '#18181b',
              color: canAfford ? '#fffbeb' : '#a1a1aa',
              boxShadow: canAfford ? '0 0 22px rgba(245,158,11,0.35)' : 'none',
            }}
          >
            <Lock className="h-7 w-7" aria-hidden="true" />
            <span>UNLOCK · {hero.unlockCost.toLocaleString('en-US')} GOLD</span>
          </button>
        </div>
      )}
    </section>
  );
};
