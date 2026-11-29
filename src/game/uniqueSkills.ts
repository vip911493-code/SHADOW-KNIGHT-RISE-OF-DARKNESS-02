import { getHeroLevel } from './heroes';
import { SaveData } from './types';

export type UniqueSkillRarity = 'Rare' | 'Epic' | 'Legendary' | 'Mythic';

export type UniqueSkillEffectType =
  | 'slash_lifesteal'
  | 'magma_eruption'
  | 'frost_prison'
  | 'thunder_cataclysm'
  | 'cross_snare_stun'
  | 'holy_bastion_shield'
  | 'crimson_harvest'
  | 'phantom_ambush'
  | 'dragon_dive_pierce'
  | 'astral_sanctuary'
  | 'spectral_vortex'
  | 'venom_blitz'
  | 'oblivion_pierce'
  | 'tempest_stride'
  | 'sakura_iaido'
  | 'void_collapse'
  | 'hellfire_apocalypse'
  | 'lunar_stasis'
  | 'titan_quake'
  | 'emperor_dominion';

export interface UniqueSkillDef {
  id: string;
  heroId: string;
  heroName: string;
  name: string;
  rarity: UniqueSkillRarity;
  baseDamage: number; // Strictly: Rare 30-45, Epic 50-70, Legendary 75-95, Mythic 100-120
  cooldownMs: number;
  color: string;
  secondaryColor: string;
  effectType: UniqueSkillEffectType;
  iconKey: string;
  mechanicsSummary: string;
  description: string;
  /** Optional secondary mechanic numbers */
  stunMs?: number;
  freezeMs?: number;
  slowMs?: number;
  burnMs?: number;
  healPct?: number;
  shieldHp?: number;
  speedBoostPct?: number;
  speedBoostMs?: number;
  ignoreDefPct?: number;
  guaranteedCritBonus?: number;
}

export interface UnlockedUniqueSkillState {
  level: number;
}

export interface SkillSystemState {
  playerLevel: number;
  playerXp: number;
  freeSpins: number;
  lv5BonusGranted: boolean;
  fragments: number;
  unlockedSkills: Record<string, UnlockedUniqueSkillState>;
  equippedSkillByHero: Record<string, string | null>;
}

export const SKILL_SYSTEM_UNLOCK_LEVEL = 5;
export const MAX_UNIQUE_SKILL_LEVEL = 10;
export const SPIN_COIN_COST = 250;
export const SPIN_GEM_COST = 25;

export const RARITY_META: Record<
  UniqueSkillRarity,
  {
    label: string;
    color: string;
    glow: string;
    bg: string;
    dropWeight: number;
    dropChanceLabel: string;
    duplicateFragments: number;
    fragmentUpgradeBase: number;
    goldUpgradeBase: number;
  }
> = {
  Rare: {
    label: 'RARE',
    color: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.45)',
    bg: 'rgba(12, 74, 110, 0.35)',
    dropWeight: 48,
    dropChanceLabel: '48%',
    duplicateFragments: 5,
    fragmentUpgradeBase: 5,
    goldUpgradeBase: 140,
  },
  Epic: {
    label: 'EPIC',
    color: '#c084fc',
    glow: 'rgba(192, 132, 252, 0.48)',
    bg: 'rgba(88, 28, 135, 0.35)',
    dropWeight: 30,
    dropChanceLabel: '30%',
    duplicateFragments: 10,
    fragmentUpgradeBase: 8,
    goldUpgradeBase: 220,
  },
  Legendary: {
    label: 'LEGENDARY',
    color: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.5)',
    bg: 'rgba(120, 53, 15, 0.35)',
    dropWeight: 16,
    dropChanceLabel: '16%',
    duplicateFragments: 18,
    fragmentUpgradeBase: 12,
    goldUpgradeBase: 320,
  },
  Mythic: {
    label: 'MYTHIC',
    color: '#fb7185',
    glow: 'rgba(251, 113, 133, 0.56)',
    bg: 'rgba(136, 19, 55, 0.38)',
    dropWeight: 6,
    dropChanceLabel: '6%',
    duplicateFragments: 30,
    fragmentUpgradeBase: 18,
    goldUpgradeBase: 460,
  },
};

