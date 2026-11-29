import { DailyRewardState } from './dailyRewards';
import { HeroCustomState } from './customization';
import { EquippedGear, GearItem } from './gear';
import { BattleMapId } from './maps';
import { MissionsState } from './missions';
import { HeroSkillTreeState } from './skillTree';
import { LegendaryWeaponId } from './weapons';
import type { ElementKey, FighterRig } from './shadowFighter';
import type { LegendaryUltimateFxKind } from './legendaryKits';
import type { SkillSystemState, UniqueSkillRarity } from './uniqueSkills';

export type GameStatus =
  | 'INTRO'
  | 'LOBBY'
  | 'SELECT'
  | 'HERO_UPGRADE'
  | 'REALMS'
  | 'BOSSES'
  | 'SHOP_HUB'
  | 'DAILY_REWARDS'
  | 'PROFILE'
  | 'SETTINGS'
  | 'GEAR'
  | 'WEAPONS'
  | 'SKILL_TREE'
  | 'UNIQUE_SKILLS'
  | 'MISSIONS'
  | 'CUSTOMIZE'
  | 'PLAYING'
  | 'CHEST'
  | 'SHOP'
  | 'PAUSED'
  | 'VICTORY'
  | 'GAME_OVER';

export type GameMode = 'story' | 'endless';
export type ButtonSizeTier = 0 | 1 | 2;

export interface GameSettings {
  sound: boolean;
  musicEnabled: boolean;
  musicVolume: number;
  vibration: boolean;
  buttonSize: ButtonSizeTier;
}

export type WeaponKind =
  | 'fist'
  | 'scythe'
  | 'staff'
  | 'gun'
  | 'blade'
  | 'sword'
  | 'daggers'
  | 'hammer'
  | 'spear'
  | 'axe';

export type SkillSlot = '1' | '2' | '3';

export type SkillBehaviorKind =
  | 'rush'
  | 'ring'
  | 'spikes'
  | 'beam'
  | 'pull'
  | 'homing'
  | 'nova'
  | 'orbs'
  | 'icebeam'
  | 'freeze'
  | 'volley'
  | 'wave'
  | 'guard'
  | 'rain'
  | 'flameslash'
  | 'meteor'
  | 'inferno'
  | 'shuriken'
  | 'blink'
  | 'blizzard'
  | 'lightning'
  | 'hammerslam'
  | 'chain'
  | 'thrust'
  | 'roar'
  | 'dive'
  | 'dragon';

export interface HeroSkillDef {
  name: string;
  kind: SkillBehaviorKind;
  icon: string;
  dmg?: number;
  thickness?: number;
  radius?: number;
  freeze?: boolean;
  healPct?: number;
}

export type ShopUpgradeKey = 'damage' | 'health' | 'cooldown' | 'heal';

export interface UpgradeRanks {
  damage: number;
  health: number;
  cooldown: number;
}

export type HeroUpgradeStatKey = 'atkLv' | 'hpLv' | 'defLv' | 'spdLv';

export interface HeroUpgradeRank {
  atkLv: number;
  hpLv: number;
  defLv: number;
  spdLv: number;
}

export interface RunStartOptions {
  startStage?: number;
  bossOnly?: boolean;
  mapId?: BattleMapId;
}

export interface SaveData {
  bank: number;
  gems: number;
  unlockedIds: string[];
  bestStage: number;
  bestEndlessStage: number;
  mode: GameMode;
  endlessMap: BattleMapId;
  settings: GameSettings;
  inventory: GearItem[];
  equipped: EquippedGear;
  ownedWeapons: LegendaryWeaponId[];
  equippedWeapon: LegendaryWeaponId | null;
  ownedEquipment?: Record<string, number>;
  equippedWeaponId?: string | null;
  equippedArmorId?: string | null;
  skillTrees: Record<string, HeroSkillTreeState>;
  missions: MissionsState;
  customizations: Record<string, HeroCustomState>;
  dailyRewards: DailyRewardState;
  heroUpgrades?: Record<string, HeroUpgradeRank>;
  defeatedBossStages?: number[];
  skillSystem?: SkillSystemState;
}

export interface HeroDef {
  id: string;
  name: string;
  title?: string;
  isUltraRare?: boolean;
  isExclusiveLegendary?: boolean;
  unlockCost: number;
  color: string;
  bgTop: string;
  bgBottom: string;
  weapon: WeaponKind;
  weaponLabel?: string;
  baseHp: number;
  baseAttack?: number;
  baseDefense?: number;
  moveSpeed: number;
  skills: [HeroSkillDef, HeroSkillDef, HeroSkillDef];
  roleHint: string;
}

