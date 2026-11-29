import { RosterHeroDef, findRosterHeroById } from './characterRoster';
import { CustomOptionDef, HeroEquippedCustom, getCustomOptionDef } from './customization';
import { WeaponKind } from './types';

const _rosterHeroCache = new Map<string, RosterHeroDef | undefined>();
function getCachedRosterHero(heroId: string | undefined): RosterHeroDef | undefined {
  if (!heroId) return undefined;
  if (_rosterHeroCache.has(heroId)) return _rosterHeroCache.get(heroId);
  const found = findRosterHeroById(heroId);
  _rosterHeroCache.set(heroId, found);
  return found;
}

const _customOptionCache = new Map<string, CustomOptionDef | undefined>();
function getCachedCustomOption(id: string | null | undefined): CustomOptionDef | undefined {
  if (!id) return undefined;
  if (_customOptionCache.has(id)) return _customOptionCache.get(id);
  const found = getCustomOptionDef(id) ?? undefined;
  _customOptionCache.set(id, found);
  return found;
}

export type ElementKey = 'void' | 'inferno' | 'frost' | 'blood' | 'jade' | 'solar';

export interface ShadowElement {
  key: ElementKey;
  name: string;
  c1: string;
  c2: string;
  sky: [string, string];
}

export const SHADOW_ELEMENTS: Record<ElementKey, ShadowElement> = {
  void: {
    key: 'void',
    name: 'Void',
    c1: '#a855f7',
    c2: '#f5d0fe',
    sky: ['#17121f', '#463c5c'],
  },
  inferno: {
    key: 'inferno',
    name: 'Inferno',
    c1: '#ff7a18',
    c2: '#ffe8a3',
    sky: ['#1f1410', '#7a5a46'],
  },
  frost: {
    key: 'frost',
    name: 'Frost',
    c1: '#38bdf8',
    c2: '#e0f7ff',
    sky: ['#0d1420', '#3c4e66'],
  },
  blood: {
    key: 'blood',
    name: 'Blood',
    c1: '#ef233c',
    c2: '#ffc2ca',
    sky: ['#160b0d', '#41282c'],
  },
  jade: {
    key: 'jade',
    name: 'Jade',
    c1: '#2dd4bf',
    c2: '#d5fff8',
    sky: ['#101a18', '#5a6e66'],
  },
  solar: {
    key: 'solar',
    name: 'Solar',
    c1: '#facc15',
    c2: '#fff8d6',
    sky: ['#1f1a10', '#7c7058'],
  },
};

export const ELEMENT_KEYS: ElementKey[] = ['void', 'inferno', 'frost', 'blood', 'jade', 'solar'];

export const ENEMY_ELEMENT: ShadowElement = {
  key: 'blood',
  name: 'Crimson',
  c1: '#ff2d2d',
  c2: '#ffd2d2',
  sky: ['#160b0d', '#41282c'],
};

const HERO_ELEMENT_MAP: Record<string, ElementKey> = {
  'void-reaper': 'void',
  'blood-fist': 'blood',
  'sun-monk': 'solar',
  'frost-gunner': 'frost',
  'jade-samurai': 'jade',
  'fire-knight': 'inferno',
  'ice-ninja': 'frost',
  'thunder-king': 'solar',
  'dragon-warrior': 'jade',
  'shadow-knight': 'blood',
  'flame-warrior': 'inferno',
  'ice-reaper': 'frost',
  'thunder-lord': 'solar',
  'demon-hunter': 'blood',
  'holy-knight': 'solar',
  'blood-reaper': 'blood',
  'dark-assassin': 'void',
  'dragon-slayer': 'jade',
  'soul-guardian': 'frost',
  'phantom-king': 'void',
  'venom-blade': 'jade',
  'death-bringer': 'blood',
  'storm-hunter': 'frost',
  'crimson-samurai': 'blood',
  'void-walker': 'void',
  'hell-guardian': 'inferno',
  'moon-warrior': 'void',
  'ancient-titan': 'solar',
  'dark-emperor': 'blood',
  'iron-vanguard': 'solar',
  'ashen-berserker': 'inferno',
  'frost-warden': 'frost',
  'crimson-lancer': 'blood',
  'jade-blademaster': 'jade',
  'plague-stalker': 'jade',
  'gale-ronin': 'frost',
  'obsidian-executioner': 'void',
  'solaris-paladin': 'solar',
  'dusk-valkyrie': 'void',
  'abyssal-sovereign': 'void',
  'celestial-valkyrie': 'solar',
  'eclipse-archon': 'void',
  'chronos-reaper': 'frost',
  'inferno-overlord': 'inferno',
  'astral-seraph': 'solar',
  'apocalypse-titan': 'inferno',
  'astral-dragonlord': 'jade',
  'void-archmage': 'void',
  'oblivion-emperor': 'blood',
  'shadow-king': 'blood',
  'death-knight': 'void',
  'phoenix-knight': 'inferno',
  'void-warrior': 'void',
};

export function getElementForHero(heroId: string): ElementKey {
  return HERO_ELEMENT_MAP[heroId] ?? 'void';
}

export const TAU = Math.PI * 2;
export const SF_SCALE = 27;

