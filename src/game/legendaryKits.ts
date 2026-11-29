export type LegendaryUltimateFxKind =
  | 'shadow_army'
  | 'dragon_breath'
  | 'ice_storm'
  | 'fire_tornado'
  | 'hell_chains'
  | 'holy_judgment'
  | 'soul_reaper'
  | 'storm_god'
  | 'phoenix_rise'
  | 'void_eclipse';

export interface LegendaryActiveSkillSpec {
  name: string;
  dmgPct: number; // e.g., 3.5 = 350%
  cooldownMs: number;
  color: string;
  secondaryColor: string;
  icon: string;
  summary: string;
  description: string;
  freezeMs?: number;
  stunMs?: number;
  slowMs?: number;
  burnMs?: number;
  healPct?: number;
  shieldHp?: number;
  lifestealPct?: number;
  ignoreDefPct?: number;
  speedBoostPct?: number;
  speedBoostMs?: number;
}

export interface LegendaryUltimateSpec {
  name: string;
  subLabel: string;
  fxKind: LegendaryUltimateFxKind;
  dmgPct: number; // e.g., 8.0 = 800%
  cooldownMs: number;
  durationMs: number;
  color: string;
  secondaryColor: string;
  summary: string;
  description: string;
  freezeMs?: number;
  stunMs?: number;
  slowMs?: number;
  burnMs?: number;
  healPct?: number;
  shieldHp?: number;
  lifestealPct?: number;
  ignoreDefPct?: number;
  speedBoostPct?: number;
  speedBoostMs?: number;
}

export interface LegendaryHeroKit {
  heroId: string;
  heroName: string;
  orderRank: number;
  themeColor: string;
  accentColor: string;
  activeSkill: LegendaryActiveSkillSpec;
  ultimate: LegendaryUltimateSpec;
}