export const UNIQUE_SKILLS: UniqueSkillDef[] = [
  {
    id: 'usk-shadow-knight',
    heroId: 'shadow-knight',
    heroName: 'Shadow Knight',
    name: 'Umbral Sovereign Cleave',
    rarity: 'Epic',
    baseDamage: 64,
    cooldownMs: 6500,
    color: '#ef233c',
    secondaryColor: '#f3d58a',
    effectType: 'slash_lifesteal',
    iconKey: 'crescent',
    mechanicsSummary: 'Wide Eclipse Arc · +12% HP Lifesteal · Knockback',
    description:
      'Sweeps an abyssal crescent wave and shadow shockwave that cleaves all nearby enemies and drains 12% Max HP back as darkness.',
    healPct: 0.12,
  },
  {
    id: 'usk-flame-warrior',
    heroId: 'flame-warrior',
    heroName: 'Flame Warrior',
    name: 'Cinderstorm Eruption',
    rarity: 'Epic',
    baseDamage: 68,
    cooldownMs: 7000,
    color: '#ff6a1a',
    secondaryColor: '#fde047',
    effectType: 'magma_eruption',
    iconKey: 'flame',
    mechanicsSummary: '5 Magma Pillars · 3.5s Burn DoT · Area Control',
    description:
      'Shatters the battlefield with five volcanic magma geysers that launch enemies and sear survivors with intense 3.5s burn damage.',
    burnMs: 3500,
  },
  {
    id: 'usk-ice-reaper',
    heroId: 'ice-reaper',
    heroName: 'Ice Reaper',
    name: 'Absolute Zero Coffin',
    rarity: 'Rare',
    baseDamage: 42,
    cooldownMs: 7000,
    color: '#38bdf8',
    secondaryColor: '#e0f2fe',
    effectType: 'frost_prison',
    iconKey: 'frost',
    mechanicsSummary: '2.8s Deep Freeze · 6 Cryo Shards · Crowd Control',
    description:
      'Encases surrounding enemies in solid permafrost for 2.8 seconds before bursting outward with six piercing frost shards.',
    freezeMs: 2800,
  },
  {
    id: 'usk-thunder-lord',
    heroId: 'thunder-lord',
    heroName: 'Thunder Lord',
    name: 'Skyfall Mjolnir Wrath',
    rarity: 'Legendary',
    baseDamage: 88,
    cooldownMs: 7800,
    color: '#facc15',
    secondaryColor: '#7dd3fc',
    effectType: 'thunder_cataclysm',
    iconKey: 'bolt',
    mechanicsSummary: '4 Sky Thunderbolts · 1.7s Stun · Shockwave',
    description:
      'Calls down four cascading thunderbolts onto nearby targets followed by a seismic lightning shockwave that stuns for 1.7 seconds.',
    stunMs: 1700,
  },
  {
    id: 'usk-demon-hunter',
    heroId: 'demon-hunter',
    heroName: 'Demon Hunter',
    name: 'Hellbound Cross-Snare',
    rarity: 'Rare',
    baseDamage: 44,
    cooldownMs: 6200,
    color: '#e11d48',
    secondaryColor: '#fda4af',
    effectType: 'cross_snare_stun',
    iconKey: 'crosshair',
    mechanicsSummary: '7 Piercing Bolts · 1.5s Stun · Backstep Vault',
    description:
      'Backsteps gracefully while unleashing seven cursed cross-bolts that pierce enemy lines and pin survivors with a 1.5s stun.',
    stunMs: 1500,
  },
  {
    id: 'usk-holy-knight',
    heroId: 'holy-knight',
    heroName: 'Holy Knight',
    name: 'Sanctified Aegis Bastion',
    rarity: 'Rare',
    baseDamage: 34,
    cooldownMs: 7500,
    color: '#f59e0b',
    secondaryColor: '#fef3c7',
    effectType: 'holy_bastion_shield',
    iconKey: 'shield',
    mechanicsSummary: '280 Radiant Shield · +16% Heal · Repel Pulse',
    description:
      'Invokes sacred light to forge a 280 HP protective barrier, restore 16% Max HP, and knock enemies away with holy shock.',
    shieldHp: 280,
    healPct: 0.16,
  },
  {
    id: 'usk-blood-reaper',
    heroId: 'blood-reaper',
    heroName: 'Blood Reaper',
    name: 'Sanguine Harvest',
    rarity: 'Legendary',
    baseDamage: 84,
    cooldownMs: 7500,
    color: '#dc2626',
    secondaryColor: '#fca5a5',
    effectType: 'crimson_harvest',
    iconKey: 'scythe',
    mechanicsSummary: 'Blood Vortex Pull · +18% Max HP Heal · High Burst',
    description:
      'Draws foes inward with a whirling crimson scythe vortex and harvests their essence to restore 18% of your Max HP.',
    healPct: 0.18,
  },
  {
    id: 'usk-dark-assassin',
    heroId: 'dark-assassin',
    heroName: 'Dark Assassin',
    name: 'Nightveil Phantom Ambush',
    rarity: 'Epic',
    baseDamage: 66,
    cooldownMs: 6000,
    color: '#a855f7',
    secondaryColor: '#f0abfc',
    effectType: 'phantom_ambush',
    iconKey: 'dagger',
    mechanicsSummary: 'Shadow Blink Crit · +35% Speed Boost (3.5s)',
    description:
      'Blinks behind the nearest foe with guaranteed critical strikes and surges with +35% movement speed for 3.5 seconds.',
    speedBoostPct: 35,
    speedBoostMs: 3500,
    guaranteedCritBonus: 1,
  },
  {
    id: 'usk-dragon-slayer',
    heroId: 'dragon-slayer',
    heroName: 'Dragon Slayer',
    name: 'Wyrmbreaker Sky-Spear',
    rarity: 'Legendary',
    baseDamage: 92,
    cooldownMs: 8000,
    color: '#22c55e',
    secondaryColor: '#fde047',
    effectType: 'dragon_dive_pierce',
    iconKey: 'spear',
    mechanicsSummary: '45% Armor Pierce · Dragon Dive · 1.4s Stun',
    description:
      'Vaults skyward and plunges a spectral dragon lance into the earth, ignoring 45% enemy defense and stunning on impact.',
    ignoreDefPct: 0.45,
    stunMs: 1400,
  },
  {
    id: 'usk-soul-guardian',
    heroId: 'soul-guardian',
    heroName: 'Soul Guardian',
    name: 'Astral Sanctuary Halo',
    rarity: 'Rare',
    baseDamage: 32,
    cooldownMs: 7800,
    color: '#2dd4bf',
    secondaryColor: '#ccfbf1',
    effectType: 'astral_sanctuary',
    iconKey: 'halo',
    mechanicsSummary: '260 Spirit Shield · +14% Heal · 1.4s Stun Ring',
    description:
      'Weaves an astral dome that shields for 260 HP, mends 14% HP, and stuns encroaching spirits for 1.4 seconds.',
    shieldHp: 260,
    healPct: 0.14,
    stunMs: 1400,
  },
  {
    id: 'usk-phantom-king',
    heroId: 'phantom-king',
    heroName: 'Phantom King',
    name: 'Spectral Throne Singularity',
    rarity: 'Epic',
    baseDamage: 54,
    cooldownMs: 7200,
    color: '#c084fc',
    secondaryColor: '#e9d5ff',
    effectType: 'spectral_vortex',
    iconKey: 'crown',
    mechanicsSummary: 'Gravity Pull · 3s Slow · 1.3s Stun Burst',
    description:
      'Summons a cursed royal singularity that drags enemies into range, slows movement by 45% for 3s, and stuns on detonation.',
    slowMs: 3000,
    stunMs: 1300,
  },
  {
    id: 'usk-venom-blade',
    heroId: 'venom-blade',
    heroName: 'Venom Blade',
    name: 'Viperfang Miasma',
    rarity: 'Rare',
    baseDamage: 38,
    cooldownMs: 6200,
    color: '#4ade80',
    secondaryColor: '#bef264',
    effectType: 'venom_blitz',
    iconKey: 'venom',
    mechanicsSummary: '4.2s Corrosive DoT · +32% Speed Boost (3.2s)',
    description:
      'Rushes forward in a toxic blur, coating enemies in 4.2s corrosive venom while boosting movement speed by 32%.',
    burnMs: 4200,
    speedBoostPct: 32,
    speedBoostMs: 3200,
  },
  {
    id: 'usk-death-bringer',
    heroId: 'death-bringer',
    heroName: 'Death Bringer',
    name: 'Soulrender Execution',
    rarity: 'Legendary',
    baseDamage: 90,
    cooldownMs: 8000,
    color: '#f43f5e',
    secondaryColor: '#fecdd3',
    effectType: 'oblivion_pierce',
    iconKey: 'skull',
    mechanicsSummary: '60% Defense Ignore · 1.5s Stun · Heavy Cleave',
    description:
      'Executes a devastating runeblade cleave that ignores 60% of enemy defense and stuns targets for 1.5 seconds.',
    ignoreDefPct: 0.6,
    stunMs: 1500,
  },
  {
    id: 'usk-storm-hunter',
    heroId: 'storm-hunter',
    heroName: 'Storm Hunter',
    name: 'Tempest Gale Blitz',
    rarity: 'Rare',
    baseDamage: 40,
    cooldownMs: 6000,
    color: '#38bdf8',
    secondaryColor: '#fde047',
    effectType: 'tempest_stride',
    iconKey: 'wind',
    mechanicsSummary: '+40% Speed Boost (3.6s) · 2.5s Slow · Chain Bolt',
    description:
      'Surges across the arena as living wind, slowing hit enemies for 2.5s and granting +40% movement speed for 3.6s.',
    slowMs: 2500,
    speedBoostPct: 40,
    speedBoostMs: 3600,
  },
  {
    id: 'usk-crimson-samurai',
    heroId: 'crimson-samurai',
    heroName: 'Crimson Samurai',
    name: 'Sakura Demon Iaido',
    rarity: 'Epic',
    baseDamage: 69,
    cooldownMs: 6800,
    color: '#ef4444',
    secondaryColor: '#fda4af',
    effectType: 'sakura_iaido',
    iconKey: 'katana',
    mechanicsSummary: '4 Crossing Slashes · 180 Ward Shield · Bleed',
    description:
      'Unleashes four razor-sharp petal slashes across the screen, inflicting bleed DoT and raising a 180 HP parry ward.',
    shieldHp: 180,
    burnMs: 2800,
  },
  {
    id: 'usk-void-walker',
    heroId: 'void-walker',
    heroName: 'Void Walker',
    name: 'Event Horizon Collapse',
    rarity: 'Legendary',
    baseDamage: 78,
    cooldownMs: 7500,
    color: '#9333ea',
    secondaryColor: '#c4b5fd',
    effectType: 'void_collapse',
    iconKey: 'rift',
    mechanicsSummary: 'Void Singularity Pull · 1.2s Time Freeze · Implode',
    description:
      'Rips open a dimensional rift that pulls enemies inward, freezes them in temporal stasis for 1.2s, and implodes.',
    freezeMs: 1200,
  },
  {
    id: 'usk-hell-guardian',
    heroId: 'hell-guardian',
    heroName: 'Hell Guardian',
    name: 'Inferno Doomguard Cataclysm',
    rarity: 'Mythic',
    baseDamage: 112,
    cooldownMs: 9000,
    color: '#f97316',
    secondaryColor: '#fef08a',
    effectType: 'hellfire_apocalypse',
    iconKey: 'meteor',
    mechanicsSummary: '4 Hellfire Meteors · 220 Brimstone Shield · 4s Burn',
    description:
      'Rains four apocalyptic meteors from hellfire skies while wrapping the guardian in a 220 HP brimstone shield and igniting foes.',
    shieldHp: 220,
    burnMs: 4000,
  },
  {
    id: 'usk-moon-warrior',
    heroId: 'moon-warrior',
    heroName: 'Moon Warrior',
    name: 'Lunar Eclipse Stasis',
    rarity: 'Epic',
    baseDamage: 52,
    cooldownMs: 7000,
    color: '#818cf8',
    secondaryColor: '#e0e7ff',
    effectType: 'lunar_stasis',
    iconKey: 'moon',
    mechanicsSummary: '2.2s Lunar Freeze · Orbiting Crescent Blades',
    description:
      'Bathes the arena in eclipse moonlight that freezes enemies for 2.2s while four silver moon blades orbit and slice around you.',
    freezeMs: 2200,
  },
  {
    id: 'usk-ancient-titan',
    heroId: 'ancient-titan',
    heroName: 'Ancient Titan',
    name: 'Colossus Tectonic Shatter',
    rarity: 'Mythic',
    baseDamage: 106,
    cooldownMs: 9000,
    color: '#d97706',
    secondaryColor: '#fde68a',
    effectType: 'titan_quake',
    iconKey: 'titan',
    mechanicsSummary: 'Earthquake Spikes · 2.0s Stun · 260 Stone Shield',
    description:
      'Crushes the ground to erupt towering monolith spikes across the bridge, stunning enemies for 2.0s and forging a 260 HP stone barrier.',
    stunMs: 2000,
    shieldHp: 260,
  },
  {
    id: 'usk-dark-emperor',
    heroId: 'dark-emperor',
    heroName: 'Dark Emperor',
    name: 'Eternal Night Oblivion',
    rarity: 'Mythic',
    baseDamage: 120,
    cooldownMs: 9500,
    color: '#e11d48',
    secondaryColor: '#f3d58a',
    effectType: 'emperor_dominion',
    iconKey: 'emperor',
    mechanicsSummary: 'Imperial Abyss Beam · 1.8s Stun · +30% Speed (4s)',
    description:
      'Channels the Dark Emperor’s supreme edict into a colossal abyssal beam that stuns survivors for 1.8s and grants +30% speed.',
    stunMs: 1800,
    speedBoostPct: 30,
    speedBoostMs: 4000,
    ignoreDefPct: 0.25,
  },
  // ===================== 20 NEW CHARACTER UNIQUE SKILLS (21..40) =====================
  {
    id: 'usk-iron-vanguard',
    heroId: 'iron-vanguard',
    heroName: 'Iron Vanguard',
    name: 'Bastion Citadel Wall',
    rarity: 'Rare',
    baseDamage: 42,
    cooldownMs: 7400,
    color: '#94a3b8',
    secondaryColor: '#e2e8f0',
    effectType: 'holy_bastion_shield',
    iconKey: 'bastion',
    mechanicsSummary: '+340 Shield · 8% Max HP Heal · Shockwave',
    description:
      'Slams the tower shield into the stone bridge, raising a fortified 340-HP barrier and restoring 8% health.',
    shieldHp: 340,
    healPct: 0.08,
  },
  {
    id: 'usk-ashen-berserker',
    heroId: 'ashen-berserker',
    heroName: 'Ashen Berserker',
    name: 'Volcanic Axefall',
    rarity: 'Rare',
    baseDamage: 45,
    cooldownMs: 7000,
    color: '#f97316',
    secondaryColor: '#fde047',
    effectType: 'magma_eruption',
    iconKey: 'flame',
    mechanicsSummary: '5 Magma Pillars · 2.5s Burn DoT',
    description:
      'Shatters the earth with a blazing greataxe cleave, erupting five molten geysers that ignite foes.',
    burnMs: 2500,
  },
  {
    id: 'usk-frost-warden',
    heroId: 'frost-warden',
    heroName: 'Frost Warden',
    name: 'Glacial Lance Prison',
    rarity: 'Rare',
    baseDamage: 40,
    cooldownMs: 7500,
    color: '#38bdf8',
    secondaryColor: '#e0f2fe',
    effectType: 'frost_prison',
    iconKey: 'frost',
    mechanicsSummary: '2.0s Area Freeze · 6 Cryo Halberds',
    description:
      'Drives a permafrost pike into the ground, encasing nearby monsters in ice for 2.0s.',
    freezeMs: 2000,
  },
  {
    id: 'usk-crimson-lancer',
    heroId: 'crimson-lancer',
    heroName: 'Crimson Lancer',
    name: 'Heartpiercer Rush',
    rarity: 'Epic',
    baseDamage: 62,
    cooldownMs: 7200,
    color: '#ef4444',
    secondaryColor: '#fecaca',
    effectType: 'dragon_dive_pierce',
    iconKey: 'dragon',
    mechanicsSummary: '40% DEF Ignore · Dragon Lance Dive',
    description:
      'Launches high and plunges with a crimson spear, piercing 40% enemy defense in a draconic impact.',
    stunMs: 1100,
    ignoreDefPct: 0.4,
  },
  {
    id: 'usk-jade-blademaster',
    heroId: 'jade-blademaster',
    heroName: 'Jade Blademaster',
    name: 'Verdant Lotus Iaido',
    rarity: 'Epic',
    baseDamage: 66,
    cooldownMs: 7000,
    color: '#2dd4bf',
    secondaryColor: '#ccfbf1',
    effectType: 'sakura_iaido',
    iconKey: 'samurai',
    mechanicsSummary: '4 Rapid Jade Slashes · +25% Speed',
    description:
      'Executes four blinding emerald draw-slashes across the arena while boosting movement speed.',
    burnMs: 2000,
    speedBoostPct: 25,
    speedBoostMs: 3200,
  },
  {
    id: 'usk-plague-stalker',
    heroId: 'plague-stalker',
    heroName: 'Plague Stalker',
    name: 'Blighted Venom Surge',
    rarity: 'Epic',
    baseDamage: 64,
    cooldownMs: 7100,
    color: '#22c55e',
    secondaryColor: '#bbf7d0',
    effectType: 'venom_blitz',
    iconKey: 'venom',
    mechanicsSummary: '3.5s Venom DoT · +28% Speed (3s)',
    description:
      'Dashes through enemies in a toxic cloud, inflicting corrosive poison burn and +28% haste.',
    burnMs: 3500,
    speedBoostPct: 28,
    speedBoostMs: 3000,
  },
  {
    id: 'usk-gale-ronin',
    heroId: 'gale-ronin',
    heroName: 'Gale Ronin',
    name: 'Tempest Lightning Flash',
    rarity: 'Epic',
    baseDamage: 68,
    cooldownMs: 7400,
    color: '#06b6d4',
    secondaryColor: '#fef08a',
    effectType: 'tempest_stride',
    iconKey: 'storm',
    mechanicsSummary: '6-Target Gale Lightning · 2.5s Slow',
    description:
      'Surges forward on storm winds, chaining electro-blade arcs across up to 6 foes.',
    slowMs: 2500,
    speedBoostPct: 30,
    speedBoostMs: 3200,
  },
  {
    id: 'usk-obsidian-executioner',
    heroId: 'obsidian-executioner',
    heroName: 'Obsidian Executioner',
    name: 'Abyssal Guillotine',
    rarity: 'Epic',
    baseDamage: 70,
    cooldownMs: 7800,
    color: '#a1a1aa',
    secondaryColor: '#ef4444',
    effectType: 'oblivion_pierce',
    iconKey: 'death',
    mechanicsSummary: '55% Armor Ignore · 1.5s Stun',
    description:
      'Cleaves straight downward with an obsidian labrys, ignoring 55% defense and stunning survivors.',
    stunMs: 1500,
    ignoreDefPct: 0.55,
  },
  {
    id: 'usk-solaris-paladin',
    heroId: 'solaris-paladin',
    heroName: 'Solaris Paladin',
    name: 'Dawnbreaker Sanctuary',
    rarity: 'Legendary',
    baseDamage: 82,
    cooldownMs: 8400,
    color: '#fbbf24',
    secondaryColor: '#fef9c3',
    effectType: 'astral_sanctuary',
    iconKey: 'guardian',
    mechanicsSummary: '14% Heal · +360 Shield · Sun Orbs',
    description:
      'Summons a radiant dawn sanctuary that heals 14% HP, raises a 360-HP shield, and orbits burning sun orbs.',
    healPct: 0.14,
    shieldHp: 360,
    stunMs: 1200,
  },
  {
    id: 'usk-dusk-valkyrie',
    heroId: 'dusk-valkyrie',
    heroName: 'Dusk Valkyrie',
    name: 'Twilight Shadow Ambush',
    rarity: 'Legendary',
    baseDamage: 88,
    cooldownMs: 8000,
    color: '#c084fc',
    secondaryColor: '#f5d0fe',
    effectType: 'phantom_ambush',
    iconKey: 'assassin',
    mechanicsSummary: 'Guaranteed Critical Blink · +28% Speed',
    description:
      'Blinks instantly behind shadow targets in a twilight afterimage burst dealing guaranteed critical damage.',
    guaranteedCritBonus: 0.65,
    speedBoostPct: 28,
    speedBoostMs: 3500,
  },
  {
    id: 'usk-abyssal-sovereign',
    heroId: 'abyssal-sovereign',
    heroName: 'Abyssal Sovereign',
    name: 'Blood Eclipse Sovereign',
    rarity: 'Mythic',
    baseDamage: 108,
    cooldownMs: 8600,
    color: '#ff2442',
    secondaryColor: '#fde047',
    effectType: 'slash_lifesteal',
    iconKey: 'knight',
    mechanicsSummary: '15% Max HP Lifesteal · Void Crescent Wave',
    description:
      'Unleashes the Abyssal Sovereign’s crescent void slash, restoring 15% HP while cleaving all enemies ahead.',
    healPct: 0.15,
  },
  {
    id: 'usk-celestial-valkyrie',
    heroId: 'celestial-valkyrie',
    heroName: 'Celestial Valkyrie',
    name: 'Gungnir Solar Bastion',
    rarity: 'Legendary',
    baseDamage: 92,
    cooldownMs: 8400,
    color: '#fbbf24',
    secondaryColor: '#fef9c3',
    effectType: 'holy_bastion_shield',
    iconKey: 'holy',
    mechanicsSummary: '+480 Divine Shield · 16% Heal · AoE Blast',
    description:
      'Calls down celestial wings to restore 16% HP, grant a 480-HP shield, and smite nearby monsters.',
    shieldHp: 480,
    healPct: 0.16,
  },
  {
    id: 'usk-eclipse-archon',
    heroId: 'eclipse-archon',
    heroName: 'Eclipse Archon',
    name: 'Astral Dual Convergence',
    rarity: 'Mythic',
    baseDamage: 112,
    cooldownMs: 8500,
    color: '#60a5fa',
    secondaryColor: '#fde047',
    effectType: 'lunar_stasis',
    iconKey: 'moon',
    mechanicsSummary: '2.2s Star Stasis · +35% Speed · Star Orbs',
    description:
      'Bends cosmic starlight to freeze enemies for 2.2s while accelerating the Archon’s dual blades.',
    freezeMs: 2200,
    speedBoostPct: 35,
    speedBoostMs: 3800,
  },
  {
    id: 'usk-chronos-reaper',
    heroId: 'chronos-reaper',
    heroName: 'Chronos Reaper',
    name: 'Temporal Abyss Harvest',
    rarity: 'Legendary',
    baseDamage: 95,
    cooldownMs: 8500,
    color: '#f59e0b',
    secondaryColor: '#93c5fd',
    effectType: 'void_collapse',
    iconKey: 'void',
    mechanicsSummary: 'Gravity Time Singularity · 2.4s Stasis',
    description:
      'Tears open a golden clockwork rift that drags foes inward and locks them in temporal stasis.',
    freezeMs: 2400,
  },
  {
    id: 'usk-inferno-overlord',
    heroId: 'inferno-overlord',
    heroName: 'Inferno Overlord',
    name: 'Magma Core Apocalypse',
    rarity: 'Mythic',
    baseDamage: 115,
    cooldownMs: 9000,
    color: '#ff551a',
    secondaryColor: '#fde047',
    effectType: 'hellfire_apocalypse',
    iconKey: 'hell',
    mechanicsSummary: '4 Volcanic Meteors · 3.6s Hellfire Burn',
    description:
      'Calls four colossal magma meteors across the bridge, scorching bosses and igniting survivors.',
    burnMs: 3600,
  },
  {
    id: 'usk-astral-seraph',
    heroId: 'astral-seraph',
    heroName: 'Astral Seraph',
    name: 'Starlight Seraphic Slash',
    rarity: 'Legendary',
    baseDamage: 94,
    cooldownMs: 8200,
    color: '#38bdf8',
    secondaryColor: '#fef08a',
    effectType: 'sakura_iaido',
    iconKey: 'samurai',
    mechanicsSummary: '4 Celestial Slashes · +32% Haste · 10% Heal',
    description:
      'Blurs forward on radiant wings, carving four starlight crescents and restoring 10% max HP.',
    healPct: 0.1,
    speedBoostPct: 32,
    speedBoostMs: 3600,
  },
  {
    id: 'usk-apocalypse-titan',
    heroId: 'apocalypse-titan',
    heroName: 'Apocalypse Titan',
    name: 'Shattered World Cataclysm',
    rarity: 'Mythic',
    baseDamage: 116,
    cooldownMs: 9200,
    color: '#fb923c',
    secondaryColor: '#fef08a',
    effectType: 'titan_quake',
    iconKey: 'titan',
    mechanicsSummary: 'Twin Tectonic Spikes · 2.2s Stun · +420 Shield',
    description:
      'Shatters the fortress bridge in both directions, stunning foes for 2.2s and raising a 420-HP stone ward.',
    stunMs: 2200,
    shieldHp: 420,
  },
  {
    id: 'usk-astral-dragonlord',
    heroId: 'astral-dragonlord',
    heroName: 'Astral Dragonlord',
    name: 'Elder Wyrm Descent',
    rarity: 'Mythic',
    baseDamage: 118,
    cooldownMs: 8800,
    color: '#10b981',
    secondaryColor: '#fde047',
    effectType: 'dragon_dive_pierce',
    iconKey: 'dragon',
    mechanicsSummary: '60% DEF Ignore · Elder Dragon AoE · 1.6s Stun',
    description:
      'Ascends with emerald dragon wings and crashes down alongside an elder spirit dragon.',
    stunMs: 1600,
    ignoreDefPct: 0.6,
  },
  {
    id: 'usk-void-archmage',
    heroId: 'void-archmage',
    heroName: 'Void Archmage',
    name: 'Endless Rift Singularity',
    rarity: 'Mythic',
    baseDamage: 114,
    cooldownMs: 8700,
    color: '#c084fc',
    secondaryColor: '#f5d0fe',
    effectType: 'spectral_vortex',
    iconKey: 'phantom',
    mechanicsSummary: '310px Gravity Vortex · 1.8s Stun · 3.0s Slow',
    description:
      'Conjures an abyssal vortex that drags every nearby shadow inward before detonating in purple fire.',
    stunMs: 1800,
    slowMs: 3000,
  },
  {
    id: 'usk-oblivion-emperor',
    heroId: 'oblivion-emperor',
    heroName: 'Oblivion Emperor',
    name: 'Absolute Sovereign Edict',
    rarity: 'Mythic',
    baseDamage: 120,
    cooldownMs: 9000,
    color: '#f43f5e',
    secondaryColor: '#fde047',
    effectType: 'emperor_dominion',
    iconKey: 'emperor',
    mechanicsSummary: 'Imperial Soul Beam · 40% DEF Ignore · +38% Speed · +400 Shield',
    description:
      'Commands the supreme shadow-gold dominion beam, obliterating armored foes while granting shield and extreme speed.',
    stunMs: 2000,
    shieldHp: 400,
    speedBoostPct: 38,
    speedBoostMs: 4200,
    ignoreDefPct: 0.4,
  },
  {
    id: 'usk-shadow-king',
    heroId: 'shadow-king',
    heroName: 'Shadow King',
    name: 'Shadow Legion Edict',
    rarity: 'Mythic',
    baseDamage: 112,
    cooldownMs: 8500,
    color: '#ef233c',
    secondaryColor: '#fda4af',
    effectType: 'emperor_dominion',
    iconKey: 'emperor',
    mechanicsSummary: 'Crimson Shadow Legion · 35% DEF Ignore · 1.5s Stun',
    description:
      'Summons phantom soldiers of the Shadow King to cleave enemies forward while piercing 35% defense.',
    stunMs: 1500,
    ignoreDefPct: 0.35,
  },
  {
    id: 'usk-death-knight',
    heroId: 'death-knight',
    heroName: 'Death Knight',
    name: 'Necrotic Soul Harvest',
    rarity: 'Legendary',
    baseDamage: 92,
    cooldownMs: 8200,
    color: '#a855f7',
    secondaryColor: '#e9d5ff',
    effectType: 'crimson_harvest',
    iconKey: 'death',
    mechanicsSummary: 'Necrotic Scythe Cleave · 12% Max HP Heal · 2.5s Slow',
    description:
      'Rips soul energy from nearby adversaries, slowing survivors and restoring 12% maximum HP.',
    healPct: 0.12,
    slowMs: 2500,
  },
  {
    id: 'usk-phoenix-knight',
    heroId: 'phoenix-knight',
    heroName: 'Phoenix Knight',
    name: 'Solar Wing Rebirth',
    rarity: 'Legendary',
    baseDamage: 94,
    cooldownMs: 8000,
    color: '#fb7185',
    secondaryColor: '#fde047',
    effectType: 'magma_eruption',
    iconKey: 'flame',
    mechanicsSummary: 'Flame Wing Burst · 3.2s Burn · +30% Speed · 10% Heal',
    description:
      'Ignites radiant phoenix wings that burn all surrounding foes, heal 10% HP, and surge speed by 30%.',
    burnMs: 3200,
    healPct: 0.1,
    speedBoostPct: 30,
    speedBoostMs: 3800,
  },
  {
    id: 'usk-void-warrior',
    heroId: 'void-warrior',
    heroName: 'Void Warrior',
    name: 'Rift Singularity Shatter',
    rarity: 'Mythic',
    baseDamage: 115,
    cooldownMs: 8600,
    color: '#c084fc',
    secondaryColor: '#f5d0fe',
    effectType: 'void_collapse',
    iconKey: 'void',
    mechanicsSummary: '55% Armor Ignore · Gravity Implosion · 1.8s Stun',
    description:
      'Tears open a crushing void singularity that pulls shadows inward and ignores 55% armor.',
    stunMs: 1800,
    slowMs: 2800,
    ignoreDefPct: 0.55,
  },
];