export interface HudSnapshot {
  heroId: string;
  heroName: string;
  heroColor: string;
  skills: [HeroSkillDef, HeroSkillDef, HeroSkillDef];
  hp: number;
  maxHp: number;
  rage: number;
  ultTimerMs: number;
  ultMaxMs: number;
  gold: number;
  upgrades: UpgradeRanks;
  stage: number;
  maxStage: number;
  mode: GameMode;
  mapId: BattleMapId;
  mapName: string;
  mapHazard: string;
  kills: number;
  targetKills: number;
  totalKills: number;
  hits: number;
  maxHits: number;
  elapsedMs: number;
  dashCdMs: number;
  dashMaxCdMs: number;
  skillCdsMs: [number, number, number];
  skillMaxCdsMs: [number, number, number];
  bossActive: boolean;
  bossIsEpic: boolean;
  bossName: string;
  bossHp: number;
  bossMaxHp: number;
  bossEnraged: boolean;
  stageBannerTimerMs: number;
  itemsFound: number;
  toastText: string | null;
  toastColor: string;
  playerLevel: number;
  shieldHp: number;
  maxShieldHp: number;
  speedBoostMs: number;
  uniqueSkillCdMs: number;
  uniqueSkillMaxCdMs: number;
  uniqueSkillUnlockedSystem: boolean;
  uniqueSkill: {
    id: string;
    name: string;
    rarity: UniqueSkillRarity;
    color: string;
    level: number;
    iconKey: string;
  } | null;
  legendaryKit?: {
    activeName: string;
    activeDmgPct: number;
    activeCooldownMs: number;
    ultimateName: string;
    ultimateSubLabel: string;
    ultimateDmgPct: number;
    ultimateCooldownMs: number;
  } | null;
}

export interface HudDamageEvent {
  id: number;
  x: number;
  y: number;
  amount: string;
  crit: boolean;
}

export interface HudLevelUpStat {
  label: string;
  prev: string | number;
  next: string | number;
}

export interface HudLevelUpPayload {
  level: number;
  stats: HudLevelUpStat[];
}

export interface RunSummary {
  outcome: 'VICTORY' | 'GAME_OVER';
  isFinalVictory: boolean;
  heroId: string;
  heroName: string;
  heroColor: string;
  elapsedMs: number;
  stageTimeMs: number;
  stageReached: number;
  maxStage: number;
  mode: GameMode;
  totalKills: number;
  stageKills: number;
  goldEarned: number;
  stageGold: number;
  bankTotal: number;
  bestStage: number;
  bestEndlessStage: number;
  itemsFound: number;
  maxHits: number;
  hpRemaining: number;
  hpMax: number;
  hpLeftPct: number;
  stars: 1 | 2 | 3;
  isNewBest: boolean;
  bestTimeMs: number | null;
}

export interface Player {
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  moveSpeed: number;
  rage: number;
  face: 1 | -1;
  grounded: boolean;
  coyoteMs: number;
  atkTimerMs: number;
  atkDurationMs: number;
  atkCooldownMs: number;
  comboStep: 1 | 2 | 3;
  comboWindowMs: number;
  hitIdsThisSwing: Set<number>;
  dashTimerMs: number;
  dashCooldownMs: number;
  invulnMs: number;
  guardMs: number;
  rushActive: boolean;
  rushHitIds: Set<number>;
  walkPhase: number;
  ultTimerMs: number;
  skillCdsMs: [number, number, number];
  shieldHp: number;
  maxShieldHp: number;
  speedBoostMs: number;
  speedBoostPct: number;
  uniqueSkillCdMs: number;
  uniqueSkillMaxCdMs: number;
  trail: Array<{ x: number; y: number; face: 1 | -1; lifeMs: number; maxLifeMs: number }>;
}

export type EnemyKind = 'fiend' | 'hound' | 'bat' | 'archer' | 'boss';