export const EXCLUSIVE_LEGENDARY_KITS: LegendaryHeroKit[] = [
  {
    heroId: 'shadow-king',
    heroName: 'Shadow King',
    orderRank: 1,
    themeColor: '#ef233c',
    accentColor: '#fda4af',
    activeSkill: {
      name: 'Shadow Strike',
      dmgPct: 3.5,
      cooldownMs: 5500,
      color: '#ef233c',
      secondaryColor: '#ffe4e6',
      icon: '⚔',
      summary: '350% ATK · 5.5s CD · Shadow Cleave',
      description:
        'Lunges forward in an eclipse blur, unleashing twin crimson shadow-waves across nearby foes.',
      ignoreDefPct: 0.2,
    },
    ultimate: {
      name: "King's Wrath",
      subLabel: 'Shadow Army',
      fxKind: 'shadow_army',
      dmgPct: 8.0,
      cooldownMs: 11500,
      durationMs: 1750,
      color: '#ef233c',
      secondaryColor: '#f8fafc',
      summary: '800% ATK · Shadow Army · 11.5s CD',
      description:
        'Commands an unstoppable Shadow Army of spectral knights that dash across the battlefield, cutting down all enemies.',
      ignoreDefPct: 0.3,
      stunMs: 1200,
    },
  },
  {
    heroId: 'dragon-slayer',
    heroName: 'Dragon Slayer',
    orderRank: 2,
    themeColor: '#f97316',
    accentColor: '#fde047',
    activeSkill: {
      name: 'Dragon Slash',
      dmgPct: 3.2,
      cooldownMs: 5000,
      color: '#f97316',
      secondaryColor: '#fef08a',
      icon: '➤',
      summary: '320% ATK · 5.0s CD · Piercing Wyrm Arc',
      description:
        'Drives a dragon-forged lance forward in a blazing spiral arc that pierces armor and burns targets.',
      burnMs: 2400,
      ignoreDefPct: 0.2,
    },
    ultimate: {
      name: 'Dragon Fury',
      subLabel: 'Dragon Breath',
      fxKind: 'dragon_breath',
      dmgPct: 7.5,
      cooldownMs: 11000,
      durationMs: 1700,
      color: '#f97316',
      secondaryColor: '#fef08a',
      summary: '750% ATK · Dragon Breath · 11.0s CD',
      description:
        'Summons an elder wyrm spirit above the knight, unleashing scorching Dragon Breath and volcanic shockwaves.',
      burnMs: 3600,
      stunMs: 1000,
    },
  },
  {
    heroId: 'ice-reaper',
    heroName: 'Ice Reaper',
    orderRank: 3,
    themeColor: '#38bdf8',
    accentColor: '#e0f2fe',
    activeSkill: {
      name: 'Frost Strike',
      dmgPct: 3.3,
      cooldownMs: 5500,
      color: '#38bdf8',
      secondaryColor: '#e0f2fe',
      icon: '❄',
      summary: '330% ATK · 5.5s CD · 2.0s Freeze',
      description:
        'Sweeps a glacial crescent scythe that shatters defenses and freezes enemies solid for 2.0s.',
      freezeMs: 2000,
    },
    ultimate: {
      name: 'Blizzard End',
      subLabel: 'Ice Storm',
      fxKind: 'ice_storm',
      dmgPct: 7.0,
      cooldownMs: 10500,
      durationMs: 1900,
      color: '#38bdf8',
      secondaryColor: '#f0f9ff',
      summary: '700% ATK · Ice Storm · 10.5s CD',
      description:
        'Drops a relentless Ice Storm of razor-sharp glacier shards across the arena, locking foes in deep permafrost.',
      freezeMs: 3000,
      slowMs: 3800,
    },
  },
  {
    heroId: 'flame-warrior',
    heroName: 'Flame Warrior',
    orderRank: 4,
    themeColor: '#ff6a1a',
    accentColor: '#fde047',
    activeSkill: {
      name: 'Fire Slash',
      dmgPct: 3.4,
      cooldownMs: 5200,
      color: '#ff6a1a',
      secondaryColor: '#fde047',
      icon: '🔥',
      summary: '340% ATK · 5.2s CD · Flame Wave + Burn',
      description:
        'Cleaves with his molten greatsword, launching a roaring fire wave that ignites survivors.',
      burnMs: 2800,
    },
    ultimate: {
      name: 'Inferno Blast',
      subLabel: 'Fire Tornado',
      fxKind: 'fire_tornado',
      dmgPct: 7.8,
      cooldownMs: 11000,
      durationMs: 1850,
      color: '#ff551a',
      secondaryColor: '#fef08a',
      summary: '780% ATK · Fire Tornado · 11.0s CD',
      description:
        'Erupts a towering Fire Tornado that sweeps across the bridge, dragging and incinerating shadow forces.',
      burnMs: 4000,
    },
  },
  {
    heroId: 'demon-hunter',
    heroName: 'Demon Hunter',
    orderRank: 5,
    themeColor: '#e11d48',
    accentColor: '#fda4af',
    activeSkill: {
      name: 'Demon Cut',
      dmgPct: 3.6,
      cooldownMs: 4800,
      color: '#e11d48',
      secondaryColor: '#fecdd3',
      icon: '✶',
      summary: '360% ATK · 4.8s CD · Cross Dash + Stun',
      description:
        'Flashes through enemies in an X-cross twinblade cut, staggering targets and shredding light armor.',
      stunMs: 1000,
    },
    ultimate: {
      name: 'Hell Chain',
      subLabel: 'Demon Chains',
      fxKind: 'hell_chains',
      dmgPct: 8.5,
      cooldownMs: 12000,
      durationMs: 1700,
      color: '#e11d48',
      secondaryColor: '#ffe4e6',
      summary: '850% ATK · Demon Chains · 12.0s CD',
      description:
        'Erupts barbed Demon Chains across the battlefield that bind every enemy in range before detonating in crimson fury.',
      stunMs: 2200,
      ignoreDefPct: 0.25,
    },
  },
  {
    heroId: 'holy-knight',
    heroName: 'Holy Knight',
    orderRank: 6,
    themeColor: '#f59e0b',
    accentColor: '#fef3c7',
    activeSkill: {
      name: 'Divine Strike',
      dmgPct: 3.3,
      cooldownMs: 5800,
      color: '#f59e0b',
      secondaryColor: '#fef3c7',
      icon: '☀',
      summary: '330% ATK · 5.8s CD · +12% Heal & Shield',
      description:
        'Smashes the ground with radiant sunfire steel, restoring 12% Max HP and raising a sacred barrier.',
      healPct: 0.12,
      shieldHp: 240,
      stunMs: 900,
    },
    ultimate: {
      name: 'Holy Judgment',
      subLabel: 'Divine Light',
      fxKind: 'holy_judgment',
      dmgPct: 8.0,
      cooldownMs: 11500,
      durationMs: 1750,
      color: '#fbbf24',
      secondaryColor: '#ffffff',
      summary: '800% ATK · Divine Light · 11.5s CD',
      description:
        'Calls down towering pillars of Divine Light to obliterate shadow beasts while restoring 18% HP and a holy shield.',
      healPct: 0.18,
      shieldHp: 380,
      stunMs: 1600,
    },
  },
  {
    heroId: 'death-knight',
    heroName: 'Death Knight',
    orderRank: 7,
    themeColor: '#a855f7',
    accentColor: '#e9d5ff',
    activeSkill: {
      name: 'Death Slash',
      dmgPct: 3.4,
      cooldownMs: 5500,
      color: '#a855f7',
      secondaryColor: '#f3e8ff',
      icon: '💀',
      summary: '340% ATK · 5.5s CD · Soul Lifesteal',
      description:
        'Cleaves with a necrotic runeblade, draining life essence on every hit and slowing survivors.',
      lifestealPct: 0.14,
      slowMs: 2200,
    },
    ultimate: {
      name: 'Soul Reaper',
      subLabel: 'Death Aura',
      fxKind: 'soul_reaper',
      dmgPct: 7.8,
      cooldownMs: 11000,
      durationMs: 1850,
      color: '#9333ea',
      secondaryColor: '#e9d5ff',
      summary: '780% ATK · Death Aura · 11.0s CD',
      description:
        'Expands an overwhelming Death Aura that harvests enemy souls across the arena, healing 15% of all damage dealt.',
      lifestealPct: 0.16,
      slowMs: 3400,
    },
  },
  {
    heroId: 'thunder-lord',
    heroName: 'Thunder Lord',
    orderRank: 8,
    themeColor: '#38bdf8',
    accentColor: '#fef08a',
    activeSkill: {
      name: 'Thunder Strike',
      dmgPct: 3.5,
      cooldownMs: 5200,
      color: '#38bdf8',
      secondaryColor: '#fef08a',
      icon: '⚡',
      summary: '350% ATK · 5.2s CD · Chain Arc + 1.4s Stun',
      description:
        'Calls down high-voltage lightning that arcs between nearby foes and stuns them for 1.4s.',
      stunMs: 1400,
    },
    ultimate: {
      name: 'Storm God',
      subLabel: 'Thunder Storm',
      fxKind: 'storm_god',
      dmgPct: 8.2,
      cooldownMs: 11500,
      durationMs: 1800,
      color: '#60a5fa',
      secondaryColor: '#fef08a',
      summary: '820% ATK · Thunder Storm · 11.5s CD',
      description:
        'Unleashes a cataclysmic Thunder Storm of relentless skyfall bolts and electrified ground arcs.',
      stunMs: 2200,
    },
  },
  {
    heroId: 'phoenix-knight',
    heroName: 'Phoenix Knight',
    orderRank: 9,
    themeColor: '#fb7185',
    accentColor: '#fde047',
    activeSkill: {
      name: 'Phoenix Slash',
      dmgPct: 3.4,
      cooldownMs: 5000,
      color: '#fb923c',
      secondaryColor: '#fef08a',
      icon: '🪽',
      summary: '340% ATK · 5.0s CD · Burn +25% Speed',
      description:
        'Slices forward with blazing solar wings, scorching enemies while surging forward with +25% speed.',
      burnMs: 2600,
      speedBoostPct: 25,
      speedBoostMs: 3200,
    },
    ultimate: {
      name: 'Phoenix Rise',
      subLabel: 'Flame Wings',
      fxKind: 'phoenix_rise',
      dmgPct: 8.0,
      cooldownMs: 11500,
      durationMs: 1750,
      color: '#ff5c1c',
      secondaryColor: '#fef08a',
      summary: '800% ATK · Flame Wings · +20% Heal',
      description:
        'Ascends on colossal Flame Wings of rebirth, scorching the battlefield and restoring 20% Max HP.',
      burnMs: 3600,
      healPct: 0.2,
      speedBoostPct: 32,
      speedBoostMs: 4200,
    },
  },
  {
    heroId: 'void-warrior',
    heroName: 'Void Warrior',
    orderRank: 10,
    themeColor: '#c084fc',
    accentColor: '#f5d0fe',
    activeSkill: {
      name: 'Void Strike',
      dmgPct: 3.5,
      cooldownMs: 5400,
      color: '#a855f7',
      secondaryColor: '#f5d0fe',
      icon: '✦',
      summary: '350% ATK · 5.4s CD · 45% Armor Ignore',
      description:
        'Carves an unstable spatial rift slash that ignores 45% enemy defense and distorts movement.',
      ignoreDefPct: 0.45,
      slowMs: 2000,
    },
    ultimate: {
      name: 'Void Eclipse',
      subLabel: 'Void Explosion',
      fxKind: 'void_eclipse',
      dmgPct: 8.5,
      cooldownMs: 12000,
      durationMs: 1850,
      color: '#c084fc',
      secondaryColor: '#f5d0fe',
      summary: '850% ATK · Void Explosion · 60% Pierce',
      description:
        'Opens a collapsing black-hole singularity that drags enemies inward before detonating in a massive Void Explosion.',
      ignoreDefPct: 0.6,
      stunMs: 1800,
      slowMs: 3000,
    },
  },
];

export const EXCLUSIVE_LEGENDARY_HERO_IDS: string[] = EXCLUSIVE_LEGENDARY_KITS.map(
  (k) => k.heroId
);

export const LEGENDARY_KITS_BY_HERO_ID: Record<string, LegendaryHeroKit> =
  Object.fromEntries(EXCLUSIVE_LEGENDARY_KITS.map((k) => [k.heroId, k]));

export function getLegendaryHeroKit(
  heroId: string | null | undefined
): LegendaryHeroKit | null {
  if (!heroId) return null;
  return LEGENDARY_KITS_BY_HERO_ID[heroId] ?? null;
}

export function isExclusiveLegendaryHero(
  heroId: string | null | undefined
): boolean {
  return Boolean(getLegendaryHeroKit(heroId));
}