export const UNIQUE_SKILL_BY_ID: Record<string, UniqueSkillDef> = Object.fromEntries(
  UNIQUE_SKILLS.map((s) => [s.id, s])
);

export const UNIQUE_SKILL_BY_HERO: Record<string, UniqueSkillDef> = Object.fromEntries(
  UNIQUE_SKILLS.map((s) => [s.heroId, s])
);

export function findUniqueSkill(id: string | null | undefined): UniqueSkillDef | undefined {
  if (!id) return undefined;
  return UNIQUE_SKILL_BY_ID[id];
}

export function findSignatureSkillForHero(heroId: string): UniqueSkillDef {
  return UNIQUE_SKILL_BY_HERO[heroId] ?? UNIQUE_SKILLS[0];
}

export function createFreshSkillSystemState(): SkillSystemState {
  return {
    playerLevel: 1,
    playerXp: 0,
    freeSpins: 0,
    lv5BonusGranted: false,
    fragments: 0,
    unlockedSkills: {},
    equippedSkillByHero: {},
  };
}

export function cloneSkillSystemState(state?: Partial<SkillSystemState> | null): SkillSystemState {
  return sanitizeSkillSystemState(state);
}

export function sanitizeSkillSystemState(raw?: unknown): SkillSystemState {
  const fresh = createFreshSkillSystemState();
  if (!raw || typeof raw !== 'object') return fresh;
  const r = raw as Partial<SkillSystemState>;

  const playerLevel =
    typeof r.playerLevel === 'number' && Number.isFinite(r.playerLevel)
      ? Math.max(1, Math.min(100, Math.floor(r.playerLevel)))
      : 1;
  const playerXp =
    typeof r.playerXp === 'number' && Number.isFinite(r.playerXp)
      ? Math.max(0, Math.floor(r.playerXp))
      : 0;
  const freeSpins =
    typeof r.freeSpins === 'number' && Number.isFinite(r.freeSpins)
      ? Math.max(0, Math.floor(r.freeSpins))
      : 0;
  const lv5BonusGranted = Boolean(r.lv5BonusGranted);
  const fragments =
    typeof r.fragments === 'number' && Number.isFinite(r.fragments)
      ? Math.max(0, Math.floor(r.fragments))
      : 0;

  const unlockedSkills: Record<string, UnlockedUniqueSkillState> = {};
  if (r.unlockedSkills && typeof r.unlockedSkills === 'object') {
    for (const [skillId, entry] of Object.entries(r.unlockedSkills)) {
      if (!UNIQUE_SKILL_BY_ID[skillId] || !entry || typeof entry !== 'object') continue;
      const lv =
        typeof (entry as UnlockedUniqueSkillState).level === 'number'
          ? Math.max(
              1,
              Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor((entry as UnlockedUniqueSkillState).level))
            )
          : 1;
      unlockedSkills[skillId] = { level: lv };
    }
  }

  const equippedSkillByHero: Record<string, string | null> = {};
  if (r.equippedSkillByHero && typeof r.equippedSkillByHero === 'object') {
    for (const [heroId, skillId] of Object.entries(r.equippedSkillByHero)) {
      if (typeof skillId === 'string' && unlockedSkills[skillId]) {
        equippedSkillByHero[heroId] = skillId;
      } else {
        equippedSkillByHero[heroId] = null;
      }
    }
  }

  return {
    playerLevel,
    playerXp,
    freeSpins,
    lv5BonusGranted,
    fragments,
    unlockedSkills,
    equippedSkillByHero,
  };
}