export interface Enemy {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  kx: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  speed: number;
  dmg: number;
  attackCooldownMs: number;
  hitFlashMs: number;
  freezeMs: number;
  stunMs: number;
  slowMs?: number;
  defense: number;
  burnMs: number;
  burnTickMs: number;
  burnDmg: number;
  orbHitCdMs: number;
  phase: number;
  swoopMs: number;
  bossTimerMs: number;
  bossNextAction: 'dash' | 'slam' | 'volley';
  slamTelegraphMs: number;
  slamMaxTelegraphMs: number;
  dashTelegraphMs: number;
  dashMaxTelegraphMs: number;
  dashActiveMs: number;
  dashDir: 1 | -1;
  dashHitPlayer: boolean;
  bossEnragedTriggered: boolean;
  teleportMs: number;
  teleportCooldownMs: number;
  rig: FighterRig;
  dead?: boolean;
  deadTimerMs?: number;
  killCounted?: boolean;
}

export interface Projectile {
  id: number;
  fromPlayer: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  dmg: number;
  color: string;
  lifeMs: number;
  homing?: boolean;
  pierce?: boolean;
  wave?: boolean;
  rain?: boolean;
  shuriken?: boolean;
  meteor?: boolean;
  freezeHit?: boolean;
  stunMs?: number;
  slowMs?: number;
  burnMs?: number;
  burnDmg?: number;
  ignoreDefPct?: number;
  isSkill?: boolean;
  delayMs?: number;
  hitIds?: Set<number>;
}

export interface CoinDrop {
  kind: 'gold' | 'heal' | 'item';
  item?: GearItem;
  x: number;
  y: number;
  vx: number;
  vy: number;
  ageMs: number;
  value: number;
}

export interface VisualEffect {
  kind:
    | 'beam'
    | 'ring'
    | 'ering'
    | 'ult'
    | 'spikes'
    | 'spike'
    | 'pull'
    | 'orbs'
    | 'inferno'
    | 'blizzard'
    | 'lightning'
    | 'chain'
    | 'dragon'
    | 'sanctuary'
    | 'eclipse'
    | 'voidrift'
    | LegendaryUltimateFxKind;
  x: number;
  y: number;
  face: 1 | -1;
  radius: number;
  maxRadius?: number;
  dmg?: number;
  color?: string;
  secondaryColor?: string;
  thickness?: number;
  freeze?: boolean;
  stunMs?: number;
  slowMs?: number;
  burnMs?: number;
  burnDmg?: number;
  lifestealPct?: number;
  ignoreDefPct?: number;
  healPct?: number;
  spikeIndex?: number;
  orbAngle?: number;
  points?: Array<{ x: number; y: number }>;
  lifeMs: number;
  maxLifeMs: number;
  tickAccumMs: number;
  done: boolean;
}

export interface DamageNumber {
  active?: boolean;
  x: number;
  y: number;
  text: string;
  color: string;
  big?: boolean;
  lifeMs: number;
  maxLifeMs: number;
}

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravityScale?: number;
  size: number;
  lifeMs: number;
  maxLifeMs: number;
  color: string;
}

export interface FallingRock {
  x: number;
  y: number;
  vy: number;
  radius: number;
  telegraphMs: number;
  maxTelegraphMs: number;
  impacted: boolean;
}

export interface ShadowGameActions {
  atk: () => void;
  jump: () => void;
  dash: () => void;
  s1: () => void;
  s2: () => void;
  s3: () => void;
  ult: () => void;
  uniqueSkill: () => void;
}

export interface ShadowGameApi {
  player: FighterRig;
  enemies: Enemy[];
  setElement: (key: ElementKey) => void;
  actions: ShadowGameActions;
}

export interface ShadowLobbyHero {
  key: string;
  heroId: string;
  name: string;
  title: string;
  el: ElementKey;
  weapon: WeaponKind;
  pwr: number;
  owned: boolean;
  cost: number;
}

export interface ShadowLobbyState {
  gold: number;
  gems: number;
  level: number;
  xp: number;
  best: string;
  endless: number;
  mode: GameMode;
  dailyClaimed: boolean;
  missionsReady: number;
  armory: string;
  weapons: string;
  heroIdx: number;
}

export interface ShadowLobbyApi {
  STATE: ShadowLobbyState;
  HEROES: ShadowLobbyHero[];
  refresh: () => void;
  onPlay?: (mode: GameMode, heroKey: string) => void;
  onOpen?: (section: string) => void;
}

declare global {
  interface Window {
    Game?: ShadowGameApi;
    Lobby?: ShadowLobbyApi;
    onGameHit?: (
      amt: number,
      comboN: number,
      screenX?: number,
      screenY?: number,
      crit?: boolean
    ) => void;
    onPlayerHurt?: (hp: number) => void;
  }
}