export function hexA(hex: string, a: number): string {
  const clean = hex.startsWith('#') ? hex.slice(1) : hex;
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r},${g},${b},${a})`;
  }
  const r = parseInt(clean.slice(0, 2), 16) || 0;
  const g = parseInt(clean.slice(2, 4), 16) || 0;
  const b = parseInt(clean.slice(4, 6), 16) || 0;
  return `rgba(${r},${g},${b},${a})`;
}

export interface Pose {
  lean: number;
  head: number;
  uaR: number;
  faR: number;
  uaL: number;
  faL: number;
  thR: number;
  shR: number;
  thL: number;
  shL: number;
  sw: number;
}

const POSE_KEYS: ReadonlyArray<keyof Pose> = [
  'lean',
  'head',
  'uaR',
  'faR',
  'uaL',
  'faL',
  'thR',
  'shR',
  'thL',
  'shL',
  'sw',
];

export function wrapA(a: number): number {
  let out = (a + Math.PI) % TAU;
  if (out < 0) out += TAU;
  return out - Math.PI;
}

export function angLerp(a: number, b: number, k: number): number {
  return a + wrapA(b - a) * k;
}

export function easeOutCubic(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - c, 3);
}

export function poseLerp(a: Pose, b: Pose, k: number, long = false): Pose {
  const o = { ...a };
  for (const q of POSE_KEYS) {
    o[q] = long ? a[q] + (b[q] - a[q]) * k : angLerp(a[q], b[q], k);
  }
  return o;
}

export function normPose(p: Pose): void {
  for (const q of POSE_KEYS) {
    p[q] = wrapA(p[q]);
  }
}

export type ShadowRendererWeapon = WeaponKind | 'none';

const HERO_WEAPON_MAP: Record<string, WeaponKind> = {
  'blood-fist': 'fist',
  'void-reaper': 'scythe',
  'sun-monk': 'staff',
  'frost-gunner': 'gun',
  'jade-samurai': 'blade',
  'fire-knight': 'sword',
  'ice-ninja': 'daggers',
  'thunder-king': 'hammer',
  'dragon-warrior': 'spear',
  'shadow-knight': 'sword',
  'flame-warrior': 'sword',
  'ice-reaper': 'scythe',
  'thunder-lord': 'sword',
  'demon-hunter': 'daggers',
  'holy-knight': 'sword',
  'blood-reaper': 'scythe',
  'dark-assassin': 'daggers',
  'dragon-slayer': 'spear',
  'soul-guardian': 'staff',
  'phantom-king': 'staff',
  'venom-blade': 'daggers',
  'death-bringer': 'sword',
  'storm-hunter': 'spear',
  'crimson-samurai': 'blade',
  'void-walker': 'blade',
  'hell-guardian': 'spear',
  'moon-warrior': 'scythe',
  'ancient-titan': 'hammer',
  'dark-emperor': 'sword',
  'iron-vanguard': 'sword',
  'ashen-berserker': 'axe',
  'frost-warden': 'hammer',
  'crimson-lancer': 'spear',
  'jade-blademaster': 'blade',
  'plague-stalker': 'daggers',
  'gale-ronin': 'blade',
  'obsidian-executioner': 'axe',
  'solaris-paladin': 'sword',
  'dusk-valkyrie': 'spear',
  'abyssal-sovereign': 'sword',
  'celestial-valkyrie': 'spear',
  'eclipse-archon': 'scythe',
  'chronos-reaper': 'scythe',
  'inferno-overlord': 'axe',
  'astral-seraph': 'blade',
  'apocalypse-titan': 'hammer',
  'astral-dragonlord': 'spear',
  'void-archmage': 'staff',
  'oblivion-emperor': 'sword',
  'shadow-king': 'sword',
  'death-knight': 'sword',
  'phoenix-knight': 'sword',
  'void-warrior': 'blade',
};

export function getShadowWeaponForHero(heroId: string): WeaponKind {
  return HERO_WEAPON_MAP[heroId] ?? 'sword';
}

export function P_idle(t: number): Pose {
  const b = Math.sin(t * 3) * 0.04;
  return {
    lean: 0.12 + b,
    head: -0.05,
    uaR: 0.35,
    faR: 1.1,
    uaL: -0.25,
    faL: 0.35,
    thR: 0.42,
    shR: 0.05,
    thL: -0.38,
    shL: -0.3,
    sw: 2.2 + b,
  };
}

export function idlePose(
  t: number,
  weapon: ShadowRendererWeapon = 'sword',
  heroId?: string
): Pose {
  const b = Math.sin(t * 3) * 0.04;
  const p = P_idle(t);
  let out = p;
  if (weapon === 'fist') {
    out = { ...p, uaR: 0.95 + b, faR: 2.5, uaL: 0.45, faL: 2.2 };
  } else if (weapon === 'scythe') {
    out = { ...p, uaR: 0.55, faR: 1.9, sw: 2.75 };
  } else if (weapon === 'staff') {
    out = { ...p, uaR: 0.52, faR: 1.78, uaL: -0.1, faL: 0.75, sw: 2.65 };
  } else if (weapon === 'gun') {
    out = { ...p, uaR: 0.48, faR: 1.56, uaL: 0.12, faL: 1.48, sw: 1.57 };
  } else if (weapon === 'blade') {
    out = { ...p, uaR: 0.36, faR: 1.22, sw: 2.32 + b };
  } else if (weapon === 'daggers') {
    out = { ...p, uaR: 0.68, faR: 1.95, uaL: -0.45, faL: 0.95, sw: 2.35 };
  } else if (weapon === 'hammer') {
    out = { ...p, uaR: 0.48, faR: 1.68, sw: 2.48 + b };
  } else if (weapon === 'axe') {
    out = { ...p, uaR: 0.46, faR: 1.58, sw: 2.45 + b };
  } else if (weapon === 'spear') {
    out = { ...p, uaR: 0.44, faR: 1.65, uaL: -0.15, faL: 0.8, sw: 2.52 + b };
  }

  if (heroId === 'dark-emperor' || heroId === 'holy-knight' || heroId === 'phantom-king') {
    return {
      ...out,
      lean: 0.03 + b * 0.6,
      head: -0.02,
      thR: 0.34,
      thL: -0.3,
    };
  }
  if (
    heroId === 'dark-assassin' ||
    heroId === 'demon-hunter' ||
    heroId === 'venom-blade' ||
    heroId === 'moon-warrior'
  ) {
    return {
      ...out,
      lean: 0.24 + b,
      head: -0.14,
      thR: 0.56,
      shR: 0.12,
      thL: -0.5,
      shL: -0.45,
    };
  }
  if (heroId === 'ancient-titan' || heroId === 'hell-guardian') {
    return {
      ...out,
      lean: 0.16 + b * 0.5,
      thR: 0.52,
      thL: -0.48,
      uaL: -0.35,
      faL: 0.55,
    };
  }
  if (heroId === 'dragon-slayer' || heroId === 'storm-hunter') {
    return {
      ...out,
      lean: 0.18 + b * 0.7,
      sw: out.sw - 0.18,
    };
  }
  return out;
}

export function P_walk(p: number): Pose {
  const s = Math.sin(p);
  const c = Math.cos(p);
  return {
    lean: 0.2,
    head: -0.1,
    uaR: 0.24 - 0.28 * s,
    faR: 0.95 - 0.15 * s,
    uaL: 0.36 * s - 0.1,
    faL: 0.45 + 0.35 * Math.max(0, s),
    thR: 0.52 * s,
    shR: 0.52 * s - 0.28 - 0.28 * Math.max(0, c),
    thL: -0.52 * s,
    shL: -0.52 * s - 0.28 - 0.28 * Math.max(0, -c),
    sw: 2.05 + 0.12 * s,
  };
}

export function P_run(p: number): Pose {
  const s = Math.sin(p);
  const c = Math.cos(p);
  return {
    lean: 0.42,
    head: -0.25,
    uaR: -0.5 - 0.25 * s,
    faR: -0.1,
    uaL: 0.7 * s,
    faL: 0.7 * s + 0.9,
    thR: 0.85 * s,
    shR: 0.85 * s - 0.55 - 0.55 * Math.max(0, c),
    thL: -0.85 * s,
    shL: -0.85 * s - 0.55 - 0.55 * Math.max(0, -c),
    sw: -1.75,
  };
}

export function P_air(vy: number): Pose {
  return vy < 0
    ? {
        lean: 0.2,
        head: -0.1,
        uaR: -0.9,
        faR: -0.4,
        uaL: -1.6,
        faL: -1.2,
        thR: 1.1,
        shR: 0.1,
        thL: 0.3,
        shL: -0.9,
        sw: -2.2,
      }
    : {
        lean: 0.2,
        head: -0.1,
        uaR: 0.2,
        faR: 0.9,
        uaL: -0.6,
        faL: -0.1,
        thR: 0.9,
        shR: 0.3,
        thL: 0.1,
        shL: -0.5,
        sw: 2.4,
      };
}

export const P_DASH: Pose = {
  lean: 0.75,
  head: -0.5,
  uaR: -0.9,
  faR: -1.3,
  uaL: -1.2,
  faL: -1,
  thR: 1.2,
  shR: 0.3,
  thL: -0.6,
  shL: -1,
  sw: -1.65,
};

export const P_CAST: Pose = {
  lean: 0.05,
  head: -0.05,
  uaR: 1.55,
  faR: 1.6,
  uaL: 1.2,
  faL: 1.5,
  thR: 0.6,
  shR: 0.1,
  thL: -0.55,
  shL: -0.4,
  sw: 2.9,
};

export const P_RAISE: Pose = {
  lean: -0.15,
  head: -0.4,
  uaR: -3,
  faR: -3.1,
  uaL: -0.4,
  faL: 0.2,
  thR: 0.45,
  shR: 0.1,
  thL: -0.4,
  shL: -0.3,
  sw: 3.1,
};

export interface ComboAttackDef {
  dur: number;
  lunge: number;
  big?: boolean;
  wave?: boolean;
  wind: Pose;
  strike: Pose;
}

export const COMBO_DEFS: ComboAttackDef[] = [
  {
    dur: 0.36,
    lunge: 8,
    wind: {
      lean: -0.05,
      head: -0.1,
      uaR: -2.5,
      faR: -2.9,
      uaL: 0.5,
      faL: 1.2,
      thR: 0.5,
      shR: 0.1,
      thL: -0.45,
      shL: -0.35,
      sw: -2.7,
    },
    strike: {
      lean: 0.45,
      head: -0.2,
      uaR: -4.7,
      faR: -4.95,
      uaL: -0.6,
      faL: -0.2,
      thR: 0.9,
      shR: 0.15,
      thL: -0.6,
      shL: -0.5,
      sw: -5.15,
    },
  },
  {
    dur: 0.34,
    lunge: 5,
    wind: {
      lean: 0.35,
      head: -0.2,
      uaR: 0.4,
      faR: 0.6,
      uaL: -0.5,
      faL: 0.2,
      thR: 0.7,
      shR: 0.1,
      thL: -0.5,
      shL: -0.6,
      sw: 0.5,
    },
    strike: {
      lean: -0.1,
      head: -0.3,
      uaR: 2.7,
      faR: 2.9,
      uaL: -0.8,
      faL: -0.4,
      thR: 0.4,
      shR: 0.1,
      thL: -0.3,
      shL: -0.3,
      sw: 3.2,
    },
  },
  {
    dur: 0.5,
    lunge: 16,
    big: true,
    wind: {
      lean: -0.1,
      head: 0,
      uaR: -1.1,
      faR: -1.5,
      uaL: 0.8,
      faL: 1.4,
      thR: 0.6,
      shR: 0.3,
      thL: -0.5,
      shL: -0.9,
      sw: -1.7,
    },
    strike: {
      lean: 0.6,
      head: -0.3,
      uaR: 1.5,
      faR: 1.6,
      uaL: -1.3,
      faL: -1.1,
      thR: 1.25,
      shR: 0.25,
      thL: -0.85,
      shL: -0.5,
      sw: 1.65,
    },
  },
];

export const SK_WAVE: ComboAttackDef = {
  ...COMBO_DEFS[0],
  dur: 0.42,
  lunge: 4,
  wave: true,
};

const _comboDefCache = new Map<string, ComboAttackDef>();

export function getComboDef(
  weapon: ShadowRendererWeapon,
  comboIdx: number
): ComboAttackDef {
  const idx = comboIdx % COMBO_DEFS.length;
  const key = `${weapon}:${idx}`;
  const cached = _comboDefCache.get(key);
  if (cached) return cached;

  const base = COMBO_DEFS[idx];
  let res: ComboAttackDef = base;
  if (weapon === 'daggers' || weapon === 'blade') {
    res = {
      ...base,
      dur: base.dur * 0.84,
      lunge: base.lunge + 3,
    };
  } else if (weapon === 'hammer') {
    res = {
      ...base,
      dur: base.dur * 1.18,
      lunge: idx === 2 ? 18 : base.lunge + 1,
      big: idx === 2 || idx === 1,
    };
  } else if (weapon === 'spear') {
    if (idx === 0 || idx === 2) {
      res = {
        ...base,
        dur: base.dur * 0.92,
        lunge: base.lunge + 6,
        wind: {
          ...base.wind,
          lean: -0.08,
          uaR: -0.95,
          faR: 0.85,
          sw: 1.56,
        },
        strike: {
          ...base.strike,
          lean: 0.55,
          uaR: 1.52,
          faR: 1.56,
          sw: 1.57,
        },
      };
    } else {
      res = { ...base, lunge: base.lunge + 4 };
    }
  } else if (weapon === 'gun') {
    res = {
      ...base,
      dur: idx === 2 ? 0.36 : 0.27,
      lunge: idx === 2 ? -2 : 0,
      wind: {
        ...base.wind,
        lean: 0.08,
        uaR: 0.52,
        faR: 1.56,
        uaL: 0.22,
        faL: 1.52,
        sw: 1.57,
      },
      strike: {
        ...base.strike,
        lean: -0.04,
        uaR: 0.64,
        faR: 1.54,
        uaL: 0.32,
        faL: 1.5,
        sw: 1.54,
      },
    };
  } else if (weapon === 'fist') {
    res = {
      ...base,
      dur: base.dur * 0.86,
      lunge: base.lunge + 4,
    };
  } else if (weapon === 'scythe') {
    res = {
      ...base,
      dur: base.dur * 1.06,
      lunge: base.lunge + 2,
    };
  } else if (weapon === 'axe') {
    res = {
      ...base,
      dur: base.dur * 1.12,
      lunge: idx === 2 ? 17 : base.lunge + 2,
      big: idx === 2 || idx === 1,
    };
  }

  _comboDefCache.set(key, res);
  return res;
}

export const E_WINDUP: Pose = {
  lean: -0.2,
  head: -0.1,
  uaR: -2.6,
  faR: -3,
  uaL: -2.3,
  faL: -2.8,
  thR: 0.5,
  shR: 0.1,
  thL: -0.4,
  shL: -0.3,
  sw: 0,
};

export const E_STRIKE: Pose = {
  lean: 0.55,
  head: -0.3,
  uaR: -4.9,
  faR: -5,
  uaL: -4.7,
  faL: -4.9,
  thR: 0.9,
  shR: 0.1,
  thL: -0.6,
  shL: -0.4,
  sw: 0,
};

export const E_HURT: Pose = {
  lean: -0.45,
  head: 0.3,
  uaR: -0.6,
  faR: -0.2,
  uaL: -0.9,
  faL: -0.5,
  thR: 0.3,
  shR: 0.1,
  thL: -0.4,
  shL: -0.2,
  sw: 0,
};

export const LEN = {
  th: 1.05,
  sh: 1.05,
  to: 1.35,
  ua: 0.85,
  fa: 0.8,
  sw: 2.1,
};

export type FighterState =
  | 'idle'
  | 'run'
  | 'air'
  | 'attack'
  | 'dash'
  | 'cast'
  | 'volley'
  | 'spin'
  | 'walk'
  | 'atk'
  | 'hurt'
  | 'dead';

export interface ScarfNode {
  x: number;
  y: number;
  px: number;
  py: number;
}

export interface FighterSnapshot {
  x: number;
  y: number;
  f: 1 | -1;
  scale: number;
  t: number;
  pose: Pose;
  el: ShadowElement;
  heroId?: string;
  custom?: HeroEquippedCustom | null;
  weapon?: ShadowRendererWeapon;
  horns?: boolean;
  noSword?: boolean;
  flash?: number;
  alpha?: number;
  scarf?: ScarfNode[] | null;
  cape?: ScarfNode[] | null;
  bodyColor?: string;
  weaponGlowColor?: string | null;
}

export class FighterRig {
  public x = 0;
  public y = 420;
  public vx = 0;
  public vy = 0;
  public f: 1 | -1 = 1;
  public state: FighterState = 'idle';
  public st = 0;
  public t = 0;
  public scale = 1;
  public ground = true;
  public flash = 0;
  public alpha = 1;
  public pose: Pose = P_idle(0);
  public startPose: Pose = P_idle(0);
  public el: ShadowElement = SHADOW_ELEMENTS.void;
  public heroId?: string;
  public custom?: HeroEquippedCustom | null = null;
  public weapon: ShadowRendererWeapon = 'sword';
  public scarf: ScarfNode[] | null = null;
  public cape: ScarfNode[] | null = null;
  public horns = false;
  public noSword = false;
  public struck = false;
  public dj = false;
  public combo = 0;
  public sk: ComboAttackDef | null = null;
  public beamOn = false;
  public spawned = 0;
  public tick = 0;
  public gt = 0;
  public blast = false;
  public bodyColor?: string;
  public weaponGlowColor?: string | null;

  constructor(opts: Partial<FighterRig> & { hasScarf?: boolean; hasCape?: boolean } = {}) {
    const { hasScarf, hasCape, ...rest } = opts;
    Object.assign(this, rest);
    if (this.noSword && rest.weapon === undefined) {
      this.weapon = 'none';
    }
    this.startPose = { ...this.pose };
    if (hasScarf || opts.scarf) {
      this.scarf = Array.from({ length: 7 }, () => ({
        x: this.x,
        y: this.y - SF_SCALE * 3,
        px: this.x,
        py: this.y - SF_SCALE * 3,
      }));
    }
    if (hasCape || hasScarf || opts.cape) {
      this.cape = Array.from({ length: 8 }, () => ({
        x: this.x,
        y: this.y - SF_SCALE * 2.5,
        px: this.x,
        py: this.y - SF_SCALE * 2.5,
      }));
    }
  }

  public set(s: FighterState): void {
    this.state = s;
    this.st = 0;
    this.startPose = { ...this.pose };
    this.struck = false;
  }

  public phys(dt: number, groundY: number, scalePx = SF_SCALE): void {
    this.vy += scalePx * 55 * dt;
    this.y += this.vy * dt;
    this.x += this.vx * dt;
    if (this.y >= groundY) {
      this.y = groundY;
      this.vy = 0;
      this.ground = true;
    } else {
      this.ground = false;
    }
  }

  public blend(tg: Pose, dt: number, sp = 18): void {
    const k = 1 - Math.exp(-dt * sp);
    for (const q of POSE_KEYS) {
      this.pose[q] = angLerp(this.pose[q], tg[q], k);
    }
  }
}

export type Pt2 = [number, number];

export interface FighterJoints {
  hip: Pt2;
  neck: Pt2;
  sh: Pt2;
  head: Pt2;
  kR: Pt2;
  fR: Pt2;
  kL: Pt2;
  fL: Pt2;
  eR: Pt2;
  hR: Pt2;
  eL: Pt2;
  hL: Pt2;
  tip: Pt2;
  s: number;
}

export function joints(c: FighterSnapshot, scalePx = SF_SCALE): FighterJoints {
  const p = c.pose;
  const s = scalePx * (c.scale || 1);
  const f = c.f;
  const d = (a: number, l: number): Pt2 => [Math.sin(a) * f * l * s, Math.cos(a) * l * s];
  const add = (a: Pt2, b: Pt2): Pt2 => [a[0] + b[0], a[1] + b[1]];
  const legH =
    Math.max(
      Math.cos(p.thR) * LEN.th + Math.cos(p.shR) * LEN.sh,
      Math.cos(p.thL) * LEN.th + Math.cos(p.shL) * LEN.sh
    ) * s;
  // Offset hip by boot sole thickness (0.06 * s) so boot soles rest flush on c.y (GROUND_Y)
  const hip: Pt2 = [c.x, c.y - legH - 0.06 * s];
  const up: Pt2 = [Math.sin(p.lean) * f * LEN.to * s, -Math.cos(p.lean) * LEN.to * s];
  const neck = add(hip, up);
  const sh = add(hip, [up[0] * 0.88, up[1] * 0.88]);
  const head = add(neck, [
    Math.sin(p.lean + p.head) * f * 0.55 * s,
    -Math.cos(p.lean + p.head) * 0.55 * s,
  ]);
  const kR = add(hip, d(p.thR, LEN.th));
  const fR = add(kR, d(p.shR, LEN.sh));
  const kL = add(hip, d(p.thL, LEN.th));
  const fL = add(kL, d(p.shL, LEN.sh));
  const eR = add(sh, d(p.uaR, LEN.ua));
  const hR = add(eR, d(p.faR, LEN.fa));
  const eL = add(sh, d(p.uaL, LEN.ua));
  const hL = add(eL, d(p.faL, LEN.fa));
  return {
    hip,
    neck,
    sh,
    head,
    kR,
    fR,
    kL,
    fL,
    eR,
    hR,
    eL,
    hL,
    tip: add(hR, d(p.sw, LEN.sw)),
    s,
  };
}

export function drawSeg(ctx: CanvasRenderingContext2D, a: Pt2, b: Pt2): void {
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.lineTo(b[0], b[1]);
  ctx.stroke();
}

function poly(ctx: CanvasRenderingContext2D, pts: Pt2[]): void {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.closePath();
  ctx.fill();
}

function strokePoly(ctx: CanvasRenderingContext2D, pts: Pt2[]): void {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.closePath();
  ctx.stroke();
}

function smooth(ctx: CanvasRenderingContext2D, pts: Pt2[]): void {
  const n = pts.length;
  ctx.beginPath();
  ctx.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  }
  ctx.closePath();
  ctx.fill();
}

function cap(ctx: CanvasRenderingContext2D, p: Pt2, r: number): void {
  ctx.beginPath();
  ctx.arc(p[0], p[1], r, 0, TAU);
  ctx.fill();
}

interface TorsoBasis {
  ux: number;
  uy: number;
  fx: number;
  fy: number;
  s: number;
  at: (t: number, w: number) => Pt2;
}

function torsoFrame(j: FighterJoints, f: number): TorsoBasis {
  const dx = j.neck[0] - j.hip[0];
  const dy = j.neck[1] - j.hip[1];
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L;
  const uy = dy / L;
  const fx = -uy * f;
  const fy = ux * f;
  const s = j.s;
  const at = (t: number, w: number): Pt2 => [
    j.hip[0] + dx * t + fx * w * s,
    j.hip[1] + dy * t + fy * w * s,
  ];
  return { ux, uy, fx, fy, s, at };
}

interface ArmorPalette {
  base: string;
  plate: string;
  highlight: string;
  trim: string;
}

function getArmorPalette(c: FighterSnapshot, E: ShadowElement, ghost: boolean): ArmorPalette {
  if (ghost || (c.flash ?? 0) > 0) {
    const whiteOrGhost = (c.flash ?? 0) > 0 ? '#ffffff' : c.bodyColor ?? '#050508';
    return {
      base: whiteOrGhost,
      plate: whiteOrGhost,
      highlight: whiteOrGhost,
      trim: whiteOrGhost,
    };
  }
  const skinTint = getCachedCustomOption(c.custom?.skin)?.bodyTint ?? c.bodyColor;
  const heroId = c.heroId;
  const rosterHero = getCachedRosterHero(heroId);
  let plate = '#1c202c';
  let highlight = '#5d6882';
  let trim = E.c1;

  if (rosterHero) {
    plate = rosterHero.bgTop;
    highlight = rosterHero.metalTone;
    trim = rosterHero.color;
  } else if (heroId === 'sun-monk') {
    plate = '#2d2318';
    highlight = '#a68246';
    trim = '#ffd24d';
  } else if (heroId === 'jade-samurai') {
    plate = '#132422';
    highlight = '#4a887d';
    trim = '#2dffc0';
  } else if (heroId === 'frost-gunner') {
    plate = '#162235';
    highlight = '#5685b8';
    trim = '#38c8ff';
  } else if (heroId === 'fire-knight') {
    plate = '#291510';
    highlight = '#8c4427';
    trim = '#ff6a1a';
  } else if (heroId === 'ice-ninja') {
    plate = '#13202e';
    highlight = '#5489aa';
    trim = '#66e0ff';
  } else if (heroId === 'thunder-king') {
    plate = '#25211a';
    highlight = '#9a8448';
    trim = '#ffd726';
  } else if (heroId === 'dragon-warrior') {
    plate = '#17281a';
    highlight = '#5a8f49';
    trim = '#72eb5b';
  } else if (heroId === 'void-reaper') {
    plate = '#1b1429';
    highlight = '#6f559e';
    trim = '#c050ff';
  } else if (heroId === 'blood-fist') {
    plate = '#251217';
    highlight = '#7e3746';
    trim = '#ff3b3b';
  }

  return {
    base: skinTint ?? '#0a0b12',
    plate: skinTint ?? plate,
    highlight,
    trim,
  };
}

function leg(
  ctx: CanvasRenderingContext2D,
  hip: Pt2,
  kn: Pt2,
  ft: Pt2,
  s: number,
  f: number,
  pal: ArmorPalette,
  ghost: boolean,
  isFront: boolean
): void {
  const t1 = Math.hypot(kn[0] - hip[0], kn[1] - hip[1]) || 1;
  const nx1 = (-(kn[1] - hip[1]) / t1) * f;
  const ny1 = ((kn[0] - hip[0]) / t1) * f;
  ctx.fillStyle = pal.base;
  poly(ctx, [
    [hip[0] + nx1 * 0.21 * s, hip[1] + ny1 * 0.21 * s],
    [hip[0] - nx1 * 0.16 * s, hip[1] - ny1 * 0.16 * s],
    [kn[0] - nx1 * 0.11 * s, kn[1] - ny1 * 0.11 * s],
    [kn[0] + nx1 * 0.14 * s, kn[1] + ny1 * 0.14 * s],
  ]);
  cap(ctx, kn, 0.135 * s);

  const t2 = Math.hypot(ft[0] - kn[0], ft[1] - kn[1]) || 1;
  const ux = (ft[0] - kn[0]) / t2;
  const uy = (ft[1] - kn[1]) / t2;
  const nx2 = -uy * f;
  const ny2 = ux * f;
  poly(ctx, [
    [kn[0] + nx2 * 0.14 * s, kn[1] + ny2 * 0.14 * s],
    [kn[0] - nx2 * 0.11 * s, kn[1] - ny2 * 0.11 * s],
    [ft[0] - nx2 * 0.08 * s, ft[1] - ny2 * 0.08 * s],
    [ft[0] + nx2 * 0.13 * s, ft[1] + ny2 * 0.13 * s],
  ]);

  // Armored sabaton boot
  poly(ctx, [
    [ft[0] - nx2 * 0.08 * s, ft[1] - ny2 * 0.08 * s],
    [ft[0] + nx2 * 0.12 * s, ft[1] + ny2 * 0.12 * s],
    [ft[0] + f * 0.44 * s, ft[1] + 0.03 * s],
    [ft[0] + f * 0.41 * s, ft[1] + 0.06 * s],
    [ft[0] - nx2 * 0.05 * s, ft[1] + 0.06 * s],
  ]);

  if (!ghost) {
    // Thigh guard + knee cop + greave metallic plate
    ctx.fillStyle = isFront ? pal.plate : pal.base;
    poly(ctx, [
      [hip[0] + nx1 * 0.19 * s, hip[1] + ny1 * 0.19 * s],
      [hip[0] + nx1 * 0.03 * s, hip[1] + ny1 * 0.03 * s],
      [kn[0] + nx1 * 0.02 * s, kn[1] + ny1 * 0.02 * s],
      [kn[0] + nx1 * 0.13 * s, kn[1] + ny1 * 0.13 * s],
    ]);
    poly(ctx, [
      [kn[0] + nx2 * 0.13 * s, kn[1] + ny2 * 0.13 * s],
      [kn[0] + nx2 * 0.01 * s, kn[1] + ny2 * 0.01 * s],
      [ft[0] + nx2 * 0.01 * s, ft[1] + ny2 * 0.01 * s],
      [ft[0] + nx2 * 0.12 * s, ft[1] + ny2 * 0.12 * s],
    ]);
    ctx.strokeStyle = isFront ? pal.highlight : pal.plate;
    ctx.lineWidth = 0.03 * s;
    drawSeg(
      ctx,
      [kn[0] + nx2 * 0.12 * s, kn[1] + ny2 * 0.12 * s],
      [ft[0] + nx2 * 0.11 * s, ft[1] + ny2 * 0.11 * s]
    );
    ctx.fillStyle = isFront ? pal.highlight : pal.plate;
    cap(ctx, [kn[0] + f * 0.05 * s, kn[1]], 0.09 * s);
    // Boot toe steel plate
    poly(ctx, [
      [ft[0] + f * 0.12 * s, ft[1] + 0.01 * s],
      [ft[0] + f * 0.42 * s, ft[1] + 0.025 * s],
      [ft[0] + f * 0.36 * s, ft[1] + 0.05 * s],
      [ft[0] + f * 0.08 * s, ft[1] + 0.04 * s],
    ]);
  }
}

function arm(
  ctx: CanvasRenderingContext2D,
  sh: Pt2,
  el: Pt2,
  hd: Pt2,
  s: number,
  f: number,
  pal: ArmorPalette,
  ghost: boolean,
  isFront: boolean
): void {
  const t1 = Math.hypot(el[0] - sh[0], el[1] - sh[1]) || 1;
  const nx1 = (-(el[1] - sh[1]) / t1) * f;
  const ny1 = ((el[0] - sh[0]) / t1) * f;
  ctx.fillStyle = pal.base;
  poly(ctx, [
    [sh[0] + nx1 * 0.15 * s, sh[1] + ny1 * 0.15 * s],
    [sh[0] - nx1 * 0.13 * s, sh[1] - ny1 * 0.13 * s],
    [el[0] - nx1 * 0.1 * s, el[1] - ny1 * 0.1 * s],
    [el[0] + nx1 * 0.11 * s, el[1] + ny1 * 0.11 * s],
  ]);
  cap(ctx, el, 0.11 * s);

  const t2 = Math.hypot(hd[0] - el[0], hd[1] - el[1]) || 1;
  const ux = (hd[0] - el[0]) / t2;
  const uy = (hd[1] - el[1]) / t2;
  const nx2 = -uy * f;
  const ny2 = ux * f;
  poly(ctx, [
    [el[0] + nx2 * 0.12 * s, el[1] + ny2 * 0.12 * s],
    [el[0] - nx2 * 0.1 * s, el[1] - ny2 * 0.1 * s],
    [hd[0] - nx2 * 0.09 * s, hd[1] - ny2 * 0.09 * s],
    [hd[0] + nx2 * 0.11 * s, hd[1] + ny2 * 0.11 * s],
  ]);
  cap(ctx, hd, 0.11 * s);

  if (!ghost) {
    // Vambrace bracer plate + elbow guard
    ctx.fillStyle = isFront ? pal.plate : pal.base;
    const mid: Pt2 = [el[0] + (hd[0] - el[0]) * 0.25, el[1] + (hd[1] - el[1]) * 0.25];
    poly(ctx, [
      [mid[0] + nx2 * 0.12 * s, mid[1] + ny2 * 0.12 * s],
      [mid[0] - nx2 * 0.08 * s, mid[1] - ny2 * 0.08 * s],
      [hd[0] - nx2 * 0.07 * s, hd[1] - ny2 * 0.07 * s],
      [hd[0] + nx2 * 0.11 * s, hd[1] + ny2 * 0.11 * s],
    ]);
    ctx.strokeStyle = isFront ? pal.highlight : pal.plate;
    ctx.lineWidth = 0.028 * s;
    drawSeg(
      ctx,
      [mid[0] + nx2 * 0.11 * s, mid[1] + ny2 * 0.11 * s],
      [hd[0] + nx2 * 0.1 * s, hd[1] + ny2 * 0.1 * s]
    );
    ctx.fillStyle = isFront ? pal.highlight : pal.plate;
    cap(ctx, el, 0.075 * s);
  }
}

function drawCape(
  ctx: CanvasRenderingContext2D,
  nodes: ScarfNode[],
  s: number,
  armorId?: string | null
): void {
  if (nodes.length < 2) return;
  const L: Pt2[] = [];
  const R: Pt2[] = [];
  const widthMult = armorId === 'phantom-cloak' ? 1.25 : 1;
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[Math.max(0, i - 1)];
    const b = nodes[Math.min(nodes.length - 1, i + 1)];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const w = (0.14 + (i / (nodes.length - 1)) * 0.42 * widthMult) * s;
    L.push([nodes[i].x + nx * w, nodes[i].y + ny * w]);
    R.push([nodes[i].x - nx * w, nodes[i].y - ny * w]);
  }
  ctx.beginPath();
  ctx.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < L.length; i++) ctx.lineTo(L[i][0], L[i][1]);
  for (let i = R.length - 1; i >= 0; i--) {
    if (i > 2 && i % 2 === 1) {
      ctx.lineTo(nodes[i].x + (R[i][0] - nodes[i].x) * 0.25, nodes[i].y);
    }
    ctx.lineTo(R[i][0], R[i][1]);
  }
  ctx.closePath();
  ctx.fill();
}

function weaponFrame(h: Pt2, t: Pt2, s: number, f: number) {
  const dx = t[0] - h[0];
  const dy = t[1] - h[1];
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L;
  const uy = dy / L;
  const nx = -uy * f;
  const ny = ux * f;
  const P = (u: number, w: number): Pt2 => [
    h[0] + ux * u * s + nx * w * s,
    h[1] + uy * u * s + ny * w * s,
  ];
  return { ux, uy, nx, ny, P };
}

function sword(
  ctx: CanvasRenderingContext2D,
  j: FighterJoints,
  s: number,
  E: ShadowElement,
  ghost: boolean,
  f: number,
  edgeCol: string,
  _dpr: number
): void {
  const { P } = weaponFrame(j.hR, j.tip, s, f);
  poly(ctx, [P(-0.34, -0.055), P(-0.34, 0.055), P(0.14, 0.045), P(0.14, -0.045)]);
  cap(ctx, P(-0.37, 0), 0.08 * s);
  poly(ctx, [
    P(0.12, -0.26),
    P(0.22, -0.18),
    P(0.22, 0.18),
    P(0.12, 0.26),
    P(0.16, 0.08),
    P(0.16, -0.08),
  ]);
  poly(ctx, [
    P(0.2, -0.095),
    P(2.1, -0.065),
    P(2.48, 0),
    P(2.1, 0.065),
    P(0.2, 0.095),
  ]);
  if (!ghost) {
    ctx.save();
    ctx.fillStyle = '#9aa4b8';
    poly(ctx, [P(0.24, -0.075), P(2.05, -0.048), P(2.38, 0), P(2.05, 0), P(0.24, 0)]);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = edgeCol;
    poly(ctx, [P(0.24, -0.085), P(2.08, -0.06), P(2.48, 0), P(2.08, 0.06), P(0.24, 0.085)]);
    ctx.globalAlpha = 0.92;
    poly(ctx, [P(0.26, -0.042), P(2.05, -0.028), P(2.42, 0), P(2.05, 0.028), P(0.26, 0.042)]);
    ctx.fillStyle = E.c2;
    poly(ctx, [P(0.3, -0.016), P(2.05, -0.01), P(2.36, 0), P(2.05, 0.01), P(0.3, 0.016)]);
    ctx.restore();
  }
}

function bladeKatana(
  ctx: CanvasRenderingContext2D,
  j: FighterJoints,
  s: number,
  E: ShadowElement,
  ghost: boolean,
  f: number,
  edgeCol: string,
  _dpr: number
): void {
  const { P } = weaponFrame(j.hR, j.tip, s, f);
  poly(ctx, [P(-0.42, -0.045), P(-0.42, 0.045), P(0.12, 0.04), P(0.12, -0.04)]);
  poly(ctx, [P(0.11, -0.17), P(0.17, -0.17), P(0.17, 0.17), P(0.11, 0.17)]);
  ctx.beginPath();
  ctx.moveTo(P(0.16, -0.055)[0], P(0.16, -0.055)[1]);
  ctx.quadraticCurveTo(P(1.3, -0.14)[0], P(1.3, -0.14)[1], P(2.42, -0.18)[0], P(2.42, -0.18)[1]);
  ctx.lineTo(P(2.28, 0.01)[0], P(2.28, 0.01)[1]);
  ctx.quadraticCurveTo(P(1.25, -0.03)[0], P(1.25, -0.03)[1], P(0.16, 0.045)[0], P(0.16, 0.045)[1]);
  ctx.closePath();
  ctx.fill();

  if (!ghost) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath();
    ctx.moveTo(P(0.22, -0.045)[0], P(0.22, -0.045)[1]);
    ctx.quadraticCurveTo(P(1.3, -0.13)[0], P(1.3, -0.13)[1], P(2.4, -0.17)[0], P(2.4, -0.17)[1]);
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = edgeCol;
    ctx.lineWidth = 0.11 * s;
    ctx.stroke();
    ctx.globalAlpha = 0.95;
    ctx.lineWidth = 0.048 * s;
    ctx.stroke();
    ctx.strokeStyle = E.c2;
    ctx.lineWidth = 0.02 * s;
    ctx.stroke();
    ctx.restore();
  }
}

function scythe(
  ctx: CanvasRenderingContext2D,
  j: FighterJoints,
  s: number,
  E: ShadowElement,
  ghost: boolean,
  f: number,
  edgeCol: string,
  _dpr: number
): void {
  const { P } = weaponFrame(j.hR, j.tip, s, f);
  poly(ctx, [P(-0.95, -0.042), P(-0.95, 0.042), P(2.45, 0.036), P(2.45, -0.036)]);
  cap(ctx, P(-0.98, 0), 0.06 * s);
  const B = P(2.38, 0);
  const T = P(1.56, -1.25);
  const C1 = P(2.76, -0.54);
  const C2 = P(2.22, -1.08);
  const I1 = P(2.2, -0.42);
  const I2 = P(1.84, -0.82);
  ctx.beginPath();
  ctx.moveTo(B[0], B[1]);
  ctx.bezierCurveTo(C1[0], C1[1], C2[0], C2[1], T[0], T[1]);
  ctx.bezierCurveTo(I2[0], I2[1], I1[0], I1[1], P(2.1, 0.02)[0], P(2.1, 0.02)[1]);
  ctx.closePath();
  ctx.fill();
  poly(ctx, [P(2.22, -0.05), P(2.54, 0.12), P(2.44, -0.14)]);
  if (!ghost) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(B[0], B[1]);
    ctx.bezierCurveTo(C1[0], C1[1], C2[0], C2[1], T[0], T[1]);
    ctx.globalAlpha = 0.32;
    ctx.strokeStyle = edgeCol;
    ctx.lineWidth = 0.13 * s;
    ctx.stroke();
    ctx.globalAlpha = 0.95;
    ctx.lineWidth = 0.058 * s;
    ctx.stroke();
    ctx.strokeStyle = E.c2;
    ctx.lineWidth = 0.025 * s;
    ctx.stroke();
    ctx.restore();
  }
}

function solarStaff(
  ctx: CanvasRenderingContext2D,
  j: FighterJoints,
  s: number,
  E: ShadowElement,
  ghost: boolean,
  f: number,
  edgeCol: string,
  _dpr: number
): void {
  const { P } = weaponFrame(j.hR, j.tip, s, f);
  poly(ctx, [P(-0.95, -0.045), P(-0.95, 0.045), P(2.22, 0.045), P(2.22, -0.045)]);
  cap(ctx, P(-0.98, 0), 0.075 * s);
  if (!ghost) {
    ctx.save();
    const center = P(2.38, 0);
    ctx.strokeStyle = '#ffd24d';
    ctx.lineWidth = 0.07 * s;
    ctx.beginPath();
    ctx.arc(center[0], center[1], 0.24 * s, 0, TAU);
    ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = edgeCol;
    cap(ctx, center, 0.24 * s);
    ctx.globalAlpha = 0.95;
    cap(ctx, center, 0.14 * s);
    ctx.fillStyle = E.c2;
    cap(ctx, center, 0.075 * s);
    ctx.restore();
  } else {
    cap(ctx, P(2.38, 0), 0.22 * s);
  }
}

function cryoGun(
  ctx: CanvasRenderingContext2D,
  j: FighterJoints,
  s: number,
  E: ShadowElement,
  ghost: boolean,
  f: number,
  edgeCol: string,
  _dpr: number
): void {
  const { P } = weaponFrame(j.hR, j.tip, s, f);
  poly(ctx, [P(-0.52, -0.11), P(-0.52, 0.14), P(0.15, 0.12), P(0.15, -0.14)]);
  poly(ctx, [P(0.1, -0.18), P(1.25, -0.16), P(1.38, -0.07), P(1.38, 0.11), P(0.1, 0.13)]);
  poly(ctx, [P(0.2, 0.12), P(0.36, 0.12), P(0.28, 0.34), P(0.14, 0.34)]);
  poly(ctx, [P(1.36, -0.1), P(2.05, -0.08), P(2.05, 0.07), P(1.36, 0.09)]);
  poly(ctx, [P(0.32, -0.26), P(0.95, -0.26), P(0.95, -0.17), P(0.32, -0.17)]);

  if (!ghost) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = edgeCol;
    poly(ctx, [P(0.45, -0.06), P(1.25, -0.06), P(1.25, 0.03), P(0.45, 0.03)]);
    const muz = P(2.08, -0.005);
    ctx.globalAlpha = 0.35;
    cap(ctx, muz, 0.14 * s);
    ctx.globalAlpha = 0.95;
    cap(ctx, muz, 0.075 * s);
    ctx.fillStyle = E.c2;
    cap(ctx, muz, 0.04 * s);
    ctx.restore();
  }
}

function warHammer(
  ctx: CanvasRenderingContext2D,
  j: FighterJoints,
  s: number,
  E: ShadowElement,
  ghost: boolean,
  f: number,
  edgeCol: string,
  _dpr: number
): void {
  const { P } = weaponFrame(j.hR, j.tip, s, f);
  poly(ctx, [P(-0.48, -0.06), P(-0.48, 0.06), P(1.92, 0.06), P(1.92, -0.06)]);
  cap(ctx, P(-0.52, 0), 0.1 * s);
  poly(ctx, [
    P(1.72, -0.44),
    P(2.24, -0.4),
    P(2.28, 0.4),
    P(1.72, 0.44),
    P(1.66, 0.25),
    P(1.66, -0.25),
  ]);
  if (!ghost) {
    ctx.save();
    ctx.fillStyle = '#8b95ad';
    poly(ctx, [P(1.78, -0.36), P(2.18, -0.33), P(2.2, 0.33), P(1.78, 0.36)]);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = edgeCol;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 0.11 * s;
    drawSeg(ctx, P(1.86, -0.24), P(2.08, 0));
    drawSeg(ctx, P(2.08, 0), P(1.86, 0.24));
    ctx.globalAlpha = 0.95;
    ctx.lineWidth = 0.055 * s;
    drawSeg(ctx, P(1.86, -0.24), P(2.08, 0));
    drawSeg(ctx, P(2.08, 0), P(1.86, 0.24));
    ctx.fillStyle = E.c2;
    cap(ctx, P(1.98, 0), 0.075 * s);
    ctx.restore();
  }
}

function warAxe(
  ctx: CanvasRenderingContext2D,
  j: FighterJoints,
  s: number,
  E: ShadowElement,
  ghost: boolean,
  f: number,
  edgeCol: string,
  _dpr: number
): void {
  const { P } = weaponFrame(j.hR, j.tip, s, f);
  poly(ctx, [P(-0.55, -0.055), P(-0.55, 0.055), P(2.08, 0.052), P(2.08, -0.052)]);
  cap(ctx, P(-0.58, 0), 0.09 * s);
  // Twin crescent battle-axe head
  ctx.beginPath();
  ctx.moveTo(P(1.52, -0.16)[0], P(1.52, -0.16)[1]);
  ctx.quadraticCurveTo(P(1.92, -0.58)[0], P(1.92, -0.58)[1], P(2.38, -0.44)[0], P(2.38, -0.44)[1]);
  ctx.quadraticCurveTo(P(2.14, 0)[0], P(2.14, 0)[1], P(2.38, 0.44)[0], P(2.38, 0.44)[1]);
  ctx.quadraticCurveTo(P(1.92, 0.58)[0], P(1.92, 0.58)[1], P(1.52, 0.16)[0], P(1.52, 0.16)[1]);
  ctx.closePath();
  ctx.fill();
  poly(ctx, [P(2.06, -0.09), P(2.5, 0), P(2.06, 0.09)]);
  if (!ghost) {
    ctx.save();
    ctx.fillStyle = '#9aa4b8';
    poly(ctx, [P(1.74, -0.26), P(2.26, -0.36), P(2.12, 0), P(2.26, 0.36), P(1.74, 0.26)]);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = edgeCol;
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = 0.09 * s;
    ctx.beginPath();
    ctx.moveTo(P(2.36, -0.43)[0], P(2.36, -0.43)[1]);
    ctx.quadraticCurveTo(P(2.14, 0)[0], P(2.14, 0)[1], P(2.36, 0.43)[0], P(2.36, 0.43)[1]);
    ctx.stroke();
    ctx.globalAlpha = 0.92;
    ctx.lineWidth = 0.04 * s;
    ctx.stroke();
    ctx.fillStyle = E.c2;
    cap(ctx, P(1.92, 0), 0.07 * s);
    ctx.restore();
  }
}

function dragonSpear(
  ctx: CanvasRenderingContext2D,
  j: FighterJoints,
  s: number,
  E: ShadowElement,
  ghost: boolean,
  f: number,
  edgeCol: string,
  _dpr: number
): void {
  const { P } = weaponFrame(j.hR, j.tip, s, f);
  poly(ctx, [P(-0.92, -0.042), P(-0.92, 0.042), P(1.92, 0.042), P(1.92, -0.042)]);
  cap(ctx, P(-0.96, 0), 0.075 * s);
  poly(ctx, [
    P(1.82, -0.26),
    P(2.02, -0.1),
    P(2.02, 0.1),
    P(1.82, 0.26),
    P(1.9, 0.05),
    P(1.9, -0.05),
  ]);
  poly(ctx, [P(1.96, -0.11), P(2.58, 0), P(1.96, 0.11)]);
  if (!ghost) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = edgeCol;
    ctx.globalAlpha = 0.35;
    poly(ctx, [P(1.98, -0.11), P(2.6, 0), P(1.98, 0.11)]);
    ctx.globalAlpha = 0.95;
    poly(ctx, [P(2.0, -0.07), P(2.55, 0), P(2.0, 0.07)]);
    ctx.fillStyle = E.c2;
    poly(ctx, [P(2.06, -0.025), P(2.48, 0), P(2.06, 0.025)]);
    ctx.restore();
  }
}

function daggerBlade(
  ctx: CanvasRenderingContext2D,
  h: Pt2,
  e: Pt2,
  s: number,
  E: ShadowElement,
  ghost: boolean,
  f: number,
  edgeCol: string,
  _dpr: number,
  forward: boolean
): void {
  const { P } = weaponFrame(e, h, s, f);
  const base = Math.hypot(h[0] - e[0], h[1] - e[1]) / s;
  const dir = forward ? 1 : -1;
  poly(ctx, [
    P(base - 0.12 * dir, -0.1),
    P(base + 0.05 * dir, -0.12),
    P(base + 0.05 * dir, 0.12),
    P(base - 0.12 * dir, 0.1),
  ]);
  poly(ctx, [
    P(base + 0.05 * dir, -0.07),
    P(base + 1.05 * dir, 0),
    P(base + 0.05 * dir, 0.07),
  ]);
  if (!ghost) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = edgeCol;
    ctx.globalAlpha = 0.35;
    poly(ctx, [
      P(base + 0.06 * dir, -0.07),
      P(base + 1.08 * dir, 0),
      P(base + 0.06 * dir, 0.07),
    ]);
    ctx.globalAlpha = 0.95;
    poly(ctx, [
      P(base + 0.08 * dir, -0.04),
      P(base + 1.02 * dir, 0),
      P(base + 0.08 * dir, 0.04),
    ]);
    ctx.fillStyle = E.c2;
    poly(ctx, [
      P(base + 0.12 * dir, -0.015),
      P(base + 0.94 * dir, 0),
      P(base + 0.12 * dir, 0.015),
    ]);
    ctx.restore();
  }
}

function gauntlet(
  ctx: CanvasRenderingContext2D,
  h: Pt2,
  e: Pt2,
  s: number,
  E: ShadowElement,
  ghost: boolean,
  f: number,
  edgeCol: string,
  _dpr: number
): void {
  const { P } = weaponFrame(e, h, s, f);
  const base = Math.hypot(h[0] - e[0], h[1] - e[1]) / s;
  poly(ctx, [
    P(base - 0.36, -0.15),
    P(base + 0.18, -0.19),
    P(base + 0.3, -0.06),
    P(base + 0.3, 0.09),
    P(base + 0.16, 0.17),
    P(base - 0.36, 0.14),
  ]);
  poly(ctx, [
    P(base + 0.2, -0.16),
    P(base + 0.36, -0.08),
    P(base + 0.36, 0.08),
    P(base + 0.2, 0.14),
  ]);
  if (!ghost) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const c = P(base + 0.14, 0);
    ctx.fillStyle = edgeCol;
    ctx.globalAlpha = 0.24;
    cap(ctx, c, 0.44 * s);
    ctx.globalAlpha = 0.5;
    cap(ctx, c, 0.22 * s);
    ctx.fillStyle = E.c2;
    ctx.globalAlpha = 0.85;
    cap(ctx, c, 0.1 * s);
    ctx.strokeStyle = edgeCol;
    ctx.lineWidth = 0.045 * s;
    drawSeg(ctx, P(base - 0.25, -0.13), P(base + 0.24, -0.11));
    ctx.restore();
  }
}

export function initCloth(
  c: FighterSnapshot & { cape?: ScarfNode[] | null; scarf?: ScarfNode[] | null },
  scalePx = SF_SCALE
): void {
  const s = scalePx * (c.scale || 1);
  c.cape = Array.from({ length: 8 }, () => ({
    x: c.x,
    y: c.y - 2.5 * s,
    px: c.x,
    py: c.y - 2.5 * s,
  }));
  c.scarf = Array.from({ length: 7 }, () => ({
    x: c.x,
    y: c.y - 3 * s,
    px: c.x,
    py: c.y - 3 * s,
  }));
}

export function updCloth(
  c: FighterSnapshot & { cape?: ScarfNode[] | null; scarf?: ScarfNode[] | null },
  groundY = 420,
  scalePx = SF_SCALE,
  dt = 1 / 60
): void {
  const j = joints(c, scalePx);
  const s = j.s;
  const F = torsoFrame(j, c.f);
  const stepScale = Math.min(2.2, Math.max(0.25, dt * 60));

  const solve = (
    nodes: ScarfNode[] | null | undefined,
    anchor: Pt2,
    segLen: number,
    drag: number,
    wind: number
  ) => {
    if (!nodes || nodes.length === 0) return;
    nodes[0].x = anchor[0];
    nodes[0].y = anchor[1];
    const scaledDrag = Math.pow(drag, stepScale);
    for (let i = 1; i < nodes.length; i++) {
      const q = nodes[i];
      const vx = (q.x - q.px) * scaledDrag;
      const vy = (q.y - q.py) * scaledDrag;
      q.px = q.x;
      q.py = q.y;
      q.x += vx + (-c.f * wind * s + Math.sin(c.t * 5.2 + i * 0.7) * 0.018 * s) * stepScale;
      q.y += vy + 0.032 * s * stepScale;
    }
    for (let k = 0; k < 2; k++) {
      for (let i = 1; i < nodes.length; i++) {
        const a = nodes[i - 1];
        const b = nodes[i];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        const r = segLen / d;
        b.x = a.x + dx * r;
        b.y = a.y + dy * r;
        if (b.y > groundY - 1) b.y = groundY - 1;
      }
    }
  };

  solve(c.scarf, [j.neck[0] - c.f * s * 0.08, j.neck[1] + s * 0.1], 0.42 * s, 0.88, 0.055);
  solve(c.cape, F.at(0.92, -0.28), 0.38 * s, 0.85, 0.03);
}

export function updScarf(c: FighterRig, scalePx = SF_SCALE, groundY = 420, dt = 1 / 60): void {
  updCloth(c, groundY, scalePx, dt);
}

function drawHeroHeadgear(
  ctx: CanvasRenderingContext2D,
  Hd: (u: number, w: number) => Pt2,
  hfx: number,
  hfy: number,
  s: number,
  pal: ArmorPalette,
  E: ShadowElement,
  heroId: string | undefined,
  helmetId: string | null | undefined,
  ghost: boolean,
  dpr: number
): void {
  // Base sculpted helmet / cowl cranium
  ctx.fillStyle = pal.base;
  ctx.beginPath();
  ctx.moveTo(Hd(-0.24, -0.26)[0], Hd(-0.24, -0.26)[1]);
  ctx.quadraticCurveTo(Hd(0.05, -0.35)[0], Hd(0.05, -0.35)[1], Hd(0.37, -0.18)[0], Hd(0.37, -0.18)[1]);
  ctx.quadraticCurveTo(Hd(0.43, 0.08)[0], Hd(0.43, 0.08)[1], Hd(0.23, 0.35)[0], Hd(0.23, 0.35)[1]);
  ctx.lineTo(Hd(0.02, 0.38)[0], Hd(0.02, 0.38)[1]);
  ctx.quadraticCurveTo(Hd(-0.22, 0.25)[0], Hd(-0.22, 0.25)[1], Hd(-0.26, -0.02)[0], Hd(-0.26, -0.02)[1]);
  ctx.closePath();
  ctx.fill();

  if (!ghost) {
    // Metallic brow/jaw plate highlight
    ctx.fillStyle = pal.plate;
    poly(ctx, [Hd(0.14, -0.24), Hd(0.36, -0.12), Hd(0.32, 0.28), Hd(0.14, 0.28)]);
    ctx.strokeStyle = pal.highlight;
    ctx.lineWidth = 0.03 * s;
    drawSeg(ctx, Hd(0.34, -0.12), Hd(0.24, 0.32));
  }

  const rosterHero = getCachedRosterHero(heroId);
  const rosterHelmet = rosterHero?.helmetStyle;

  const effectiveHelm =
    helmetId ??
    rosterHelmet ??
    (heroId === 'thunder-king' || heroId === 'dragon-warrior'
      ? 'royal-crown'
      : heroId === 'jade-samurai'
      ? 'oni-mask'
      : heroId === 'ice-ninja' || heroId === 'void-reaper'
      ? 'shadow-hood'
      : heroId === 'sun-monk'
      ? 'halo-crown'
      : heroId === 'frost-gunner'
      ? 'tactical-visor'
      : 'horned-helm');

  if (
    effectiveHelm === 'horned-helm' ||
    effectiveHelm === 'horned-knight' ||
    effectiveHelm === 'demon-horns' ||
    effectiveHelm === 'hell-horns' ||
    effectiveHelm === 'dragon-helm'
  ) {
    ctx.fillStyle = ghost ? pal.base : effectiveHelm === 'dragon-helm' || effectiveHelm === 'hell-horns' ? pal.highlight : pal.plate;
    const scaleH = effectiveHelm === 'demon-horns' || effectiveHelm === 'hell-horns' ? 1.18 : 1;
    const hornBase: Array<[Pt2, Pt2, Pt2]> = [
      [Hd(0.22, -0.12), Hd(0.68 * scaleH, -0.24), Hd(0.95 * scaleH, -0.58)],
      [Hd(0.24, 0.08), Hd(0.62 * scaleH, 0.34), Hd(0.86 * scaleH, 0.04)],
    ];
    for (const [hb, hc, ht] of hornBase) {
      ctx.beginPath();
      ctx.moveTo(hb[0], hb[1]);
      ctx.quadraticCurveTo(hc[0], hc[1], ht[0], ht[1]);
      ctx.quadraticCurveTo(
        (hc[0] + hb[0]) / 2 + hfx * 0.1 * s,
        (hc[1] + hb[1]) / 2 + hfy * 0.1 * s,
        hb[0] - hfx * 0.12 * s,
        hb[1] - hfy * 0.12 * s
      );
      ctx.closePath();
      ctx.fill();
    }
    if (!ghost && (effectiveHelm === 'dragon-helm' || effectiveHelm === 'hell-horns')) {
      ctx.fillStyle = pal.trim;
      poly(ctx, [Hd(0.32, -0.08), Hd(0.62, -0.18), Hd(0.42, 0.08)]);
    }
  } else if (
    effectiveHelm === 'shadow-hood' ||
    effectiveHelm === 'frost-hood' ||
    effectiveHelm === 'blood-cowl' ||
    effectiveHelm === 'assassin-mask' ||
    effectiveHelm === 'venom-mask'
  ) {
    ctx.fillStyle = pal.base;
    poly(ctx, [Hd(-0.22, -0.34), Hd(0.45, -0.38), Hd(0.42, 0.36), Hd(0.24, 0.4), Hd(-0.18, 0.18)]);
    if (!ghost) {
      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 0.032 * s;
      drawSeg(ctx, Hd(0.42, -0.34), Hd(0.36, 0.34));
      if (effectiveHelm === 'assassin-mask' || effectiveHelm === 'venom-mask') {
        ctx.fillStyle = pal.plate;
        poly(ctx, [Hd(-0.18, 0.05), Hd(0.06, 0.04), Hd(0.04, 0.38), Hd(-0.2, 0.32)]);
      }
    }
  } else if (
    effectiveHelm === 'royal-crown' ||
    effectiveHelm === 'phantom-crown' ||
    effectiveHelm === 'void-crown' ||
    effectiveHelm === 'emperor-crown'
  ) {
    ctx.fillStyle = ghost
      ? pal.base
      : effectiveHelm === 'void-crown'
      ? '#c084fc'
      : effectiveHelm === 'phantom-crown'
      ? '#38bdf8'
      : '#eab308';
    poly(ctx, [
      Hd(0.28, -0.22),
      Hd(0.78, -0.28),
      Hd(0.52, -0.06),
      Hd(0.9, 0.02),
      Hd(0.52, 0.12),
      Hd(0.76, 0.28),
      Hd(0.28, 0.26),
    ]);
  } else if (effectiveHelm === 'oni-mask' || effectiveHelm === 'samurai-kabuto') {
    ctx.fillStyle = ghost ? pal.base : pal.plate;
    poly(ctx, [Hd(0.32, -0.1), Hd(0.76, -0.38), Hd(0.46, 0.04)]);
    poly(ctx, [Hd(0.32, 0.08), Hd(0.76, 0.36), Hd(0.42, 0.14)]);
    poly(ctx, [Hd(-0.08, 0.12), Hd(0.14, 0.38), Hd(-0.2, 0.32)]);
    if (!ghost) {
      ctx.fillStyle = pal.trim;
      poly(ctx, [Hd(0.34, -0.04), Hd(0.68, 0), Hd(0.34, 0.06)]);
    }
  } else if (
    effectiveHelm === 'halo-crown' ||
    effectiveHelm === 'soul-halo' ||
    effectiveHelm === 'moon-crescent'
  ) {
    if (!ghost) {
      ctx.save();
      const haloColor =
        effectiveHelm === 'soul-halo'
          ? '#38bdf8'
          : effectiveHelm === 'moon-crescent'
          ? '#a855f7'
          : '#ffd24d';
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = haloColor;
      const hc = Hd(0.28, -0.06);
      ctx.beginPath();
      if (effectiveHelm === 'moon-crescent') {
        ctx.arc(hc[0], hc[1], 0.38 * s, 0.35, Math.PI * 1.45);
      } else {
        ctx.arc(hc[0], hc[1], 0.42 * s, 0, TAU);
      }
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 0.11 * s;
      ctx.stroke();
      ctx.globalAlpha = 0.95;
      ctx.lineWidth = 0.055 * s;
      ctx.stroke();
      ctx.restore();
    }
  } else if (
    effectiveHelm === 'tactical-visor' ||
    effectiveHelm === 'storm-visor' ||
    effectiveHelm === 'holy-greathelm' ||
    effectiveHelm === 'titan-colossus' ||
    effectiveHelm === 'thunder-helm'
  ) {
    ctx.fillStyle = ghost ? pal.base : pal.plate;
    poly(ctx, [Hd(0.2, -0.28), Hd(0.46, -0.22), Hd(0.42, 0.38), Hd(0.16, 0.34)]);
    if (!ghost && effectiveHelm === 'thunder-helm') {
      ctx.fillStyle = pal.trim;
      poly(ctx, [Hd(0.36, -0.18), Hd(0.76, -0.04), Hd(0.4, 0.06)]);
    }
  } else if (effectiveHelm === 'flame-crest') {
    ctx.fillStyle = ghost ? pal.base : pal.trim;
    poly(ctx, [Hd(0.28, -0.18), Hd(0.84, -0.1), Hd(0.44, 0.04), Hd(0.68, 0.22), Hd(0.26, 0.2)]);
  } else if (effectiveHelm === 'death-skull') {
    ctx.fillStyle = ghost ? pal.base : '#d4d4d8';
    poly(ctx, [Hd(0.12, -0.16), Hd(0.32, -0.06), Hd(0.3, 0.3), Hd(0.02, 0.34)]);
    ctx.fillStyle = pal.base;
    poly(ctx, [Hd(0.28, -0.12), Hd(0.72, -0.44), Hd(0.46, 0.02)]);
  }

  // Glowing visor / eyes
  if (!ghost) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const eyeGlow = rosterHero?.eyeColor ?? (effectiveHelm === 'oni-mask' ? '#ff5577' : E.c2);
    const e0 = Hd(0.04, 0.12);
    const e1 = Hd(-0.02, 0.34);
    const baseW =
      effectiveHelm === 'tactical-visor' || effectiveHelm === 'storm-visor'
        ? 0.1 * s
        : 0.078 * s;
    ctx.strokeStyle = rosterHero?.color ?? E.c1;
    ctx.globalAlpha = 0.38;
    ctx.lineWidth = baseW * 1.9;
    drawSeg(ctx, e0, e1);
    ctx.globalAlpha = 0.98;
    ctx.strokeStyle = eyeGlow;
    ctx.lineWidth = baseW;
    drawSeg(ctx, e0, e1);
    ctx.restore();
  }
}

export function drawFighter(
  ctx: CanvasRenderingContext2D,
  c: FighterSnapshot,
  opts: { color?: string; alpha?: number; scalePx?: number; dpr?: number } = {}
): void {
  const scalePx = opts.scalePx ?? SF_SCALE;
  const dpr = opts.dpr ?? 1;
  const j = joints(c, scalePx);
  const s = j.s;
  const f = c.f;
  const E = c.el;
  const weapon: ShadowRendererWeapon = c.noSword ? 'none' : (c.weapon ?? 'sword');
  const ghost = Boolean(opts.color);
  const pal = opts.color
    ? { base: opts.color, plate: opts.color, highlight: opts.color, trim: opts.color }
    : getArmorPalette(c, E, ghost);
  const edgeCol = c.weaponGlowColor || E.c1;
  const armorId = c.custom?.armor ?? null;
  const helmetId = c.custom?.helmet ?? null;
  const auraId = c.custom?.aura ?? null;
  const rosterHero = getCachedRosterHero(c.heroId);

  ctx.save();
  ctx.globalAlpha = (opts.alpha ?? 1) * (c.alpha ?? 1);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = pal.base;
  ctx.fillStyle = pal.base;

  // Subtle custom aura ring at ground
  if ((auraId || rosterHero?.isUltraRare) && !ghost) {
    const auraColor = auraId
      ? getCachedCustomOption(auraId)?.swatchColor ?? E.c1
      : rosterHero?.color ?? E.c1;
    const pulse = 1 + Math.sin(c.t * 4.5) * 0.06;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = hexA(auraColor, rosterHero?.isUltraRare ? 0.58 : 0.45);
    ctx.lineWidth = (rosterHero?.isUltraRare ? 0.075 : 0.06) * s;
    ctx.beginPath();
    ctx.ellipse(c.x, c.y - 0.04 * s, 0.96 * s * pulse, 0.2 * s * pulse, 0, 0, TAU);
    ctx.stroke();
    if (rosterHero?.isUltraRare) {
      ctx.strokeStyle = hexA(rosterHero.accentColor, 0.45);
      ctx.lineWidth = 0.035 * s;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y - 0.04 * s, 1.24 * s * pulse, 0.25 * s * pulse, 0, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Hero wing accents (Demon Hunter, Dragon Slayer, Hell Guardian)
  if (
    rosterHero &&
    (rosterHero.cloakStyle === 'demon-wings' ||
      rosterHero.cloakStyle === 'dragon-wings' ||
      rosterHero.cloakStyle === 'hellfire-wings')
  ) {
    const wingBeat = Math.sin(c.t * 4.5) * 0.12 * s;
    ctx.fillStyle = ghost ? pal.base : pal.plate;
    ctx.strokeStyle = ghost ? pal.base : pal.trim;
    ctx.lineWidth = 0.03 * s;
    poly(ctx, [
      [j.sh[0] - f * 0.15 * s, j.sh[1]],
      [j.sh[0] - f * 1.45 * s, j.sh[1] - 0.95 * s + wingBeat],
      [j.sh[0] - f * 1.1 * s, j.sh[1] - 0.15 * s + wingBeat],
      [j.sh[0] - f * 1.35 * s, j.sh[1] + 0.35 * s + wingBeat],
      [j.hip[0] - f * 0.2 * s, j.hip[1] - 0.2 * s],
    ]);
    if (!ghost) {
      drawSeg(
        ctx,
        [j.sh[0] - f * 0.2 * s, j.sh[1]],
        [j.sh[0] - f * 1.42 * s, j.sh[1] - 0.92 * s + wingBeat]
      );
    }
  }

  // Flowing elemental scarf
  if (c.scarf && !ghost) {
    ctx.strokeStyle = pal.trim;
    for (let i = 1; i < c.scarf.length; i++) {
      ctx.lineWidth = Math.max(0.03, 0.21 - 0.025 * i) * s;
      drawSeg(ctx, [c.scarf[i - 1].x, c.scarf[i - 1].y], [c.scarf[i].x, c.scarf[i].y]);
    }
  }

  // Flowing tattered cape
  if (c.cape && c.cape.length > 1) {
    ctx.fillStyle = pal.base;
    drawCape(ctx, c.cape, s, armorId);
  }

  // Back leg & back arm
  leg(ctx, j.hip, j.kL, j.fL, s, f, pal, ghost, false);
  arm(ctx, j.sh, j.eL, j.hL, s, f, pal, ghost, false);
  if (weapon === 'fist') {
    gauntlet(ctx, j.hL, j.eL, s, E, ghost, f, edgeCol, dpr);
  } else if (weapon === 'daggers') {
    daggerBlade(ctx, j.hL, j.eL, s, E, ghost, f, edgeCol, dpr, true);
  }

  // Torso cuirass anatomy, tassets, hip belt & metallic bevels
  const F = torsoFrame(j, f);
  ctx.fillStyle = pal.base;
  smooth(ctx, [
    F.at(0, 0.19),
    F.at(0.32, 0.17),
    F.at(0.84, 0.36),
    F.at(0.98, 0.26),
    F.at(0.98, -0.26),
    F.at(0.84, -0.36),
    F.at(0.32, -0.16),
    F.at(0, -0.19),
  ]);
  // Hip tassets & waist belt
  poly(ctx, [
    F.at(-0.04, -0.25),
    F.at(0.22, -0.22),
    F.at(0.22, 0.24),
    F.at(-0.04, 0.25),
  ]);
  // Neck guard
  poly(ctx, [
    [j.neck[0] - f * 0.13 * s, j.neck[1] + 0.06 * s],
    [j.neck[0] + f * 0.13 * s, j.neck[1] + 0.04 * s],
    [j.head[0] + f * 0.11 * s, j.head[1] + 0.1 * s],
    [j.head[0] - f * 0.13 * s, j.head[1] + 0.1 * s],
  ]);

  if (!ghost) {
    // Sculpted chest breastplate + abdominal armor segments
    ctx.fillStyle = pal.plate;
    poly(ctx, [F.at(0.36, -0.18), F.at(0.84, -0.28), F.at(0.88, 0.28), F.at(0.36, 0.2)]);
    ctx.strokeStyle = pal.highlight;
    ctx.lineWidth = 0.03 * s;
    strokePoly(ctx, [F.at(0.4, -0.14), F.at(0.82, -0.22), F.at(0.84, 0.24), F.at(0.4, 0.16)]);
    // Belt buckle & elemental chest filigree
    ctx.fillStyle = pal.trim;
    poly(ctx, [F.at(0.08, 0.04), F.at(0.2, 0.04), F.at(0.2, 0.22), F.at(0.08, 0.22)]);
    ctx.strokeStyle = pal.trim;
    ctx.lineWidth = 0.025 * s;
    drawSeg(ctx, F.at(0.76, -0.12), F.at(0.62, 0.12));
    drawSeg(ctx, F.at(0.62, 0.12), F.at(0.76, 0.24));
  }

  // Head & Helmet
  const aH = c.pose.lean + c.pose.head;
  const hux = Math.sin(aH) * f;
  const huy = -Math.cos(aH);
  const hfx = -huy * f;
  const hfy = hux * f;
  const Hd = (u: number, w: number): Pt2 => [
    j.head[0] + hux * u * s + hfx * w * s,
    j.head[1] + huy * u * s + hfy * w * s,
  ];
  drawHeroHeadgear(ctx, Hd, hfx, hfy, s, pal, E, c.heroId, helmetId, ghost, dpr);

  // Front leg
  leg(ctx, j.hip, j.kR, j.fR, s, f, pal, ghost, true);

  // Held Weapons
  if (weapon === 'sword') {
    sword(ctx, j, s, E, ghost, f, edgeCol, dpr);
  } else if (weapon === 'blade') {
    bladeKatana(ctx, j, s, E, ghost, f, edgeCol, dpr);
  } else if (weapon === 'scythe') {
    scythe(ctx, j, s, E, ghost, f, edgeCol, dpr);
  } else if (weapon === 'staff') {
    solarStaff(ctx, j, s, E, ghost, f, edgeCol, dpr);
  } else if (weapon === 'gun') {
    cryoGun(ctx, j, s, E, ghost, f, edgeCol, dpr);
  } else if (weapon === 'hammer') {
    warHammer(ctx, j, s, E, ghost, f, edgeCol, dpr);
  } else if (weapon === 'axe') {
    warAxe(ctx, j, s, E, ghost, f, edgeCol, dpr);
  } else if (weapon === 'spear') {
    dragonSpear(ctx, j, s, E, ghost, f, edgeCol, dpr);
  }

  // Front arm + gauntlet / dagger
  arm(ctx, j.sh, j.eR, j.hR, s, f, pal, ghost, true);
  if (weapon === 'fist') {
    gauntlet(ctx, j.hR, j.eR, s, E, ghost, f, edgeCol, dpr);
  } else if (weapon === 'daggers') {
    daggerBlade(ctx, j.hR, j.eR, s, E, ghost, f, edgeCol, dpr, true);
  }

  // Layered Shoulder Pauldron & Armor Variant
  const U = (u: number, w: number): Pt2 => [
    j.sh[0] + F.ux * u * s + F.fx * w * s,
    j.sh[1] + F.uy * u * s + F.fy * w * s,
  ];
  ctx.fillStyle = ghost ? pal.base : pal.plate;
  poly(ctx, [U(0.24, -0.18), U(0.18, 0.22), U(-0.1, 0.2), U(-0.14, -0.18)]);
  if (armorId === 'dragon-scale') {
    poly(ctx, [U(0.22, -0.02), U(0.48, -0.42), U(0.1, -0.26)]);
    poly(ctx, [U(0.14, 0.08), U(0.32, -0.28), U(0.02, -0.14)]);
  } else if (armorId === 'imperial-mail') {
    ctx.fillStyle = ghost ? pal.base : '#d4af37';
    poly(ctx, [U(0.26, -0.16), U(0.24, 0.22), U(0.08, 0.2), U(0.1, -0.16)]);
  } else {
    poly(ctx, [U(0.18, -0.02), U(0.42, -0.34), U(0.06, -0.18)]);
  }
  if (!ghost) {
    ctx.strokeStyle = pal.highlight;
    ctx.lineWidth = 0.028 * s;
    drawSeg(ctx, U(0.22, -0.16), U(0.16, 0.2));
  }

  // Glowing chest reactor / armor core
  if (!ghost) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const corePt = F.at(0.68, 0.22);
    ctx.fillStyle = E.c1;
    ctx.globalAlpha = 0.35;
    cap(ctx, corePt, 0.1 * s);
    ctx.globalAlpha = 0.95;
    cap(ctx, corePt, 0.052 * s);
    ctx.fillStyle = E.c2;
    cap(ctx, corePt, 0.025 * s);
    ctx.restore();
  }

  ctx.restore();
}

const CRES_SEGMENTS = 14;
const _cresOuterX = new Float64Array(CRES_SEGMENTS + 1);
const _cresOuterY = new Float64Array(CRES_SEGMENTS + 1);
const _cresInnerX = new Float64Array(CRES_SEGMENTS + 1);
const _cresInnerY = new Float64Array(CRES_SEGMENTS + 1);

export function crescent(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  f: 1 | -1,
  a0: number,
  a1: number,
  rIn: number,
  rOut: number,
  prog: number,
  alpha: number,
  E: ShadowElement
): void {
  const n = CRES_SEGMENTS;
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * prog;
    const a = a0 + (a1 - a0) * u;
    const dx = Math.sin(a) * f;
    const dy = Math.cos(a);
    const w = (rOut - rIn) * Math.sin((Math.PI * i) / n);
    _cresOuterX[i] = cx + dx * rOut;
    _cresOuterY[i] = cy + dy * rOut;
    _cresInnerX[i] = cx + dx * (rOut - w);
    _cresInnerY[i] = cy + dy * (rOut - w);
  }
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  ctx.globalAlpha = 0.85 * alpha;
  ctx.fillStyle = E.c1;
  ctx.beginPath();
  ctx.moveTo(_cresOuterX[0], _cresOuterY[0]);
  for (let i = 1; i <= n; i++) {
    ctx.lineTo(_cresOuterX[i], _cresOuterY[i]);
  }
  for (let i = n; i >= 0; i--) {
    ctx.lineTo(_cresInnerX[i], _cresInnerY[i]);
  }
  ctx.fill();

  ctx.globalAlpha = 0.9 * alpha;
  ctx.fillStyle = E.c2;
  ctx.beginPath();
  ctx.moveTo(_cresOuterX[0], _cresOuterY[0]);
  for (let i = 1; i <= n; i++) {
    ctx.lineTo(_cresOuterX[i], _cresOuterY[i]);
  }
  for (let i = n; i >= 0; i--) {
    const ox = _cresOuterX[i];
    const oy = _cresOuterY[i];
    ctx.lineTo(ox + (_cresInnerX[i] - ox) * 0.4, oy + (_cresInnerY[i] - oy) * 0.4);
  }
  ctx.fill();

  ctx.restore();
}

export interface SfParticle {
  active?: boolean;
  t: 'blood' | 'spark';
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  r: number;
  c?: string;
}

export interface SfDecal {
  x: number;
  w: number;
  a: number;
}

export interface SfGhost {
  snap: FighterSnapshot;
  age: number;
  life: number;
}

export interface SfFx {
  t: 'slash' | 'ring';
  x: number;
  y: number;
  f: 1 | -1;
  a0?: number;
  a1?: number;
  rIn?: number;
  rOut?: number;
  r0?: number;
  r1?: number;
  dur?: number;
  age: number;
  life: number;
  c: ShadowElement;
  flat?: number;
}

export interface SfProj {
  t: 'wave' | 'spear';
  x: number;
  y: number;
  vx: number;
  vy: number;
  f: 1 | -1;
  life?: number;
  dead?: boolean;
  hits?: Set<number>;
}