/** XP required to advance from `level` to `level + 1`. Reaching Lv 5 takes 80+110+140+170 = 500 XP total. */
export function getXpForNextPlayerLevel(level: number): number {
  const safeLv = Math.max(1, Math.floor(level));
  return 80 + (safeLv - 1) * 30;
}

/**
 * Effective champion level controlling the Level 5 Unique Skill unlock gate and skill upgrade caps.
 * Starts at Level 1 on a fresh save, and grows via battle XP OR training hero stats/skills.
 */
export function getEffectiveSkillSystemLevel(heroId: string, saveData: SaveData): number {
  const playerLv = saveData.skillSystem?.playerLevel ?? 1;
  const heroLv = getHeroLevel(heroId, saveData);
  return Math.max(1, playerLv, heroLv);
}

export function isUniqueSkillSystemUnlocked(heroId: string, saveData: SaveData): boolean {
  return getEffectiveSkillSystemLevel(heroId, saveData) >= SKILL_SYSTEM_UNLOCK_LEVEL;
}

/**
 * Higher player levels unlock higher skill upgrade tiers:
 * - Lv < 5: Locked (0)
 * - Lv 5–6: Up to Skill Lv 3
 * - Lv 7–8: Up to Skill Lv 5
 * - Lv 9–11: Up to Skill Lv 7
 * - Lv 12–14: Up to Skill Lv 9
 * - Lv 15+: Up to Skill Lv 10 (Max)
 */
export function getMaxUpgradeableSkillLevel(effectiveLevel: number): number {
  if (effectiveLevel < SKILL_SYSTEM_UNLOCK_LEVEL) return 0;
  if (effectiveLevel >= 15) return 10;
  if (effectiveLevel >= 12) return 9;
  if (effectiveLevel >= 9) return 7;
  if (effectiveLevel >= 7) return 5;
  return 3;
}

export function getNextSkillCapPlayerLevel(currentCap: number): number | null {
  if (currentCap < 3) return 5;
  if (currentCap < 5) return 7;
  if (currentCap < 7) return 9;
  if (currentCap < 9) return 12;
  if (currentCap < 10) return 15;
  return null;
}

export interface ComputedUniqueSkillStats {
  level: number;
  scaledDamage: number;
  cooldownMs: number;
  shieldHp: number;
  healPct: number;
  stunMs: number;
  freezeMs: number;
  slowMs: number;
  burnMs: number;
  speedBoostPct: number;
  speedBoostMs: number;
}

export function getUniqueSkillStats(
  skill: UniqueSkillDef,
  skillLevel = 1
): ComputedUniqueSkillStats {
  const lv = Math.max(1, Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(skillLevel)));
  const dmgMult = 1 + (lv - 1) * 0.14;
  const cdReduction = Math.min(0.27, (lv - 1) * 0.03);
  const buffMult = 1 + (lv - 1) * 0.08;

  return {
    level: lv,
    scaledDamage: Math.round(skill.baseDamage * dmgMult),
    cooldownMs: Math.max(3200, Math.round(skill.cooldownMs * (1 - cdReduction))),
    shieldHp: skill.shieldHp ? Math.round(skill.shieldHp * buffMult) : 0,
    healPct: skill.healPct ? Number((skill.healPct * (1 + (lv - 1) * 0.04)).toFixed(3)) : 0,
    stunMs: skill.stunMs ? Math.round(skill.stunMs * (1 + (lv - 1) * 0.04)) : 0,
    freezeMs: skill.freezeMs ? Math.round(skill.freezeMs * (1 + (lv - 1) * 0.04)) : 0,
    slowMs: skill.slowMs ? Math.round(skill.slowMs * (1 + (lv - 1) * 0.05)) : 0,
    burnMs: skill.burnMs ? Math.round(skill.burnMs * (1 + (lv - 1) * 0.05)) : 0,
    speedBoostPct: skill.speedBoostPct ? Math.round(skill.speedBoostPct + (lv - 1) * 2) : 0,
    speedBoostMs: skill.speedBoostMs ? Math.round(skill.speedBoostMs * (1 + (lv - 1) * 0.04)) : 0,
  };
}

export function getSkillUpgradeCost(
  currentSkillLevel: number,
  rarity: UniqueSkillRarity
): { fragments: number; gold: number } {
  const meta = RARITY_META[rarity];
  const lv = Math.max(1, Math.floor(currentSkillLevel));
  return {
    fragments: meta.fragmentUpgradeBase + (lv - 1) * 3,
    gold: meta.goldUpgradeBase + (lv - 1) * 95,
  };
}

/**
 * Defense-aware damage calculation used in combat AND live preview:
 * Scales with attacker ATK, skill upgrade multiplier, and enemy defense mitigation.
 */
export function computeDefenseAwareDamage(params: {
  rawPower: number;
  attackerAttack: number;
  enemyDefense: number;
  ignoreDefPct?: number;
  combatScale?: number;
}): number {
  const atkScale = Math.max(0.5, params.attackerAttack / 245);
  const effectiveEnemyDef = Math.max(
    0,
    params.enemyDefense * (1 - Math.max(0, Math.min(0.95, params.ignoreDefPct ?? 0)))
  );
  const defFactor = 100 / (100 + effectiveEnemyDef);
  const multiplier = params.combatScale ?? 1;
  return Math.max(1, Math.round(params.rawPower * multiplier * atkScale * defFactor));
}

export function getEquippedUniqueSkillForHero(
  heroId: string,
  saveData: SaveData
): UniqueSkillDef | null {
  const sys = saveData.skillSystem;
  if (!sys || !isUniqueSkillSystemUnlocked(heroId, saveData)) return null;
  const equippedId = sys.equippedSkillByHero[heroId];
  if (!equippedId || !sys.unlockedSkills[equippedId]) return null;
  return UNIQUE_SKILL_BY_ID[equippedId] ?? null;
}

export interface SpinWheelResult {
  skill: UniqueSkillDef;
  rarity: UniqueSkillRarity;
  isDuplicate: boolean;
  fragmentsGained: number;
}

export function rollSpinWheelSkill(
  unlockedSkills: Record<string, UnlockedUniqueSkillState>,
  rng: () => number = Math.random
): SpinWheelResult {
  const rarities: UniqueSkillRarity[] = ['Rare', 'Epic', 'Legendary', 'Mythic'];
  const totalWeight = rarities.reduce((sum, r) => sum + RARITY_META[r].dropWeight, 0);
  let roll = rng() * totalWeight;
  let chosenRarity: UniqueSkillRarity = 'Rare';
  for (const r of rarities) {
    roll -= RARITY_META[r].dropWeight;
    if (roll <= 0) {
      chosenRarity = r;
      break;
    }
  }

  const pool = UNIQUE_SKILLS.filter((s) => s.rarity === chosenRarity);
  const lockedInPool = pool.filter((s) => !unlockedSkills[s.id]);
  // Slightly favor unowned skills inside the rolled rarity while still allowing duplicates naturally
  const pickFrom =
    lockedInPool.length > 0 && rng() < 0.72
      ? lockedInPool
      : pool;
  const chosenSkill =
    pickFrom[Math.floor(rng() * pickFrom.length)] ?? UNIQUE_SKILLS[0];
  const isDuplicate = Boolean(unlockedSkills[chosenSkill.id]);
  const fragmentsGained = isDuplicate
    ? RARITY_META[chosenSkill.rarity].duplicateFragments
    : 0;

  return {
    skill: chosenSkill,
    rarity: chosenSkill.rarity,
    isDuplicate,
    fragmentsGained,
  };
}
