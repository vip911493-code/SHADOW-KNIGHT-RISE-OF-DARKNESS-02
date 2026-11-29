import { SoundEngine } from './audio';
import {
  ALL_ROSTER_IDS,
  PLAYABLE_ROSTER_HEROES,
  TEMP_UNLOCK_ALL_FOR_TESTING,
  findAnyHeroById,
  findRosterHeroById,
  getAllKnownHeroIds,
} from './characterRoster';
import { ChestRewardRoll, rollChestRewards } from './chest';
import {
  CustomOptionId,
  CustomizeTab,
  HeroCustomState,
  cloneHeroCustomState,
  getCustomOptionDef,
  getEmptyHeroCustomState,
  sanitizeHeroCustomState,
} from './customization';
import {
  DAILY_REWARD_SCHEDULE,
  canClaimDailyReward,
  createFreshDailyRewardState,
  getActiveDailyDayIndex,
  sanitizeDailyRewardState,
} from './dailyRewards';
import {
  BAG_CAPACITY,
  GEAR_SELL_PRICES,
  GearBonus,
  GearItem,
  GearSlot,
  RARITY_COLORS,
  SLOT_ICONS,
  formatGearStat,
  getGearBonus,
  rollGearItem,
  sanitizeGearItem,
} from './gear';
import {
  DASH_MAX_CD_MS,
  HeroUpgradeBonuses,
  MAX_HERO_UPGRADE_LV,
  SKILL_MAX_CDS_MS,
  getHeroUpgradeBonuses,
  getHeroUpgradeCost,
  sanitizeHeroUpgradeRank,
} from './heroes';
import {
  BATTLE_MAPS,
  BattleMapDef,
  BattleMapId,
  LAVA_PIT_CENTERS,
  LAVA_PIT_HALF_W,
  getBattleMapDef,
  getStoryMapForStage,
  isBattleMapId,
} from './maps';
import {
  ComboAttackDef,
  ENEMY_ELEMENT,
  E_HURT,
  E_STRIKE,
  E_WINDUP,
  ElementKey,
  FighterRig,
  P_CAST,
  P_DASH,
  P_RAISE,
  P_air,
  P_idle,
  P_run,
  P_walk,
  SF_SCALE,
  SHADOW_ELEMENTS,
  SK_WAVE,
  SfDecal,
  SfFx,
  SfGhost,
  SfParticle,
  SfProj,
  ShadowElement,
  TAU,
  crescent,
  drawFighter,
  drawSeg,
  easeOutCubic,
  getComboDef,
  getElementForHero,
  getShadowWeaponForHero,
  hexA,
  idlePose,
  joints,
  normPose,
  poseLerp,
  updCloth,
} from './shadowFighter';
import {
  ButtonSizeTier,
  CoinDrop,
  DamageNumber,
  Enemy,
  FallingRock,
  GameMode,
  GameSettings,
  GameStatus,
  HeroDef,
  HeroUpgradeRank,
  HeroUpgradeStatKey,
  HudDamageEvent,
  HudLevelUpPayload,
  HudSnapshot,
  Particle,
  Player,
  Projectile,
  RunStartOptions,
  RunSummary,
  ShadowGameActions,
  SaveData,
  ShopUpgradeKey,
  SkillSlot,
  UpgradeRanks,
  VisualEffect,
} from './types';
import {
  MissionMetric,
  cloneMissionsState,
  createFreshMissionsState,
  ensureMissionsReset,
  getLocalDateKey,
  sanitizeMissionsState,
} from './missions';
import {
  HeroSkillTreeState,
  SKILL_RESET_COST,
  SkillNodeId,
  SkillTreeBonus,
  canUnlockSkillNode,
  getEmptySkillTreeState,
  getSkillNodeDef,
  getSkillTreeBonus,
  sanitizeSkillTreeState,
} from './skillTree';
import {
  LEGENDARY_WEAPONS,
  LegendaryWeaponId,
  getLegendaryWeapon,
  isLegendaryWeaponId,
} from './weapons';
import {
  SKILL_SYSTEM_UNLOCK_LEVEL,
  SPIN_COIN_COST,
  SPIN_GEM_COST,
  SpinWheelResult,
  cloneSkillSystemState,
  createFreshSkillSystemState,
  findUniqueSkill,
  getEffectiveSkillSystemLevel,
  getEquippedUniqueSkillForHero,
  getMaxUpgradeableSkillLevel,
  getNextSkillCapPlayerLevel,
  getSkillUpgradeCost,
  getUniqueSkillStats,
  getXpForNextPlayerLevel,
  isUniqueSkillSystemUnlocked,
  rollSpinWheelSkill,
  sanitizeSkillSystemState,
} from './uniqueSkills';

export const LOGICAL_W = 960;
export const LOGICAL_H = 540;
export const GROUND_Y = 420;
export const WORLD_W = 2400;
export const ULT_TRANSFORM_DURATION_MS = 10000;
const MAX_STAGE = 5;
const MAX_PARTICLES = 220;
const BEST_TIME_KEY_PREFIX = 'shadow_knight_best_v2_';
const SAVE_KEY = 'shadow_knight_save_v1';

const BOSS_TITLES: Record<number, string> = {
  1: 'Stone Brute',
  2: 'Void Mage',
  3: 'Wolf Lord',
  4: 'Blood Titan',
  5: 'Shadow King',
};

const BOSS_COLORS: Record<number, string> = {
  1: '#ff9900',
  2: '#cc55ff',
  3: '#ffaa33',
  4: '#ff5555',
  5: '#88ffff',
};

interface EngineCallbacks {
  onHudUpdate: (hud: HudSnapshot) => void;
  onChestOpen: (chest: ChestRewardRoll, hud: HudSnapshot) => void;
  onShopOpen: (hud: HudSnapshot) => void;
  onRunEnd: (summary: RunSummary) => void;
  onDamagePopup?: (event: HudDamageEvent) => void;
  onLevelUp?: (payload: HudLevelUpPayload) => void;
}

export class ShadowKnightEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private sound: SoundEngine;
  private callbacks: EngineCallbacks;

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private hudEmitAccumMs = 0;

  private status: GameStatus = 'SELECT';
  private hero: HeroDef = PLAYABLE_ROSTER_HEROES[0];

  private player!: Player;
  private enemies: Enemy[] = [];
  private projectiles: Projectile[] = [];
  private coins: CoinDrop[] = [];
  private fx: VisualEffect[] = [];
  private particles: Particle[] = [];
  private damageNumbers: DamageNumber[] = [];

  private nextEnemyId = 1;
  private nextProjectileId = 1;
  private nextDamagePopupId = 1;

  private camX = 0;
  private stage = 1;
  private kills = 0;
  private targetKills = 11;
  private totalKills = 0;
  private gold = 0;
  private goldEarned = 0;
  private goldBanked = 0;
  private upgrades: UpgradeRanks = { damage: 0, health: 0, cooldown: 0 };
  private saveData: SaveData = {
    bank: 0,
    gems: 0,
    unlockedIds: TEMP_UNLOCK_ALL_FOR_TESTING
      ? Array.from(new Set([...ALL_ROSTER_IDS, 'blood-fist', 'void-reaper']))
      : ['blood-fist', 'void-reaper', 'shadow-knight', 'flame-warrior'],
    bestStage: 0,
    bestEndlessStage: 0,
    mode: 'story',
    endlessMap: 'lava-world',
    settings: {
      sound: true,
      musicEnabled: true,
      musicVolume: 0.72,
      vibration: true,
      buttonSize: 1,
    },
    inventory: [],
    equipped: { w: null, a: null, r: null },
    ownedWeapons: [],
    equippedWeapon: null,
    skillTrees: {},
    missions: createFreshMissionsState(),
    customizations: {},
    dailyRewards: createFreshDailyRewardState(),
    heroUpgrades: {},
    defeatedBossStages: [],
    skillSystem: createFreshSkillSystemState(),
  };
  private fallingRocks: FallingRock[] = [];
  private rockSpawnTimerMs = 2000;
  private lavaHazardCdMs = 0;
  private runGearBonus: GearBonus = { atkPct: 0, hpPct: 0, critPct: 0 };
  private runSkillBonus: SkillTreeBonus = getSkillTreeBonus();
  private runUpgradeBonus: HeroUpgradeBonuses = getHeroUpgradeBonuses();
  private forcedMapId: BattleMapId | null = null;
  private lastRunOptions: RunStartOptions | undefined = undefined;
  private reviveUsed = false;
  private goldFraction = 0;
  private itemsFound = 0;
  private toastText: string | null = null;
  private toastColor = '#ffffff';
  private toastTimerMs = 0;

  private bossId: number | null = null;
  private stageBannerTimerMs = 0;
  private spawnTimerMs = 800;
  private elapsedMs = 0;
  private ambientTimeSec = 0;

  private hits = 0;
  private maxHits = 0;
  private hitDecayMs = 0;
  private rageLock = false;

  private hitstopMs = 0;
  private shakeIntensity = 0;
  private redFlash = 0;
  private ultDark = 0;
  private endDelayMs = 0;
  private pendingOutcome: 'VICTORY' | 'GAME_OVER' | null = null;
  private pendingShopDelayMs = 0;
  private pendingShop = false;
  private pendingBossVictoryMs = 0;
  private victoryFlashAlpha = 0;
  private stageStartElapsedMs = 0;
  private stageStartKills = 0;
  private stageStartGoldEarned = 0;
  private pendingChest: ChestRewardRoll | null = null;
  private pendingChestClaimed = false;

  private activeElement: ShadowElement = SHADOW_ELEMENTS.void;
  private fighter!: FighterRig;
  private sfParticles: SfParticle[] = [];
  private sfDecals: SfDecal[] = [];
  private sfGhosts: SfGhost[] = [];
  private sfFx: SfFx[] = [];
  private sfProjs: SfProj[] = [];
  private atkQueued = false;
  private ultCooldownMs = 0;

  private held = {
    left: false,
    right: false,
    jump: false,
    attack: false,
    joyX: 0,
    joyY: 0,
  };

  private cssWidth = LOGICAL_W;
  private cssHeight = LOGICAL_H;
  private dpr = 1;

  public readonly actions: ShadowGameActions = {
    atk: () => {
      if (this.status !== 'PLAYING') return;
      this.atkQueued = true;
    },
    jump: () => {
      if (this.status !== 'PLAYING') return;
      const c = this.fighter;
      if (!['idle', 'run', 'air'].includes(c.state)) return;
      if (c.ground) {
        c.vy = -SF_SCALE * 24;
        c.ground = false;
        this.player.grounded = false;
        this.sound.playJump();
      } else if (!c.dj) {
        c.vy = -SF_SCALE * 20;
        c.dj = true;
        this.sound.playJump();
        this.sfFx.push({
          t: 'ring',
          x: c.x,
          y: c.y,
          f: c.f,
          r0: SF_SCALE * 0.3,
          r1: SF_SCALE * 2,
          age: 0,
          life: 0.3,
          c: this.activeElement,
          flat: 0.35,
        });
      }
    },
    dash: () => {
      if (this.status !== 'PLAYING') return;
      const c = this.fighter;
      const p = this.player;
      if (p.dashCooldownMs > 0 || ['cast', 'spin', 'volley'].includes(c.state)) return;
      p.dashCooldownMs = this.getEffectiveDashMaxCd();
      const ax = this.getMoveAxis();
      if (Math.abs(ax) > 0.15) {
        c.f = ax > 0 ? 1 : -1;
        p.face = c.f;
      }
      p.invulnMs = Math.max(p.invulnMs, 260);
      c.set('dash');
      c.gt = 0;
      this.sound.playDash();
    },
    s1: () => this.executeHeroSkill(0),
    s2: () => this.executeHeroSkill(1),
    s3: () => this.executeHeroSkill(2),
    ult: () => {
      if (this.status !== 'PLAYING') return;
      const c = this.fighter;
      const p = this.player;
      if (this.ultCooldownMs > 0 || ['cast', 'spin', 'volley'].includes(c.state)) return;
      const maxCd = this.getEffectiveUltMaxCd();
      this.ultCooldownMs = maxCd;
      p.rage = 0;
      p.ultTimerMs = 1600;
      p.invulnMs = Math.max(p.invulnMs, 1750);
      c.set('spin');
      c.tick = 0;
      c.blast = false;
      this.shakeIntensity = Math.max(this.shakeIntensity, 6);
      this.sound.playUlt();
      this.vibrate(90);
      this.recordMissionProgress('ultimates', 1);
      this.emitHud(true);
    },
    uniqueSkill: () => this.executeUniqueSkill(),
  };

  constructor(
    canvas: HTMLCanvasElement,
    sound: SoundEngine,
    callbacks: EngineCallbacks
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.sound = sound;
    this.callbacks = callbacks;

    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 3,
        lifeMs: 0,
        maxLifeMs: 1,
        color: '#ffffff',
      });
    }

    this.loadSaveData();
    this.sound.setMuted(!this.saveData.settings.sound);
    this.sound.setMusicMuted(!this.saveData.settings.musicEnabled);
    this.sound.setMusicVolume(this.saveData.settings.musicVolume);
    this.resetWorld(PLAYABLE_ROSTER_HEROES[0]);
    this.handleResize();
    this.registerWindowGameApi();
  }

  private registerWindowGameApi() {
    if (typeof window === 'undefined') return;
    window.Game = {
      player: this.fighter,
      enemies: this.enemies,
      setElement: (key: ElementKey) => this.setElement(key),
      actions: this.actions,
    };
  }

  public setElement(key: ElementKey) {
    const el = SHADOW_ELEMENTS[key];
    if (!el) return;
    this.activeElement = el;
    if (this.fighter) {
      this.fighter.el = el;
    }
    this.emitHud(true);
  }

  public startLoop() {
    if (this.rafId !== null) return;
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public stopLoop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (typeof window !== 'undefined' && window.Game?.actions === this.actions) {
      delete window.Game;
    }
  }

  public handleResize() {
    const rect = this.canvas.getBoundingClientRect();
    this.cssWidth = Math.max(1, this.canvas.clientWidth || rect.width || window.innerWidth);
    this.cssHeight = Math.max(1, this.canvas.clientHeight || rect.height || window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.cssWidth * this.dpr);
    this.canvas.height = Math.round(this.cssHeight * this.dpr);
  }

  public setStatus(status: GameStatus) {
    this.status = status;
    if (status !== 'PLAYING') {
      this.clearHeldInputs();
    }
  }

  public setPreviewHero(hero: HeroDef) {
    this.hero = hero;
  }

  public startNewRun(hero: HeroDef, options?: RunStartOptions) {
    this.lastRunOptions = options ? { ...options } : undefined;
    this.resetWorld(hero, options);
    this.status = 'PLAYING';
    this.stageBannerTimerMs = 2000;
    if (options?.bossOnly) {
      this.spawnBoss();
      this.showToast(`${this.getBossTitle(this.stage)} Approaches!`, this.getBossColor(this.stage));
    }
    this.emitHud(true);
  }

  public restartLastRun() {
    this.startNewRun(this.hero, this.lastRunOptions);
  }

  public getUpgradeCost(key: ShopUpgradeKey): number {
    if (key === 'heal') return 40;
    if (key === 'cooldown') return 50 + this.upgrades.cooldown * 40;
    if (key === 'damage') return 40 + this.upgrades.damage * 30;
    return 40 + this.upgrades.health * 30;
  }

  public buyUpgrade(key: ShopUpgradeKey): boolean {
    const cost = this.getUpgradeCost(key);
    if (this.gold < cost) return false;

    if (key === 'heal') {
      if (this.player.hp >= this.player.maxHp) return false;
      this.gold -= cost;
      this.player.hp = this.player.maxHp;
    } else {
      if (this.upgrades[key] >= 5) return false;
      this.gold -= cost;
      this.upgrades = { ...this.upgrades, [key]: this.upgrades[key] + 1 };
      if (key === 'health') {
        this.player.maxHp += 400;
        this.player.hp += 400;
      }
    }

    this.sound.playPurchase();
    this.emitHud(true);
    return true;
  }

  public proceedFromShop() {
    if (this.status !== 'SHOP') return;
    const prevLevel = this.stage;
    const prevMaxHp = this.player.maxHp;
    const prevHp = Math.max(0, Math.ceil(this.player.hp));
    const prevAtkPct =
      this.upgrades.damage * 20 + this.runGearBonus.atkPct + this.runSkillBonus.dmgPct;
    const prevSp = this.saveData.skillTrees[this.hero.id]?.points ?? 0;

    this.stage += 1;
    this.forcedMapId = null;
    this.player.x = 240;
    this.camX = 0;
    this.player.hp = Math.min(this.player.maxHp, this.player.hp + 500);
    this.status = 'PLAYING';
    this.beginStage();

    const lv5Unlocked = this.awardPlayerXp(90, this.hero.id);

    if (this.callbacks.onLevelUp) {
      this.status = 'PAUSED';
      this.sound.playLevelUp();
      const statsRows = [
        { label: 'Stage Level', prev: prevLevel, next: this.stage },
        { label: 'HP Restored', prev: prevHp, next: Math.ceil(this.player.hp) },
        { label: 'Max HP', prev: prevMaxHp, next: this.player.maxHp },
        { label: 'ATK Bonus', prev: `+${prevAtkPct}%`, next: `+${prevAtkPct}%` },
        { label: 'Skill Points', prev: prevSp, next: prevSp },
      ];
      if (lv5Unlocked) {
        statsRows.push({
          label: 'Unique Skills',
          prev: 'Locked',
          next: 'Unlocked +1 Spin!',
        });
      }
      this.callbacks.onLevelUp({
        level: this.stage,
        stats: statsRows,
      });
    }
  }

  public continueFromVictory() {
    if (this.status !== 'VICTORY') return;
    const isFinalStage = this.stage >= MAX_STAGE && this.saveData.mode !== 'endless';
    const chest = rollChestRewards(
      this.stage,
      isFinalStage,
      this.hero.id,
      this.saveData
    );
    this.pendingChest = chest;
    this.pendingChestClaimed = false;
    this.status = 'CHEST';
    this.clearHeldInputs();
    this.callbacks.onChestOpen(chest, this.buildHudSnapshot());
  }

  public claimPendingChest(): { save: SaveData; message: string | null } {
    if (!this.pendingChest || this.pendingChestClaimed) {
      return { save: this.getSaveData(), message: null };
    }
    this.pendingChestClaimed = true;
    let nextBank = this.saveData.bank;
    let nextGems = this.saveData.gems;
    let nextInv = [...this.saveData.inventory];
    let nextOwnedWeapons = [...this.saveData.ownedWeapons];
    const nextCustomizations = { ...this.saveData.customizations };
    let note: string | null = null;

    for (const card of this.pendingChest.cards) {
      if (card.kind === 'gold') {
        nextBank += card.amount;
        this.gold += card.amount;
        this.recordMissionProgress('gold', card.amount);
      } else if (card.kind === 'gems') {
        nextGems += card.amount;
      } else if (card.kind === 'item') {
        if (
          (card.itemKind === 'skin' || card.itemKind === 'aura') &&
          card.customId &&
          card.heroId
        ) {
          const prevHeroCustom =
            nextCustomizations[card.heroId] ?? getEmptyHeroCustomState();
          if (!prevHeroCustom.unlocked.includes(card.customId)) {
            nextCustomizations[card.heroId] = {
              unlocked: [...prevHeroCustom.unlocked, card.customId],
              equipped: { ...prevHeroCustom.equipped },
            };
          }
        } else if (
          card.itemKind === 'legendary-weapon' &&
          card.legendaryWeaponId
        ) {
          if (!nextOwnedWeapons.includes(card.legendaryWeaponId)) {
            nextOwnedWeapons = [...nextOwnedWeapons, card.legendaryWeaponId];
          }
        } else if (card.itemKind === 'gear-weapon' && card.gearItem) {
          this.itemsFound += 1;
          if (nextInv.length < BAG_CAPACITY) {
            nextInv = [...nextInv, card.gearItem];
          } else {
            const sellVal = GEAR_SELL_PRICES[card.gearItem.rarity] ?? 10;
            nextBank += sellVal;
            note = `Bag full — auto-sold ${card.gearItem.name} (+${sellVal}g)`;
          }
        }
      }
    }

    this.saveData = {
      ...this.saveData,
      bank: nextBank,
      gems: nextGems,
      inventory: nextInv,
      ownedWeapons: nextOwnedWeapons,
      customizations: nextCustomizations,
    };
    this.persistSaveData();
    this.sound.playUnlock();
    this.vibrate(45);
    this.emitHud(true);

    return { save: this.getSaveData(), message: note };
  }

  public proceedFromChest(action: 'continue' | 'replay' | 'menu') {
    if (this.pendingChest && !this.pendingChestClaimed) {
      this.claimPendingChest();
    }
    const wasFinal = this.pendingChest?.isFinalStage ?? false;
    this.pendingChest = null;
    this.pendingChestClaimed = false;

    if (action === 'menu') {
      this.status = 'SELECT';
      this.clearHeldInputs();
      return;
    }

    if (wasFinal) {
      if (action === 'replay') {
        this.startNewRun(this.hero);
      } else {
        this.status = 'SELECT';
        this.clearHeldInputs();
      }
      return;
    }

    this.status = 'SHOP';
    this.clearHeldInputs();
    this.callbacks.onShopOpen(this.buildHudSnapshot());
  }

  public getSaveData(): SaveData {
    return {
      bank: this.saveData.bank,
      gems: this.saveData.gems,
      unlockedIds: [...this.saveData.unlockedIds],
      bestStage: this.saveData.bestStage,
      bestEndlessStage: this.saveData.bestEndlessStage,
      mode: this.saveData.mode,
      endlessMap: this.saveData.endlessMap,
      settings: { ...this.saveData.settings },
      inventory: this.saveData.inventory.map((it) => ({ ...it })),
      equipped: {
        w: this.saveData.equipped.w ? { ...this.saveData.equipped.w } : null,
        a: this.saveData.equipped.a ? { ...this.saveData.equipped.a } : null,
        r: this.saveData.equipped.r ? { ...this.saveData.equipped.r } : null,
      },
      ownedWeapons: [...this.saveData.ownedWeapons],
      equippedWeapon: this.saveData.equippedWeapon,
      skillTrees: Object.fromEntries(
        Object.entries(this.saveData.skillTrees).map(([k, v]) => [
          k,
          { points: v.points, unlocked: [...v.unlocked] },
        ])
      ),
      missions: cloneMissionsState(this.saveData.missions),
      customizations: Object.fromEntries(
        Object.entries(this.saveData.customizations).map(([k, v]) => [
          k,
          cloneHeroCustomState(v),
        ])
      ),
      dailyRewards: { ...this.saveData.dailyRewards },
      heroUpgrades: Object.fromEntries(
        Object.entries(this.saveData.heroUpgrades ?? {}).map(([k, v]) => [
          k,
          { ...v },
        ])
      ),
      defeatedBossStages: [...(this.saveData.defeatedBossStages ?? [])],
      skillSystem: cloneSkillSystemState(this.saveData.skillSystem),
    };
  }

  private checkLv5UnlockGrant(heroId: string): boolean {
    const sys = sanitizeSkillSystemState(this.saveData.skillSystem);
    const effectiveLv = getEffectiveSkillSystemLevel(heroId, this.saveData);
    if (effectiveLv >= SKILL_SYSTEM_UNLOCK_LEVEL && !sys.lv5BonusGranted) {
      this.saveData = {
        ...this.saveData,
        skillSystem: {
          ...sys,
          lv5BonusGranted: true,
          freeSpins: sys.freeSpins + 1,
        },
      };
      this.persistSaveData();
      this.sound.playLevelUp();
      this.showToast('Level 5! Unique Skill Spin Wheel Unlocked (+1 Free Spin)!', '#fbbf24');
      return true;
    }
    return false;
  }

  private awardPlayerXp(amount: number, heroId: string): boolean {
    if (amount <= 0) return false;
    const prevSys = sanitizeSkillSystemState(this.saveData.skillSystem);
    let lv = prevSys.playerLevel;
    let xp = prevSys.playerXp + Math.round(amount);
    let leveledUp = false;
    while (lv < 100) {
      const req = getXpForNextPlayerLevel(lv);
      if (xp >= req) {
        xp -= req;
        lv += 1;
        leveledUp = true;
      } else {
        break;
      }
    }
    this.saveData = {
      ...this.saveData,
      skillSystem: {
        ...prevSys,
        playerLevel: lv,
        playerXp: xp,
      },
    };
    const grantedLv5 = this.checkLv5UnlockGrant(heroId);
    if (leveledUp && !grantedLv5) {
      this.showToast(`Level ${lv} Reached!`, '#fde047');
    }
    this.persistSaveData();
    return grantedLv5;
  }

  public spinSkillWheel(
    currency: 'free' | 'coins' | 'gems',
    heroId: string
  ): {
    ok: boolean;
    message: string;
    result: SpinWheelResult | null;
    save: SaveData;
  } {
    const sys = sanitizeSkillSystemState(this.saveData.skillSystem);
    const effectiveLv = getEffectiveSkillSystemLevel(heroId, this.saveData);
    if (effectiveLv < SKILL_SYSTEM_UNLOCK_LEVEL) {
      return {
        ok: false,
        message: `Reach Level ${SKILL_SYSTEM_UNLOCK_LEVEL} to unlock the Skill Spin Wheel (currently Lv ${effectiveLv}).`,
        result: null,
        save: this.getSaveData(),
      };
    }

    let nextBank = this.saveData.bank;
    let nextGems = this.saveData.gems;
    let nextFreeSpins = sys.freeSpins;

    if (currency === 'free') {
      if (nextFreeSpins < 1) {
        return {
          ok: false,
          message: 'No Free Spins remaining. Spin with Gold or Gems!',
          result: null,
          save: this.getSaveData(),
        };
      }
      nextFreeSpins -= 1;
    } else if (currency === 'coins') {
      if (nextBank < SPIN_COIN_COST) {
        return {
          ok: false,
          message: `Need ${SPIN_COIN_COST} Gold to spin (you have ${nextBank}g).`,
          result: null,
          save: this.getSaveData(),
        };
      }
      nextBank -= SPIN_COIN_COST;
    } else {
      if (nextGems < SPIN_GEM_COST) {
        return {
          ok: false,
          message: `Need ${SPIN_GEM_COST} Gems to spin (you have ${nextGems} Gems).`,
          result: null,
          save: this.getSaveData(),
        };
      }
      nextGems -= SPIN_GEM_COST;
    }

    const result = rollSpinWheelSkill(sys.unlockedSkills);
    const nextUnlocked = { ...sys.unlockedSkills };
    const nextEquipped = { ...sys.equippedSkillByHero };
    let nextFragments = sys.fragments;

    if (result.isDuplicate) {
      nextFragments += result.fragmentsGained;
    } else {
      nextUnlocked[result.skill.id] = { level: 1 };
      if (!nextEquipped[heroId]) {
        nextEquipped[heroId] = result.skill.id;
      }
    }

    this.saveData = {
      ...this.saveData,
      bank: nextBank,
      gems: nextGems,
      skillSystem: {
        ...sys,
        freeSpins: nextFreeSpins,
        fragments: nextFragments,
        unlockedSkills: nextUnlocked,
        equippedSkillByHero: nextEquipped,
      },
    };
    this.persistSaveData();
    this.sound.playSpinWin(result.rarity);

    const msg = result.isDuplicate
      ? `Duplicate ${result.skill.name} converted into +${result.fragmentsGained} Skill Fragments!`
      : `Unlocked ${result.skill.rarity} Skill: ${result.skill.name}!`;

    return {
      ok: true,
      message: msg,
      result,
      save: this.getSaveData(),
    };
  }

  public equipUniqueSkill(
    heroId: string,
    skillId: string | null
  ): { ok: boolean; message: string; save: SaveData } {
    const sys = sanitizeSkillSystemState(this.saveData.skillSystem);
    const effectiveLv = getEffectiveSkillSystemLevel(heroId, this.saveData);
    if (effectiveLv < SKILL_SYSTEM_UNLOCK_LEVEL) {
      return {
        ok: false,
        message: `Reach Level ${SKILL_SYSTEM_UNLOCK_LEVEL} to equip Unique Skills.`,
        save: this.getSaveData(),
      };
    }

    if (skillId !== null) {
      const def = findUniqueSkill(skillId);
      if (!def || !sys.unlockedSkills[skillId]) {
        return {
          ok: false,
          message: 'Unlock this Unique Skill from the Spin Wheel first.',
          save: this.getSaveData(),
        };
      }
      const nextEq = { ...sys.equippedSkillByHero, [heroId]: skillId };
      this.saveData = {
        ...this.saveData,
        skillSystem: { ...sys, equippedSkillByHero: nextEq },
      };
      this.persistSaveData();
      this.sound.playPurchase();
      return {
        ok: true,
        message: `Equipped ${def.name}!`,
        save: this.getSaveData(),
      };
    }

    const nextEq = { ...sys.equippedSkillByHero, [heroId]: null };
    this.saveData = {
      ...this.saveData,
      skillSystem: { ...sys, equippedSkillByHero: nextEq },
    };
    this.persistSaveData();
    this.sound.playCoin();
    return {
      ok: true,
      message: 'Unequipped Unique Skill.',
      save: this.getSaveData(),
    };
  }

  public upgradeUniqueSkill(
    skillId: string,
    heroId: string
  ): { ok: boolean; message: string; save: SaveData } {
    const sys = sanitizeSkillSystemState(this.saveData.skillSystem);
    const def = findUniqueSkill(skillId);
    const state = sys.unlockedSkills[skillId];
    if (!def || !state) {
      return {
        ok: false,
        message: 'Skill not unlocked yet.',
        save: this.getSaveData(),
      };
    }

    const effectiveLv = getEffectiveSkillSystemLevel(heroId, this.saveData);
    if (effectiveLv < SKILL_SYSTEM_UNLOCK_LEVEL) {
      return {
        ok: false,
        message: `Reach Level ${SKILL_SYSTEM_UNLOCK_LEVEL} to upgrade Unique Skills.`,
        save: this.getSaveData(),
      };
    }

    const maxCap = getMaxUpgradeableSkillLevel(effectiveLv);
    if (state.level >= 10) {
      return {
        ok: false,
        message: `${def.name} is already at Maximum Level (Lv. 10)!`,
        save: this.getSaveData(),
      };
    }
    if (state.level >= maxCap) {
      const nextPlayerLv = getNextSkillCapPlayerLevel(maxCap);
      return {
        ok: false,
        message: nextPlayerLv
          ? `Skill upgrade cap reached (Lv. ${maxCap}). Reach Champion Lv. ${nextPlayerLv} to unlock higher upgrades!`
          : `${def.name} is at max rank!`,
        save: this.getSaveData(),
      };
    }

    const cost = getSkillUpgradeCost(state.level, def.rarity);
    if (sys.fragments < cost.fragments) {
      return {
        ok: false,
        message: `Need ${cost.fragments} Skill Fragments (you have ${sys.fragments}). Duplicate spins grant fragments!`,
        save: this.getSaveData(),
      };
    }
    if (this.saveData.bank < cost.gold) {
      return {
        ok: false,
        message: `Need ${cost.gold} Gold to upgrade (you have ${this.saveData.bank}g).`,
        save: this.getSaveData(),
      };
    }

    this.saveData = {
      ...this.saveData,
      bank: this.saveData.bank - cost.gold,
      skillSystem: {
        ...sys,
        fragments: sys.fragments - cost.fragments,
        unlockedSkills: {
          ...sys.unlockedSkills,
          [skillId]: { level: state.level + 1 },
        },
      },
    };
    this.persistSaveData();
    this.sound.playLevelUp();
    return {
      ok: true,
      message: `${def.name} upgraded to Lv. ${state.level + 1}!`,
      save: this.getSaveData(),
    };
  }

  public upgradeHeroStat(
    heroId: string,
    stat: HeroUpgradeStatKey
  ): { ok: boolean; message: string; save: SaveData } {
    const heroDef = findAnyHeroById(heroId);
    if (!heroDef) {
      return { ok: false, message: 'Hero not found.', save: this.getSaveData() };
    }
    if (!this.saveData.unlockedIds.includes(heroId)) {
      return {
        ok: false,
        message: `Unlock ${heroDef.name} first to train stats.`,
        save: this.getSaveData(),
      };
    }
    const currentRank = sanitizeHeroUpgradeRank(this.saveData.heroUpgrades?.[heroId]);
    const currentLv = currentRank[stat];
    if (currentLv >= MAX_HERO_UPGRADE_LV) {
      return {
        ok: false,
        message: `${heroDef.name} already mastered this attribute!`,
        save: this.getSaveData(),
      };
    }
    const cost = getHeroUpgradeCost(currentLv);
    if (this.saveData.bank < cost) {
      return {
        ok: false,
        message: `Need ${cost}g to train (you have ${this.saveData.bank}g).`,
        save: this.getSaveData(),
      };
    }
    const nextRank: HeroUpgradeRank = {
      ...currentRank,
      [stat]: currentLv + 1,
    };
    this.saveData = {
      ...this.saveData,
      bank: this.saveData.bank - cost,
      heroUpgrades: {
        ...(this.saveData.heroUpgrades ?? {}),
        [heroId]: nextRank,
      },
    };
    this.checkLv5UnlockGrant(heroId);
    this.persistSaveData();
    this.sound.playPurchase();
    const statName =
      stat === 'atkLv'
        ? 'Attack'
        : stat === 'hpLv'
        ? 'Vitality'
        : stat === 'defLv'
        ? 'Armor'
        : 'Agility';
    return {
      ok: true,
      message: `${heroDef.name} ${statName} trained to Lv ${currentLv + 1}!`,
      save: this.getSaveData(),
    };
  }

  public buySupplyOffer(
    offerId: 'war-chest' | 'mythic-chest' | 'skill-tome' | 'gold-pouch',
    heroId: string
  ): { ok: boolean; message: string; save: SaveData } {
    const heroDef = findAnyHeroById(heroId) ?? PLAYABLE_ROSTER_HEROES[0];
    if (offerId === 'war-chest') {
      if (this.saveData.inventory.length >= BAG_CAPACITY) {
        return {
          ok: false,
          message: `Armory bag full (${BAG_CAPACITY}/${BAG_CAPACITY}). Equip or sell items first.`,
          save: this.getSaveData(),
        };
      }
      if (this.saveData.bank < 200) {
        return {
          ok: false,
          message: `Need 200g for War Cache (you have ${this.saveData.bank}g).`,
          save: this.getSaveData(),
        };
      }
      const item = rollGearItem(Math.max(2, this.saveData.bestStage + 1), true);
      this.saveData = {
        ...this.saveData,
        bank: this.saveData.bank - 200,
        inventory: [...this.saveData.inventory, item],
      };
      this.persistSaveData();
      this.sound.playLoot(item.rarity);
      return {
        ok: true,
        message: `Found ${item.name} (${formatGearStat(item)})!`,
        save: this.getSaveData(),
      };
    }

    if (offerId === 'mythic-chest') {
      if (this.saveData.inventory.length >= BAG_CAPACITY) {
        return {
          ok: false,
          message: `Armory bag full (${BAG_CAPACITY}/${BAG_CAPACITY}). Equip or sell items first.`,
          save: this.getSaveData(),
        };
      }
      if (this.saveData.gems < 15) {
        return {
          ok: false,
          message: `Need 15 Gems for Mythic Vault (you have ${this.saveData.gems} Gems).`,
          save: this.getSaveData(),
        };
      }
      const item = rollGearItem(Math.max(4, this.saveData.bestStage + 2), true);
      this.saveData = {
        ...this.saveData,
        gems: this.saveData.gems - 15,
        bank: this.saveData.bank + 150,
        inventory: [...this.saveData.inventory, item],
      };
      this.persistSaveData();
      this.sound.playUnlock();
      return {
        ok: true,
        message: `Vault opened: ${item.name} (${formatGearStat(item)}) + 150g!`,
        save: this.getSaveData(),
      };
    }

    if (offerId === 'skill-tome') {
      if (this.saveData.gems < 12) {
        return {
          ok: false,
          message: `Need 12 Gems for Skill Tome (you have ${this.saveData.gems} Gems).`,
          save: this.getSaveData(),
        };
      }
      const current = this.saveData.skillTrees[heroDef.id] ?? getEmptySkillTreeState();
      this.saveData = {
        ...this.saveData,
        gems: this.saveData.gems - 12,
        skillTrees: {
          ...this.saveData.skillTrees,
          [heroDef.id]: {
            points: current.points + 1,
            unlocked: [...current.unlocked],
          },
        },
      };
      this.persistSaveData();
      this.sound.playLevelUp();
      return {
        ok: true,
        message: `Granted +1 Skill Point to ${heroDef.name}!`,
        save: this.getSaveData(),
      };
    }

    // gold-pouch
    if (this.saveData.gems < 10) {
      return {
        ok: false,
        message: `Need 10 Gems for Royal Gold Coffer (you have ${this.saveData.gems} Gems).`,
        save: this.getSaveData(),
      };
    }
    this.saveData = {
      ...this.saveData,
      gems: this.saveData.gems - 10,
      bank: this.saveData.bank + 350,
    };
    this.persistSaveData();
    this.sound.playCoin();
    return {
      ok: true,
      message: 'Exchanged 10 Gems for +350 Gold!',
      save: this.getSaveData(),
    };
  }

  public claimDailyReward(): { ok: boolean; message: string; save: SaveData } {
    const today = getLocalDateKey();
    if (!canClaimDailyReward(this.saveData.dailyRewards)) {
      return {
        ok: false,
        message: 'Today’s reward has already been claimed. Return tomorrow!',
        save: this.getSaveData(),
      };
    }

    const dayIndex = getActiveDailyDayIndex(this.saveData.dailyRewards);
    const tier = DAILY_REWARD_SCHEDULE[dayIndex] ?? DAILY_REWARD_SCHEDULE[0];

    const addGold = tier.rewardType === 'gold' ? tier.amount : 0;
    const addGems =
      (tier.rewardType === 'gems' ? tier.amount : 0) + (tier.bonusGems ?? 0);

    this.saveData = {
      ...this.saveData,
      bank: this.saveData.bank + addGold,
      gems: this.saveData.gems + addGems,
      dailyRewards: {
        lastClaimDate: today,
        claimedCount: this.saveData.dailyRewards.claimedCount + 1,
      },
    };
    this.persistSaveData();
    this.sound.playUnlock();

    return {
      ok: true,
      message: `Day ${tier.day} Claimed: +${tier.label}!`,
      save: this.getSaveData(),
    };
  }

  public unlockSkillNode(
    heroId: string,
    nodeId: SkillNodeId
  ): { ok: boolean; message: string; save: SaveData } {
    const heroDef = findAnyHeroById(heroId);
    const nodeDef = getSkillNodeDef(nodeId);
    if (!heroDef || !nodeDef) {
      return { ok: false, message: 'Skill node not found.', save: this.getSaveData() };
    }
    const current = this.saveData.skillTrees[heroId] ?? getEmptySkillTreeState();
    if (current.unlocked.includes(nodeId)) {
      return {
        ok: false,
        message: `${nodeDef.name} is already unlocked.`,
        save: this.getSaveData(),
      };
    }
    if (!canUnlockSkillNode(current.unlocked, nodeId)) {
      return {
        ok: false,
        message: 'Unlock the previous node in this branch first.',
        save: this.getSaveData(),
      };
    }
    if (current.points < 1) {
      return {
        ok: false,
        message: 'Need 1 Skill Point (clear a stage to earn 1 SP).',
        save: this.getSaveData(),
      };
    }

    const nextTree: HeroSkillTreeState = {
      points: current.points - 1,
      unlocked: [...current.unlocked, nodeId],
    };
    this.saveData = {
      ...this.saveData,
      skillTrees: {
        ...this.saveData.skillTrees,
        [heroId]: nextTree,
      },
    };
    this.checkLv5UnlockGrant(heroId);
    this.persistSaveData();
    this.sound.playUnlock();
    return {
      ok: true,
      message: `Unlocked ${nodeDef.name} (${nodeDef.effectLabel})!`,
      save: this.getSaveData(),
    };
  }

  public resetSkillTree(heroId: string): { ok: boolean; message: string; save: SaveData } {
    const current = this.saveData.skillTrees[heroId] ?? getEmptySkillTreeState();
    if (current.unlocked.length === 0) {
      return {
        ok: false,
        message: 'No unlocked nodes to reset.',
        save: this.getSaveData(),
      };
    }
    if (this.saveData.bank < SKILL_RESET_COST) {
      return {
        ok: false,
        message: `Need ${SKILL_RESET_COST}g to reset skills (you have ${this.saveData.bank}g).`,
        save: this.getSaveData(),
      };
    }

    const refunded = current.unlocked.length;
    this.saveData = {
      ...this.saveData,
      bank: this.saveData.bank - SKILL_RESET_COST,
      skillTrees: {
        ...this.saveData.skillTrees,
        [heroId]: {
          points: current.points + refunded,
          unlocked: [],
        },
      },
    };
    this.persistSaveData();
    this.sound.playPurchase();
    return {
      ok: true,
      message: `Reset complete! Refunded ${refunded} SP for ${SKILL_RESET_COST}g.`,
      save: this.getSaveData(),
    };
  }

  private awardSkillPoint(heroId: string) {
    const current = this.saveData.skillTrees[heroId] ?? getEmptySkillTreeState();
    this.saveData = {
      ...this.saveData,
      skillTrees: {
        ...this.saveData.skillTrees,
        [heroId]: {
          points: current.points + 1,
          unlocked: [...current.unlocked],
        },
      },
    };
    this.persistSaveData();
  }

  public buyOrEquipWeapon(
    id: LegendaryWeaponId
  ): { ok: boolean; message: string; save: SaveData } {
    const def = LEGENDARY_WEAPONS.find((w) => w.id === id);
    if (!def) {
      return { ok: false, message: 'Weapon not found.', save: this.getSaveData() };
    }

    if (this.saveData.ownedWeapons.includes(id)) {
      const nextEquipped = this.saveData.equippedWeapon === id ? null : id;
      this.saveData = {
        ...this.saveData,
        equippedWeapon: nextEquipped,
      };
      this.persistSaveData();
      this.sound.playPurchase();
      return {
        ok: true,
        message: nextEquipped ? `Equipped ${def.name}` : `Unequipped ${def.name}`,
        save: this.getSaveData(),
      };
    }

    if (this.saveData.bank < def.cost) {
      return {
        ok: false,
        message: `Need ${def.cost}g to buy ${def.name} (you have ${this.saveData.bank}g).`,
        save: this.getSaveData(),
      };
    }

    this.saveData = {
      ...this.saveData,
      bank: this.saveData.bank - def.cost,
      ownedWeapons: [...this.saveData.ownedWeapons, id],
      equippedWeapon: id,
    };
    this.persistSaveData();
    this.sound.playUnlock();
    return {
      ok: true,
      message: `Bought and equipped ${def.name}!`,
      save: this.getSaveData(),
    };
  }

  public equipItem(index: number): { ok: boolean; message: string; save: SaveData } {
    const item = this.saveData.inventory[index];
    if (!item) {
      return { ok: false, message: 'Item not found.', save: this.getSaveData() };
    }
    const nextInv = [...this.saveData.inventory];
    nextInv.splice(index, 1);
    const prevEquipped = this.saveData.equipped[item.slot];
    if (prevEquipped) {
      nextInv.push(prevEquipped);
    }
    this.saveData = {
      ...this.saveData,
      inventory: nextInv,
      equipped: {
        ...this.saveData.equipped,
        [item.slot]: item,
      },
    };
    this.persistSaveData();
    this.sound.playPurchase();
    return {
      ok: true,
      message: `Equipped ${item.name}`,
      save: this.getSaveData(),
    };
  }

  public unequipSlot(slot: GearSlot): { ok: boolean; message: string; save: SaveData } {
    const item = this.saveData.equipped[slot];
    if (!item) {
      return { ok: false, message: 'Slot is already empty.', save: this.getSaveData() };
    }
    if (this.saveData.inventory.length >= BAG_CAPACITY) {
      return { ok: false, message: 'Bag is full!', save: this.getSaveData() };
    }
    this.saveData = {
      ...this.saveData,
      inventory: [...this.saveData.inventory, item],
      equipped: {
        ...this.saveData.equipped,
        [slot]: null,
      },
    };
    this.persistSaveData();
    this.sound.playCoin();
    return {
      ok: true,
      message: `Unequipped ${item.name}`,
      save: this.getSaveData(),
    };
  }

  public sellItem(index: number): { ok: boolean; message: string; save: SaveData } {
    const item = this.saveData.inventory[index];
    if (!item) {
      return { ok: false, message: 'Item not found.', save: this.getSaveData() };
    }
    const price = GEAR_SELL_PRICES[item.rarity] ?? 10;
    const nextInv = [...this.saveData.inventory];
    nextInv.splice(index, 1);
    this.saveData = {
      ...this.saveData,
      bank: this.saveData.bank + price,
      inventory: nextInv,
    };
    this.persistSaveData();
    this.sound.playCoin();
    return {
      ok: true,
      message: `Sold ${item.name} for ${price}g`,
      save: this.getSaveData(),
    };
  }

  public setMode(mode: GameMode): SaveData {
    this.saveData = { ...this.saveData, mode };
    this.persistSaveData();
    return this.getSaveData();
  }

  public setEndlessMap(mapId: BattleMapId): SaveData {
    this.saveData = { ...this.saveData, endlessMap: mapId };
    this.persistSaveData();
    return this.getSaveData();
  }

  public updateSettings(partial: Partial<GameSettings>): SaveData {
    const rawVol =
      typeof partial.musicVolume === 'number' && Number.isFinite(partial.musicVolume)
        ? Math.max(0, Math.min(1, partial.musicVolume))
        : this.saveData.settings.musicVolume;
    const nextSettings: GameSettings = {
      ...this.saveData.settings,
      ...partial,
      musicVolume: rawVol,
    };
    this.saveData = { ...this.saveData, settings: nextSettings };
    this.sound.setMuted(!nextSettings.sound);
    this.sound.setMusicMuted(!nextSettings.musicEnabled);
    this.sound.setMusicVolume(nextSettings.musicVolume);
    if (partial.vibration === true) {
      this.vibrate(60);
    }
    this.persistSaveData();
    return this.getSaveData();
  }

  public refreshMissionsIfNeeded(): SaveData {
    const res = ensureMissionsReset(this.saveData.missions);
    if (res.changed) {
      this.saveData = {
        ...this.saveData,
        missions: res.state,
      };
      this.persistSaveData();
    }
    return this.getSaveData();
  }

  public claimMission(
    tab: 'daily' | 'weekly',
    missionId: string
  ): { ok: boolean; message: string; save: SaveData } {
    const refreshed = ensureMissionsReset(this.saveData.missions);
    let missions = refreshed.state;
    const list = tab === 'daily' ? missions.daily : missions.weekly;
    const target = list.find((m) => m.id === missionId);
    if (!target) {
      if (refreshed.changed) {
        this.saveData = { ...this.saveData, missions };
        this.persistSaveData();
      }
      return {
        ok: false,
        message: 'Missions reset — check your new objectives!',
        save: this.getSaveData(),
      };
    }
    if (target.claimed) {
      return {
        ok: false,
        message: 'Reward already claimed.',
        save: this.getSaveData(),
      };
    }
    if (target.progress < target.target) {
      return {
        ok: false,
        message: `Progress: ${target.progress}/${target.target}`,
        save: this.getSaveData(),
      };
    }

    const updatedList = list.map((m) =>
      m.id === missionId ? { ...m, claimed: true } : m
    );
    missions = {
      ...missions,
      daily: tab === 'daily' ? updatedList : missions.daily,
      weekly: tab === 'weekly' ? updatedList : missions.weekly,
    };

    const nextBank =
      target.rewardType === 'gold'
        ? this.saveData.bank + target.rewardAmount
        : this.saveData.bank;
    const nextGems =
      target.rewardType === 'gems'
        ? this.saveData.gems + target.rewardAmount
        : this.saveData.gems;

    this.saveData = {
      ...this.saveData,
      bank: nextBank,
      gems: nextGems,
      missions,
    };
    this.persistSaveData();
    this.sound.playUnlock();

    const rewardLabel =
      target.rewardType === 'gold'
        ? `${target.rewardAmount} Gold`
        : `${target.rewardAmount} Gems`;
    return {
      ok: true,
      message: `Claimed +${rewardLabel}!`,
      save: this.getSaveData(),
    };
  }

  private recordMissionProgress(metric: MissionMetric, amount: number) {
    if (amount <= 0) return;
    const refreshed = ensureMissionsReset(this.saveData.missions);
    let changed = refreshed.changed;
    let newlyCompletedTitle: string | null = null;

    const advanceList = (list: typeof refreshed.state.daily) =>
      list.map((m) => {
        if (m.metric !== metric || m.claimed || m.progress >= m.target) {
          return m;
        }
        const nextProgress = Math.min(m.target, m.progress + amount);
        if (nextProgress !== m.progress) {
          changed = true;
          if (nextProgress >= m.target && !newlyCompletedTitle) {
            newlyCompletedTitle = m.title;
          }
          return { ...m, progress: nextProgress };
        }
        return m;
      });

    const nextDaily = advanceList(refreshed.state.daily);
    const nextWeekly = advanceList(refreshed.state.weekly);

    if (!changed) return;

    this.saveData = {
      ...this.saveData,
      missions: {
        ...refreshed.state,
        daily: nextDaily,
        weekly: nextWeekly,
      },
    };
    this.persistSaveData();

    if (newlyCompletedTitle && !this.toastText) {
      this.showToast(`Mission Complete: ${newlyCompletedTitle}!`, '#fde047');
    }
  }

  public unlockOrEquipCustom(
    heroId: string,
    category: CustomizeTab,
    optionId: CustomOptionId
  ): { ok: boolean; message: string; save: SaveData } {
    const heroDef = findAnyHeroById(heroId);
    const optDef = getCustomOptionDef(optionId);
    if (!heroDef || !optDef || optDef.category !== category) {
      return {
        ok: false,
        message: 'Customization option not found.',
        save: this.getSaveData(),
      };
    }

    const current =
      this.saveData.customizations[heroId] ?? getEmptyHeroCustomState();
    const isUnlocked = current.unlocked.includes(optionId);

    if (isUnlocked) {
      const nextEq =
        current.equipped[category] === optionId ? null : optionId;
      const nextState: HeroCustomState = {
        unlocked: [...current.unlocked],
        equipped: {
          ...current.equipped,
          [category]: nextEq,
        },
      };
      this.saveData = {
        ...this.saveData,
        customizations: {
          ...this.saveData.customizations,
          [heroId]: nextState,
        },
      };
      this.persistSaveData();
      this.sound.playPurchase();
      return {
        ok: true,
        message: nextEq
          ? `Equipped ${optDef.name} on ${heroDef.name}`
          : `Unequipped ${optDef.name}`,
        save: this.getSaveData(),
      };
    }

    if (this.saveData.bank < optDef.cost) {
      return {
        ok: false,
        message: `Need ${optDef.cost}g to unlock ${optDef.name} (you have ${this.saveData.bank}g).`,
        save: this.getSaveData(),
      };
    }

    const nextState: HeroCustomState = {
      unlocked: [...current.unlocked, optionId],
      equipped: {
        ...current.equipped,
        [category]: optionId,
      },
    };
    this.saveData = {
      ...this.saveData,
      bank: this.saveData.bank - optDef.cost,
      customizations: {
        ...this.saveData.customizations,
        [heroId]: nextState,
      },
    };
    this.persistSaveData();
    this.sound.playUnlock();
    return {
      ok: true,
      message: `Unlocked & equipped ${optDef.name} for ${heroDef.name}!`,
      save: this.getSaveData(),
    };
  }

  public resetProgress(): SaveData {
    this.saveData = {
      bank: 0,
      gems: 0,
      unlockedIds: TEMP_UNLOCK_ALL_FOR_TESTING
        ? Array.from(new Set([...ALL_ROSTER_IDS, 'blood-fist', 'void-reaper']))
        : ['blood-fist', 'void-reaper', 'shadow-knight', 'flame-warrior'],
      bestStage: 0,
      bestEndlessStage: 0,
      mode: 'story',
      endlessMap: 'lava-world',
      settings: { ...this.saveData.settings },
      inventory: [],
      equipped: { w: null, a: null, r: null },
      ownedWeapons: [],
      equippedWeapon: null,
      skillTrees: {},
      missions: createFreshMissionsState(),
      customizations: {},
      dailyRewards: createFreshDailyRewardState(),
      heroUpgrades: {},
      defeatedBossStages: [],
      skillSystem: createFreshSkillSystemState(),
    };
    this.persistSaveData();
    try {
      for (const hId of getAllKnownHeroIds()) {
        localStorage.removeItem(`${BEST_TIME_KEY_PREFIX}${hId}`);
      }
    } catch {
      // ignore storage errors
    }
    this.sound.playPurchase();
    return this.getSaveData();
  }

  private vibrate(ms: number) {
    if (!this.saveData.settings.vibration) return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(ms);
      }
    } catch {
      // ignore unsupported vibration errors
    }
  }

  private getBossTitle(stage: number): string {
    const idx = ((stage - 1) % 5) + 1;
    const base = BOSS_TITLES[idx] ?? 'Dread Sovereign';
    return stage > 5 ? `${base} Lv${Math.ceil(stage / 5)}` : base;
  }

  private getBossColor(stage: number): string {
    const idx = ((stage - 1) % 5) + 1;
    return BOSS_COLORS[idx] ?? '#ff9900';
  }

  public unlockHero(heroId: string): { ok: boolean; message: string; save: SaveData } {
    const heroDef = findAnyHeroById(heroId) ?? findRosterHeroById(heroId);
    if (!heroDef) {
      return { ok: false, message: 'Hero not found.', save: this.getSaveData() };
    }
    if (this.saveData.unlockedIds.includes(heroId)) {
      return { ok: true, message: `${heroDef.name} already unlocked.`, save: this.getSaveData() };
    }
    if (this.saveData.bank < heroDef.unlockCost) {
      return {
        ok: false,
        message: `Need ${heroDef.unlockCost}g to unlock ${heroDef.name} (you have ${this.saveData.bank}g).`,
        save: this.getSaveData(),
      };
    }

    this.saveData = {
      ...this.saveData,
      bank: this.saveData.bank - heroDef.unlockCost,
      unlockedIds: [...this.saveData.unlockedIds, heroId],
    };
    this.persistSaveData();
    this.sound.playUnlock();
    return {
      ok: true,
      message: `Unlocked ${heroDef.name}!`,
      save: this.getSaveData(),
    };
  }

  private loadSaveData() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SaveData>;
        const unlocked = Array.isArray(parsed.unlockedIds)
          ? parsed.unlockedIds.filter((id): id is string => typeof id === 'string')
          : [];
        const mergedUnlocked = Array.from(
          new Set(
            TEMP_UNLOCK_ALL_FOR_TESTING
              ? [...ALL_ROSTER_IDS, 'blood-fist', 'void-reaper', ...unlocked]
              : ['blood-fist', 'void-reaper', 'shadow-knight', 'flame-warrior', ...unlocked]
          )
        );
        const rawSettings = (parsed.settings ?? {}) as Partial<GameSettings>;
        const btn = rawSettings.buttonSize;
        const safeBtn: ButtonSizeTier = btn === 0 || btn === 1 || btn === 2 ? btn : 1;
        const rawInv = Array.isArray(parsed.inventory) ? parsed.inventory : [];
        const inventory: GearItem[] = [];
        for (const entry of rawInv) {
          const item = sanitizeGearItem(entry);
          if (item && inventory.length < BAG_CAPACITY) {
            inventory.push(item);
          }
        }
        const rawEq = (parsed.equipped ?? {}) as Partial<Record<GearSlot, unknown>>;
        const sanitizedMissions = sanitizeMissionsState(parsed.missions);
        const knownHeroIds = getAllKnownHeroIds();
        this.saveData = {
          bank: typeof parsed.bank === 'number' && parsed.bank >= 0 ? Math.floor(parsed.bank) : 0,
          gems: typeof parsed.gems === 'number' && parsed.gems >= 0 ? Math.floor(parsed.gems) : 0,
          unlockedIds: mergedUnlocked,
          bestStage:
            typeof parsed.bestStage === 'number' && parsed.bestStage >= 0
              ? Math.min(MAX_STAGE, Math.floor(parsed.bestStage))
              : 0,
          bestEndlessStage:
            typeof parsed.bestEndlessStage === 'number' && parsed.bestEndlessStage >= 0
              ? Math.floor(parsed.bestEndlessStage)
              : 0,
          mode: parsed.mode === 'endless' ? 'endless' : 'story',
          endlessMap: isBattleMapId(parsed.endlessMap) ? parsed.endlessMap : BATTLE_MAPS[0].id,
          settings: {
            sound: typeof rawSettings.sound === 'boolean' ? rawSettings.sound : true,
            musicEnabled:
              typeof rawSettings.musicEnabled === 'boolean' ? rawSettings.musicEnabled : true,
            musicVolume:
              typeof rawSettings.musicVolume === 'number' &&
              Number.isFinite(rawSettings.musicVolume)
                ? Math.max(0, Math.min(1, rawSettings.musicVolume))
                : 0.72,
            vibration: typeof rawSettings.vibration === 'boolean' ? rawSettings.vibration : true,
            buttonSize: safeBtn,
          },
          inventory,
          equipped: {
            w: sanitizeGearItem(rawEq.w),
            a: sanitizeGearItem(rawEq.a),
            r: sanitizeGearItem(rawEq.r),
          },
          ownedWeapons: Array.isArray(parsed.ownedWeapons)
            ? Array.from(new Set(parsed.ownedWeapons.filter(isLegendaryWeaponId)))
            : [],
          equippedWeapon:
            isLegendaryWeaponId(parsed.equippedWeapon) &&
            Array.isArray(parsed.ownedWeapons) &&
            parsed.ownedWeapons.includes(parsed.equippedWeapon)
              ? parsed.equippedWeapon
              : null,
          skillTrees: (() => {
            const rawTrees =
              parsed.skillTrees && typeof parsed.skillTrees === 'object'
                ? (parsed.skillTrees as Record<string, unknown>)
                : {};
            const cleaned: Record<string, HeroSkillTreeState> = {};
            for (const hId of knownHeroIds) {
              if (rawTrees[hId]) {
                cleaned[hId] = sanitizeSkillTreeState(rawTrees[hId]);
              }
            }
            return cleaned;
          })(),
          missions: sanitizedMissions,
          customizations: (() => {
            const rawCust =
              parsed.customizations && typeof parsed.customizations === 'object'
                ? (parsed.customizations as Record<string, unknown>)
                : {};
            const cleaned: Record<string, HeroCustomState> = {};
            for (const hId of knownHeroIds) {
              if (rawCust[hId]) {
                cleaned[hId] = sanitizeHeroCustomState(rawCust[hId]);
              }
            }
            return cleaned;
          })(),
          dailyRewards: sanitizeDailyRewardState(parsed.dailyRewards),
          heroUpgrades: (() => {
            const rawUpgrades =
              parsed.heroUpgrades && typeof parsed.heroUpgrades === 'object'
                ? (parsed.heroUpgrades as Record<string, unknown>)
                : {};
            const cleaned: Record<string, HeroUpgradeRank> = {};
            for (const hId of knownHeroIds) {
              if (rawUpgrades[hId]) {
                cleaned[hId] = sanitizeHeroUpgradeRank(rawUpgrades[hId]);
              }
            }
            return cleaned;
          })(),
          defeatedBossStages: (() => {
            const explicit = Array.isArray(parsed.defeatedBossStages)
              ? parsed.defeatedBossStages.filter(
                  (n): n is number => typeof n === 'number' && n >= 1 && n <= MAX_STAGE
                )
              : [];
            const best =
              typeof parsed.bestStage === 'number' && parsed.bestStage > 0
                ? Math.min(MAX_STAGE, Math.floor(parsed.bestStage))
                : 0;
            const migrated = Array.from({ length: best }, (_, idx) => idx + 1);
            return Array.from(new Set([...explicit, ...migrated])).sort((a, b) => a - b);
          })(),
          skillSystem: sanitizeSkillSystemState(parsed.skillSystem),
        };
      } else {
        this.saveData = {
          ...this.saveData,
          missions: createFreshMissionsState(),
          skillSystem: createFreshSkillSystemState(),
        };
      }
      this.persistSaveData();
    } catch {
      // ignore storage errors
    }
  }

  private persistSaveData() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.saveData));
    } catch {
      // ignore storage errors
    }
  }

  private bankProgress() {
    const delta = Math.max(0, this.goldEarned - this.goldBanked);
    const isEndless = this.saveData.mode === 'endless';
    this.saveData = {
      ...this.saveData,
      bank: this.saveData.bank + delta,
      bestStage: isEndless
        ? this.saveData.bestStage
        : Math.max(this.saveData.bestStage, Math.min(MAX_STAGE, this.stage)),
      bestEndlessStage: isEndless
        ? Math.max(this.saveData.bestEndlessStage, this.stage)
        : this.saveData.bestEndlessStage,
    };
    this.goldBanked = this.goldEarned;
    this.persistSaveData();
  }

  public getBestTimeMs(heroId: string): number | null {
    try {
      const raw = localStorage.getItem(`${BEST_TIME_KEY_PREFIX}${heroId}`);
      if (!raw) return null;
      const parsed = Number(raw);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
    } catch {
      return null;
    }
  }

  private saveBestTimeIfFaster(heroId: string, elapsedMs: number): {
    isNewBest: boolean;
    bestTimeMs: number;
  } {
    const prev = this.getBestTimeMs(heroId);
    if (prev === null || elapsedMs < prev) {
      try {
        localStorage.setItem(
          `${BEST_TIME_KEY_PREFIX}${heroId}`,
          String(Math.round(elapsedMs))
        );
      } catch {
        // ignore
      }
      return { isNewBest: true, bestTimeMs: Math.round(elapsedMs) };
    }
    return { isNewBest: false, bestTimeMs: prev };
  }

  public clearHeldInputs() {
    this.held.left = false;
    this.held.right = false;
    this.held.jump = false;
    this.held.attack = false;
    this.held.joyX = 0;
    this.held.joyY = 0;
    this.atkQueued = false;
  }

  public setMoveLeft(held: boolean) {
    this.held.left = held;
  }

  public setMoveRight(held: boolean) {
    this.held.right = held;
  }

  public setJoystick(dx: number, dy: number) {
    this.held.joyX = dx;
    this.held.joyY = dy;
    if (dy < -0.65 && this.fighter?.ground) {
      this.actions.jump();
    }
  }

  public setJump(held: boolean, justPressed: boolean) {
    this.held.jump = held;
    if (justPressed) this.actions.jump();
  }

  public setAttackHeld(held: boolean, justPressed: boolean) {
    this.held.attack = held;
    if (justPressed) this.actions.atk();
  }

  public triggerDash() {
    this.actions.dash();
  }

  public triggerSkill(slot: SkillSlot) {
    if (slot === '1') this.actions.s1();
    else if (slot === '2') this.actions.s2();
    else this.actions.s3();
  }

  public triggerUlt() {
    this.actions.ult();
  }

  public triggerUniqueSkill() {
    this.actions.uniqueSkill();
  }

  private getMoveAxis(): number {
    let ax = (this.held.right ? 1 : 0) - (this.held.left ? 1 : 0);
    if (Math.abs(this.held.joyX) > 0.15) {
      ax += this.held.joyX;
    }
    return Math.max(-1, Math.min(1, ax));
  }

  private getCooldownMultiplier(): number {
    return Math.max(
      0.4,
      (1 - this.upgrades.cooldown * 0.1) * (1 - this.runSkillBonus.cooldownPct / 100)
    );
  }

  private getEffectiveDashMaxCd(): number {
    return Math.round(DASH_MAX_CD_MS * (1 - this.runSkillBonus.cooldownPct / 100));
  }

  private getEffectiveUltMaxCd(): number {
    return Math.round(10000 * this.getCooldownMultiplier());
  }

  private addGold(rawAmount: number): number {
    const exact = rawAmount * (1 + this.runSkillBonus.goldGainPct / 100) + this.goldFraction;
    const whole = Math.floor(exact + 1e-6);
    this.goldFraction = Math.max(0, exact - whole);
    this.gold += whole;
    this.goldEarned += whole;
    if (whole > 0) {
      this.recordMissionProgress('gold', whole);
    }
    return whole;
  }

  private getEffectiveSkillMaxCds(): [number, number, number] {
    const m = this.getCooldownMultiplier();
    return [
      Math.round(SKILL_MAX_CDS_MS[0] * m),
      Math.round(SKILL_MAX_CDS_MS[1] * m),
      Math.round(SKILL_MAX_CDS_MS[2] * m),
    ];
  }

  private resetWorld(hero: HeroDef, options?: RunStartOptions) {
    this.hero = hero;
    this.activeElement = SHADOW_ELEMENTS[getElementForHero(hero.id)];
    this.upgrades = { damage: 0, health: 0, cooldown: 0 };
    this.gold = 0;
    this.goldEarned = 0;
    this.goldBanked = 0;
    this.goldFraction = 0;
    this.reviveUsed = false;
    this.forcedMapId = options?.mapId ?? null;
    this.runGearBonus = getGearBonus(this.saveData.equipped);
    this.runSkillBonus = getSkillTreeBonus(this.saveData.skillTrees[hero.id]);
    this.runUpgradeBonus = getHeroUpgradeBonuses(
      sanitizeHeroUpgradeRank(this.saveData.heroUpgrades?.[hero.id])
    );
    const maxHp = Math.round(
      hero.baseHp *
        (1 +
          (this.runGearBonus.hpPct +
            this.runSkillBonus.maxHpPct +
            this.runUpgradeBonus.hpPct) /
            100)
    );
    this.itemsFound = 0;
    this.toastText = null;
    this.toastTimerMs = 0;

    const weaponGlowColor =
      getLegendaryWeapon(this.saveData.equippedWeapon)?.glowColor ?? null;
    const skinDef = getCustomOptionDef(
      this.saveData.customizations[hero.id]?.equipped.skin ?? null
    );

    const heroCustom = this.saveData.customizations[hero.id]?.equipped ?? null;
    const fighterWeapon = hero.weapon ?? getShadowWeaponForHero(hero.id);
    this.fighter = new FighterRig({
      x: 240,
      y: GROUND_Y,
      hasScarf: true,
      hasCape: true,
      heroId: hero.id,
      custom: heroCustom,
      weapon: fighterWeapon,
      pose: idlePose(0, fighterWeapon, hero.id),
      el: this.activeElement,
      bodyColor: skinDef?.bodyTint,
      weaponGlowColor,
    });

    this.player = {
      x: 240,
      y: GROUND_Y,
      vx: 0,
      vy: 0,
      hp: maxHp,
      maxHp,
      moveSpeed: Math.round(
        hero.moveSpeed *
          (1 + (this.runSkillBonus.moveSpeedPct + this.runUpgradeBonus.moveSpeedPct) / 100)
      ),
      rage: 100,
      face: 1,
      grounded: true,
      coyoteMs: 0,
      atkTimerMs: 0,
      atkDurationMs: 225,
      atkCooldownMs: 0,
      comboStep: 1,
      comboWindowMs: 0,
      hitIdsThisSwing: new Set<number>(),
      dashTimerMs: 0,
      dashCooldownMs: 0,
      invulnMs: 0,
      guardMs: 0,
      rushActive: false,
      rushHitIds: new Set<number>(),
      walkPhase: 0,
      ultTimerMs: 0,
      skillCdsMs: [0, 0, 0],
      shieldHp: 0,
      maxShieldHp: 0,
      speedBoostMs: 0,
      speedBoostPct: 0,
      uniqueSkillCdMs: 0,
      uniqueSkillMaxCdMs: 7000,
      trail: [],
    };

    this.enemies = [];
    this.projectiles = [];
    this.coins = [];
    this.fx = [];
    this.damageNumbers = [];
    this.sfParticles = [];
    this.sfDecals = [];
    this.sfGhosts = [];
    this.sfFx = [];
    this.sfProjs = [];
    this.atkQueued = false;
    this.ultCooldownMs = 0;
    this.redFlash = 0;
    this.ultDark = 0;
    for (const pt of this.particles) pt.active = false;

    this.nextEnemyId = 1;
    this.nextProjectileId = 1;
    this.camX = 0;
    const requestedStage =
      typeof options?.startStage === 'number' && Number.isFinite(options.startStage)
        ? Math.max(1, Math.floor(options.startStage))
        : 1;
    this.stage =
      this.saveData.mode === 'endless'
        ? requestedStage
        : Math.min(MAX_STAGE, requestedStage);
    this.targetKills = Math.min(30, 8 + this.stage * 3);
    this.kills = options?.bossOnly ? this.targetKills : 0;
    this.totalKills = 0;
    this.bossId = null;
    this.stageBannerTimerMs = 0;
    this.spawnTimerMs = options?.bossOnly ? 0 : 700;
    this.elapsedMs = 0;
    this.hits = 0;
    this.maxHits = 0;
    this.hitDecayMs = 0;
    this.rageLock = false;
    this.hitstopMs = 0;
    this.shakeIntensity = 0;
    this.endDelayMs = 0;
    this.pendingOutcome = null;
    this.pendingShop = false;
    this.pendingShopDelayMs = 0;
    this.pendingBossVictoryMs = 0;
    this.victoryFlashAlpha = 0;
    this.stageStartElapsedMs = 0;
    this.stageStartKills = 0;
    this.stageStartGoldEarned = 0;
    this.pendingChest = null;
    this.pendingChestClaimed = false;
    this.fallingRocks = [];
    this.rockSpawnTimerMs = 2000;
    this.lavaHazardCdMs = 0;

    if (typeof window !== 'undefined' && window.Game) {
      window.Game.player = this.fighter;
      window.Game.enemies = this.enemies;
    }
  }

  private getActiveMapDef(): BattleMapDef {
    if (this.forcedMapId) {
      return getBattleMapDef(this.forcedMapId);
    }
    if (this.saveData.mode === 'endless') {
      return getBattleMapDef(this.saveData.endlessMap);
    }
    const stageForMap =
      this.status === 'SELECT' ||
      this.status === 'HERO_UPGRADE' ||
      this.status === 'REALMS' ||
      this.status === 'BOSSES' ||
      this.status === 'SHOP_HUB' ||
      this.status === 'INTRO' ||
      this.status === 'LOBBY' ||
      this.status === 'DAILY_REWARDS' ||
      this.status === 'PROFILE' ||
      this.status === 'UNIQUE_SKILLS'
        ? 1
        : this.stage;
    return getBattleMapDef(getStoryMapForStage(stageForMap));
  }

  private beginStage() {
    this.enemies = [];
    this.projectiles = [];
    this.fx = [];
    this.coins = [];
    this.sfParticles = [];
    this.sfDecals = [];
    this.sfGhosts = [];
    this.sfFx = [];
    this.sfProjs = [];
    this.fallingRocks = [];
    this.rockSpawnTimerMs = 1900;
    this.lavaHazardCdMs = 0;
    this.kills = 0;
    this.targetKills = Math.min(30, 8 + this.stage * 3);
    this.bossId = null;
    this.pendingBossVictoryMs = 0;
    this.victoryFlashAlpha = 0;
    this.stageStartElapsedMs = this.elapsedMs;
    this.stageStartKills = this.totalKills;
    this.stageStartGoldEarned = this.goldEarned;
    this.stageBannerTimerMs = 2000;
    this.spawnTimerMs = 900;
    if (typeof window !== 'undefined' && window.Game) {
      window.Game.enemies = this.enemies;
    }
    this.sound.playLevelUp();
    this.emitHud(true);
  }

  private update(dt: number) {
    const dtMs = dt * 1000;
    this.ambientTimeSec += dt;

    if (
      this.status === 'INTRO' ||
      this.status === 'LOBBY' ||
      this.status === 'DAILY_REWARDS' ||
      this.status === 'PROFILE'
    ) {
      return;
    }

    if (
      this.status === 'SELECT' ||
      this.status === 'HERO_UPGRADE' ||
      this.status === 'REALMS' ||
      this.status === 'BOSSES' ||
      this.status === 'SHOP_HUB'
    ) {
      this.camX = (this.ambientTimeSec * 24) % 480;
      return;
    }

    if (this.status !== 'PLAYING') {
      return;
    }

    this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 30);
    this.redFlash = Math.max(0, this.redFlash - dt);
    this.ultDark += ((this.fighter?.state === 'spin' ? 0.45 : 0) - this.ultDark) * Math.min(1, dt * 8);

    if (this.hitstopMs > 0) {
      this.hitstopMs = Math.max(0, this.hitstopMs - dtMs);
      return;
    }

    if (this.pendingBossVictoryMs > 0) {
      this.pendingBossVictoryMs = Math.max(0, this.pendingBossVictoryMs - dtMs);
      const slowDt = dt * 0.22;
      const slowDtMs = dtMs * 0.22;
      const seqElapsed = 1500 - this.pendingBossVictoryMs;
      if (seqElapsed < 360) {
        this.victoryFlashAlpha = Math.max(0, 0.92 * (1 - seqElapsed / 360));
      } else if (this.pendingBossVictoryMs <= 340) {
        this.victoryFlashAlpha = Math.min(1, ((340 - this.pendingBossVictoryMs) / 340) * 0.96);
      } else {
        this.victoryFlashAlpha = 0;
      }

      this.updatePlayer(slowDt, slowDtMs);
      this.updateCamera(slowDt);
      this.updateShadowWorld(slowDt);
      this.updateFx(slowDt, slowDtMs);
      this.updateCoins(slowDt, slowDtMs);
      this.updateParticles(slowDt, slowDtMs);
      this.updateDamageNumbers(slowDt, slowDtMs);

      if (this.pendingBossVictoryMs <= 0) {
        this.victoryFlashAlpha = 0;
        this.collectRemainingDrops();
        this.bankProgress();
        if (this.stage >= MAX_STAGE && this.saveData.mode !== 'endless') {
          this.finalizeRun('VICTORY');
        } else {
          this.finalizeStageVictory();
        }
      }
      return;
    }

    if (this.pendingOutcome) {
      this.endDelayMs -= dtMs;
      this.updateShadowWorld(dt);
      this.updateParticles(dt, dtMs);
      this.updateFx(dt, dtMs);
      this.updateCoins(dt, dtMs);
      this.updateDamageNumbers(dt, dtMs);
      if (this.endDelayMs <= 0) {
        this.finalizeRun(this.pendingOutcome);
      }
      return;
    }

    if (this.pendingShop) {
      this.pendingShopDelayMs -= dtMs;
      this.updateShadowWorld(dt);
      this.updateParticles(dt, dtMs);
      this.updateFx(dt, dtMs);
      this.updateCoins(dt, dtMs);
      this.updateDamageNumbers(dt, dtMs);
      if (this.pendingShopDelayMs <= 0) {
        this.pendingShop = false;
        this.status = 'SHOP';
        this.clearHeldInputs();
        this.callbacks.onShopOpen(this.buildHudSnapshot());
      }
      return;
    }

    this.elapsedMs += dtMs;
    if (this.stageBannerTimerMs > 0) {
      this.stageBannerTimerMs = Math.max(0, this.stageBannerTimerMs - dtMs);
    }
    if (this.toastTimerMs > 0) {
      this.toastTimerMs = Math.max(0, this.toastTimerMs - dtMs);
      if (this.toastTimerMs <= 0) {
        this.toastText = null;
      }
    }

    if (this.hitDecayMs > 0) {
      this.hitDecayMs -= dtMs;
      if (this.hitDecayMs <= 0) {
        this.hits = 0;
      }
    }

    this.updatePlayer(dt, dtMs);
    this.updateMapHazards(dt, dtMs);
    this.updateCamera(dt);
    this.updateSpawning(dtMs);
    this.updateEnemies(dt, dtMs);
    this.updateShadowWorld(dt);
    this.updateProjectiles(dt, dtMs);
    this.updateFx(dt, dtMs);
    this.updateCoins(dt, dtMs);
    this.updateParticles(dt, dtMs);
    this.updateDamageNumbers(dt, dtMs);

    this.hudEmitAccumMs += dtMs;
    if (this.hudEmitAccumMs >= 50) {
      this.hudEmitAccumMs = 0;
      this.emitHud(false);
    }
  }

  private updateCamera(dt: number) {
    const target = Math.max(0, Math.min(WORLD_W - LOGICAL_W, this.player.x - LOGICAL_W * 0.5));
    this.camX += (target - this.camX) * Math.min(1, dt * 6.5);
  }

  private updateMapHazards(dt: number, dtMs: number) {
    const mapId = this.getActiveMapDef().id;
    const p = this.player;

    if (this.lavaHazardCdMs > 0) {
      this.lavaHazardCdMs = Math.max(0, this.lavaHazardCdMs - dtMs);
    }

    if (mapId === 'lava-world') {
      if (Math.random() < 0.35) {
        const pit = LAVA_PIT_CENTERS[Math.floor(Math.random() * LAVA_PIT_CENTERS.length)];
        this.spawnAuraParticle(
          pit + (Math.random() * 2 - 1) * (LAVA_PIT_HALF_W - 6),
          GROUND_Y + 2,
          '#ff661a'
        );
      }
      if (
        p.y >= GROUND_Y - 8 &&
        p.dashTimerMs <= 0 &&
        p.invulnMs <= 0 &&
        this.lavaHazardCdMs <= 0 &&
        LAVA_PIT_CENTERS.some((cx) => Math.abs(p.x - cx) < LAVA_PIT_HALF_W - 8)
      ) {
        this.lavaHazardCdMs = 550;
        this.hurtPlayer(Math.round(55 + this.stage * 8));
        this.spawnBurst(p.x, GROUND_Y - 6, '#ff551a', 10);
      }
    } else if (mapId === 'dragon-castle') {
      this.rockSpawnTimerMs -= dtMs;
      if (this.rockSpawnTimerMs <= 0) {
        this.rockSpawnTimerMs =
          Math.max(1500, 2600 - this.stage * 140) + Math.random() * 900;
        const count = this.stage >= 5 && Math.random() < 0.45 ? 2 : 1;
        for (let i = 0; i < count; i++) {
          const rx = Math.max(
            70,
            Math.min(WORLD_W - 70, p.x + (Math.random() * 2 - 1) * 280)
          );
          this.fallingRocks.push({
            x: rx,
            y: -70,
            vy: 760 + Math.random() * 110,
            radius: 17 + Math.random() * 7,
            telegraphMs: 900,
            maxTelegraphMs: 900,
            impacted: false,
          });
        }
      }

      const keptRocks: FallingRock[] = [];
      for (const rock of this.fallingRocks) {
        if (rock.telegraphMs > 0) {
          rock.telegraphMs = Math.max(0, rock.telegraphMs - dtMs);
          keptRocks.push(rock);
          continue;
        }
        rock.y += rock.vy * dt;
        if (rock.y >= GROUND_Y - rock.radius * 0.4) {
          rock.impacted = true;
          this.shakeIntensity = Math.max(this.shakeIntensity, 8);
          this.spawnBurst(rock.x, GROUND_Y - 10, '#ffd24d', 12);
          this.spawnBurst(rock.x, GROUND_Y - 10, '#a855f7', 8);
          this.sound.playSlam();
          if (Math.abs(p.x - rock.x) < rock.radius + 18 && p.y > GROUND_Y - 56) {
            this.hurtPlayer(Math.round(70 + this.stage * 10));
          }
          continue;
        }
        keptRocks.push(rock);
      }
      this.fallingRocks = keptRocks;
    }
  }

  private executeHeroSkill(slotIdx: 0 | 1 | 2) {
    if (this.status !== 'PLAYING') return;
    const c = this.fighter;
    const p = this.player;
    if (p.skillCdsMs[slotIdx] > 0 || ['cast', 'spin', 'volley'].includes(c.state)) return;

    const skill = this.hero.skills[slotIdx];
    if (!skill) return;

    p.skillCdsMs[slotIdx] = this.getEffectiveSkillMaxCds()[slotIdx];
    const ax = this.getMoveAxis();
    if (Math.abs(ax) > 0.15) {
      c.f = ax > 0 ? 1 : -1;
      p.face = c.f;
    }

    const col = this.hero.color;
    const dmg = skill.dmg ?? 220;

    switch (skill.kind) {
      case 'wave': {
        c.sk = SK_WAVE;
        c.set('attack');
        break;
      }
      case 'flameslash': {
        c.sk = getComboDef(c.weapon, 2);
        c.set('attack');
        this.projectiles.push({
          id: this.nextProjectileId++,
          x: c.x + c.f * 36,
          y: c.y - 34,
          vx: c.f * 680,
          vy: 0,
          dmg,
          color: col,
          fromPlayer: true,
          isSkill: true,
          lifeMs: 850,
          pierce: true,
          wave: true,
        });
        for (const e of this.enemies) {
          if (!e.dead && e.hp > 0 && Math.abs(e.x - c.x) < 190) {
            e.burnMs = Math.max(e.burnMs, 2600);
            e.burnDmg = Math.max(e.burnDmg, Math.round(dmg * 0.18));
          }
        }
        this.spawnBurst(c.x + c.f * 48, c.y - 34, col, 12);
        this.shakeIntensity = Math.max(this.shakeIntensity, 6);
        break;
      }
      case 'beam':
      case 'icebeam': {
        c.set('cast');
        c.tick = 0;
        c.beamOn = false;
        this.fx.push({
          kind: 'beam',
          x: p.x,
          y: p.y - 32,
          face: c.f,
          radius: 0,
          dmg: Math.max(35, Math.round(dmg / 4)),
          thickness: skill.thickness ?? 38,
          freeze: skill.kind === 'icebeam' || Boolean(skill.freeze),
          color: col,
          secondaryColor: this.activeElement.c2,
          lifeMs: 650,
          maxLifeMs: 650,
          tickAccumMs: 0,
          done: false,
        });
        this.shakeIntensity = Math.max(this.shakeIntensity, 5);
        break;
      }
      case 'rain': {
        c.set('volley');
        c.spawned = 0;
        break;
      }
      case 'volley': {
        c.sk = getComboDef(c.weapon, 0);
        c.set('attack');
        const isFreeze = Boolean(skill.freeze);
        for (let i = 0; i < 5; i++) {
          const spread = i - 2;
          this.projectiles.push({
            id: this.nextProjectileId++,
            x: c.x + c.f * 28,
            y: c.y - 34 + spread * 4,
            vx: c.f * (620 - Math.abs(spread) * 35),
            vy: spread * 55,
            dmg: Math.round(dmg * 0.52),
            color: col,
            fromPlayer: true,
            isSkill: true,
            lifeMs: 950,
            pierce: true,
            freezeHit: isFreeze,
          });
        }
        this.spawnBurst(c.x + c.f * 36, c.y - 34, col, 10);
        break;
      }
      case 'rush': {
        p.invulnMs = Math.max(p.invulnMs, 340);
        c.set('dash');
        c.gt = 0;
        for (const e of this.enemies) {
          if (e.dead || e.hp <= 0) continue;
          const dx = (e.x - c.x) * c.f;
          if (dx > -24 && dx < 320) {
            this.damageEnemy(e, dmg, c.f, true, true);
          }
        }
        this.shakeIntensity = Math.max(this.shakeIntensity, 8);
        break;
      }
      case 'thrust': {
        p.invulnMs = Math.max(p.invulnMs, 260);
        c.sk = { ...getComboDef(c.weapon, 2), lunge: 24, big: true };
        c.set('attack');
        for (const e of this.enemies) {
          if (e.dead || e.hp <= 0) continue;
          const dx = (e.x - c.x) * c.f;
          if (dx > -16 && dx < 310 + e.w * 0.4) {
            this.damageEnemy(e, dmg, c.f, true, true);
          }
        }
        this.sfFx.push({
          t: 'slash',
          x: c.x + c.f * 24,
          y: c.y - SF_SCALE * 2,
          f: c.f,
          a0: 1.1,
          a1: 2.0,
          rIn: SF_SCALE * 1.2,
          rOut: SF_SCALE * 6.2,
          age: 0,
          life: 0.25,
          dur: 0.1,
          c: c.el,
        });
        this.shakeIntensity = Math.max(this.shakeIntensity, 8);
        break;
      }
      case 'dive': {
        c.vy = -SF_SCALE * 13;
        c.vx = c.f * SF_SCALE * 16;
        c.sk = getComboDef(c.weapon, 2);
        c.set('attack');
        this.fx.push({
          kind: 'ring',
          x: c.x + c.f * 84,
          y: GROUND_Y - 14,
          face: c.f,
          radius: 16,
          maxRadius: skill.radius ?? 215,
          dmg,
          color: col,
          lifeMs: 360,
          maxLifeMs: 360,
          tickAccumMs: 0,
          done: false,
        });
        this.shakeIntensity = Math.max(this.shakeIntensity, 10);
        break;
      }
      case 'ring':
      case 'nova':
      case 'freeze':
      case 'roar':
      case 'hammerslam': {
        c.sk = getComboDef(c.weapon, 2);
        c.set('attack');
        const maxR = skill.radius ?? 220;
        const shouldFreeze = skill.kind === 'freeze' || Boolean(skill.freeze);
        this.fx.push({
          kind: 'ring',
          x: p.x,
          y: GROUND_Y - 22,
          face: c.f,
          radius: 16,
          maxRadius: maxR,
          dmg,
          healPct: skill.healPct,
          freeze: shouldFreeze,
          color: col,
          lifeMs: 380,
          maxLifeMs: 380,
          tickAccumMs: 0,
          done: false,
        });
        this.sfFx.push({
          t: 'ring',
          x: p.x,
          y: GROUND_Y - 10,
          f: c.f,
          r0: SF_SCALE * 0.4,
          r1: maxR,
          age: 0,
          life: 0.36,
          c: c.el,
          flat: 0.28,
        });
        this.shakeIntensity = Math.max(this.shakeIntensity, skill.kind === 'hammerslam' ? 14 : 9);
        break;
      }
      case 'spikes': {
        c.sk = getComboDef(c.weapon, 2);
        c.set('attack');
        this.fx.push({
          kind: 'spikes',
          x: p.x,
          y: GROUND_Y,
          face: c.f,
          radius: 0,
          dmg,
          color: col,
          lifeMs: 520,
          maxLifeMs: 520,
          tickAccumMs: 0,
          spikeIndex: 0,
          done: false,
        });
        this.shakeIntensity = Math.max(this.shakeIntensity, 7);
        break;
      }
      case 'pull': {
        c.set('cast');
        c.tick = 0;
        c.beamOn = false;
        this.fx.push({
          kind: 'pull',
          x: p.x,
          y: p.y - 20,
          face: c.f,
          radius: 340,
          dmg,
          color: col,
          lifeMs: 700,
          maxLifeMs: 700,
          tickAccumMs: 0,
          done: false,
        });
        this.shakeIntensity = Math.max(this.shakeIntensity, 6);
        break;
      }
      case 'homing': {
        c.set('cast');
        c.tick = 0;
        c.beamOn = false;
        for (let i = 0; i < 4; i++) {
          const ang = -0.8 + i * 0.55;
          this.projectiles.push({
            id: this.nextProjectileId++,
            x: p.x + c.f * 20,
            y: p.y - 42,
            vx: Math.cos(ang) * 320 * c.f,
            vy: Math.sin(ang) * 260 - 120,
            dmg: Math.round(dmg * 0.58),
            color: col,
            fromPlayer: true,
            isSkill: true,
            homing: true,
            lifeMs: 1650,
            delayMs: i * 65,
          });
        }
        break;
      }
      case 'orbs': {
        c.sk = getComboDef(c.weapon, 1);
        c.set('attack');
        this.fx.push({
          kind: 'orbs',
          x: p.x,
          y: p.y - 30,
          face: c.f,
          radius: 68,
          orbAngle: 0,
          dmg,
          color: col,
          lifeMs: 4200,
          maxLifeMs: 4200,
          tickAccumMs: 0,
          done: false,
        });
        break;
      }
      case 'guard': {
        p.guardMs = 1800;
        p.invulnMs = Math.max(p.invulnMs, 650);
        const healAmt = Math.round(p.maxHp * (skill.healPct ?? 0.12));
        if (healAmt > 0) {
          p.hp = Math.min(p.maxHp, p.hp + healAmt);
        }
        this.fx.push({
          kind: 'ring',
          x: p.x,
          y: p.y - 26,
          face: c.f,
          radius: 16,
          maxRadius: skill.radius ?? 160,
          dmg,
          color: col,
          lifeMs: 320,
          maxLifeMs: 320,
          tickAccumMs: 0,
          done: false,
        });
        this.sound.playParry();
        break;
      }
      case 'meteor': {
        c.sk = getComboDef(c.weapon, 2);
        c.set('attack');
        for (let i = 0; i < 3; i++) {
          const targetX = Math.max(80, Math.min(WORLD_W - 80, p.x + c.f * (120 + i * 110)));
          this.projectiles.push({
            id: this.nextProjectileId++,
            x: targetX - c.f * 130,
            y: -60 - i * 40,
            vx: c.f * 260,
            vy: 640,
            dmg,
            color: col,
            fromPlayer: true,
            isSkill: true,
            meteor: true,
            lifeMs: 1400,
            delayMs: i * 140,
          });
        }
        this.shakeIntensity = Math.max(this.shakeIntensity, 8);
        break;
      }
      case 'inferno': {
        c.sk = getComboDef(c.weapon, 2);
        c.set('attack');
        this.fx.push({
          kind: 'inferno',
          x: p.x,
          y: p.y - 26,
          face: c.f,
          radius: skill.radius ?? 190,
          dmg: Math.max(55, Math.round(dmg * 0.48)),
          color: col,
          lifeMs: 2800,
          maxLifeMs: 2800,
          tickAccumMs: 0,
          done: false,
        });
        this.shakeIntensity = Math.max(this.shakeIntensity, 7);
        break;
      }
      case 'shuriken': {
        c.sk = getComboDef(c.weapon, 0);
        c.set('attack');
        for (let i = 0; i < 5; i++) {
          const spread = i - 2;
          this.projectiles.push({
            id: this.nextProjectileId++,
            x: p.x + c.f * 26,
            y: p.y - 34,
            vx: c.f * 680,
            vy: spread * 48,
            dmg: Math.round(dmg * 0.5),
            color: col,
            fromPlayer: true,
            isSkill: true,
            shuriken: true,
            pierce: true,
            lifeMs: 900,
          });
        }
        break;
      }
      case 'blink': {
        const ahead = this.enemies
          .filter((e) => !e.dead && e.hp > 0 && Math.abs(e.x - p.x) < 420)
          .sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
        const destX = Math.max(
          64,
          Math.min(
            WORLD_W - 64,
            ahead ? ahead.x + c.f * 58 : p.x + c.f * 250
          )
        );
        const minX = Math.min(p.x, destX) - 40;
        const maxX = Math.max(p.x, destX) + 60;
        this.sfGhosts.push({
          snap: {
            x: c.x,
            y: c.y,
            f: c.f,
            scale: 1,
            t: c.t,
            pose: { ...c.pose },
            el: c.el,
            heroId: c.heroId,
            custom: c.custom,
            weapon: c.weapon,
          },
          age: 0,
          life: 0.4,
        });
        c.x = destX;
        p.x = destX;
        p.invulnMs = Math.max(p.invulnMs, 350);
        c.sk = getComboDef(c.weapon, 2);
        c.set('attack');
        for (const e of this.enemies) {
          if (!e.dead && e.hp > 0 && e.x >= minX && e.x <= maxX) {
            this.damageEnemy(e, dmg, c.f, true, true);
          }
        }
        this.spawnBurst(destX, p.y - 30, col, 14);
        break;
      }
      case 'blizzard': {
        c.set('cast');
        c.tick = 0;
        c.beamOn = false;
        this.fx.push({
          kind: 'blizzard',
          x: Math.max(120, Math.min(WORLD_W - 120, p.x + c.f * 135)),
          y: GROUND_Y,
          face: c.f,
          radius: skill.radius ?? 215,
          dmg: Math.max(45, Math.round(dmg * 0.45)),
          color: col,
          lifeMs: 2600,
          maxLifeMs: 2600,
          tickAccumMs: 0,
          done: false,
        });
        break;
      }
      case 'lightning': {
        c.sk = getComboDef(c.weapon, 2);
        c.set('attack');
        const targets = this.enemies
          .filter((e) => !e.dead && e.hp > 0 && Math.abs(e.x - p.x) < 460)
          .sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))
          .slice(0, 3);
        const strikeXs =
          targets.length > 0
            ? targets.map((t) => t.x)
            : [p.x + c.f * 110, p.x + c.f * 200, p.x + c.f * 290];
        for (const sx of strikeXs) {
          this.fx.push({
            kind: 'lightning',
            x: sx,
            y: GROUND_Y,
            face: c.f,
            radius: 0,
            color: col,
            lifeMs: 320,
            maxLifeMs: 320,
            tickAccumMs: 0,
            done: false,
          });
          this.spawnBurst(sx, GROUND_Y - 12, '#ffd726', 10);
          for (const e of this.enemies) {
            if (!e.dead && e.hp > 0 && Math.abs(e.x - sx) < e.w * 0.5 + 54) {
              this.damageEnemy(e, dmg, c.f, true, true);
            }
          }
        }
        this.shakeIntensity = Math.max(this.shakeIntensity, 10);
        break;
      }
      case 'chain': {
        c.set('cast');
        c.tick = 0;
        c.beamOn = false;
        const nearby = this.enemies
          .filter((e) => !e.dead && e.hp > 0 && Math.abs(e.x - p.x) < 460)
          .sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))
          .slice(0, 5);
        const pts: Array<{ x: number; y: number }> = [{ x: p.x, y: p.y - 36 }];
        for (const e of nearby) {
          const cy = e.kind === 'bat' ? e.y : GROUND_Y - e.h * 0.5;
          pts.push({ x: e.x, y: cy });
          this.damageEnemy(e, dmg, c.f, true, true);
        }
        if (pts.length === 1) {
          pts.push({ x: p.x + c.f * 240, y: p.y - 36 });
        }
        this.fx.push({
          kind: 'chain',
          x: p.x,
          y: p.y - 36,
          face: c.f,
          radius: 0,
          color: col,
          points: pts,
          lifeMs: 320,
          maxLifeMs: 320,
          tickAccumMs: 0,
          done: false,
        });
        this.shakeIntensity = Math.max(this.shakeIntensity, 8);
        break;
      }
      case 'dragon': {
        c.sk = getComboDef(c.weapon, 2);
        c.set('attack');
        this.fx.push({
          kind: 'dragon',
          x: p.x + c.f * 36,
          y: p.y - 44,
          face: c.f,
          radius: 95,
          dmg: Math.max(80, Math.round(dmg * 0.68)),
          color: col,
          secondaryColor: this.activeElement.c2,
          lifeMs: 1100,
          maxLifeMs: 1100,
          tickAccumMs: 0,
          done: false,
        });
        this.shakeIntensity = Math.max(this.shakeIntensity, 8);
        break;
      }
    }

    this.sound.playSkill((slotIdx + 1) as 1 | 2 | 3);
    this.recordMissionProgress('skills', 1);
    this.emitHud(true);
  }

  private executeUniqueSkill() {
    if (this.status !== 'PLAYING') return;
    const c = this.fighter;
    const p = this.player;
    const sysUnlocked = isUniqueSkillSystemUnlocked(this.hero.id, this.saveData);
    const skill = getEquippedUniqueSkillForHero(this.hero.id, this.saveData);
    if (!sysUnlocked || !skill) return;
    if (p.uniqueSkillCdMs > 0 || ['cast', 'spin', 'volley'].includes(c.state)) return;

    const skillLv = this.saveData.skillSystem?.unlockedSkills[skill.id]?.level ?? 1;
    const stats = getUniqueSkillStats(skill, skillLv);
    p.uniqueSkillMaxCdMs = Math.max(
      2000,
      Math.round(stats.cooldownMs * this.getCooldownMultiplier())
    );
    p.uniqueSkillCdMs = p.uniqueSkillMaxCdMs;

    const ax = this.getMoveAxis();
    if (Math.abs(ax) > 0.15) {
      c.f = ax > 0 ? 1 : -1;
      p.face = c.f;
    }

    const col = skill.color;
    const col2 = skill.secondaryColor;
    const combatDmg = Math.round(stats.scaledDamage * 3.6);

    if (stats.shieldHp > 0) {
      p.shieldHp = Math.min(stats.shieldHp * 2, p.shieldHp + stats.shieldHp);
      p.maxShieldHp = Math.max(p.maxShieldHp, p.shieldHp);
      this.damageNumbers.push({
        x: p.x,
        y: p.y - 88,
        text: `+${stats.shieldHp} SHIELD`,
        color: '#38bdf8',
        big: true,
        lifeMs: 850,
        maxLifeMs: 850,
      });
    }

    if (stats.healPct > 0) {
      const healAmt = Math.max(1, Math.round(p.maxHp * stats.healPct));
      p.hp = Math.min(p.maxHp, p.hp + healAmt);
      this.sound.playHealOrb();
      this.damageNumbers.push({
        x: p.x,
        y: p.y - 110,
        text: `+${healAmt} HP`,
        color: '#44ff88',
        big: true,
        lifeMs: 850,
        maxLifeMs: 850,
      });
    }

    if (stats.speedBoostMs > 0 && stats.speedBoostPct > 0) {
      p.speedBoostPct = Math.max(p.speedBoostPct, stats.speedBoostPct);
      p.speedBoostMs = Math.max(p.speedBoostMs, stats.speedBoostMs);
      this.damageNumbers.push({
        x: p.x,
        y: p.y - 66,
        text: `SPEED +${stats.speedBoostPct}%`,
        color: '#7dd3fc',
        lifeMs: 800,
        maxLifeMs: 800,
      });
    }

    switch (skill.effectType) {
      case 'slash_lifesteal': {
        c.sk = SK_WAVE;
        c.set('attack');
        this.fx.push({
          kind: 'eclipse',
          x: p.x,
          y: p.y - 26,
          face: c.f,
          radius: 18,
          maxRadius: 225,
          dmg: Math.round(combatDmg * 0.65),
          color: col,
          secondaryColor: col2,
          lifeMs: 480,
          maxLifeMs: 480,
          tickAccumMs: 0,
          done: false,
        });
        this.projectiles.push({
          id: this.nextProjectileId++,
          fromPlayer: true,
          isSkill: true,
          x: p.x + c.f * 30,
          y: p.y - 34,
          vx: c.f * 690,
          vy: 0,
          dmg: Math.round(combatDmg * 0.68),
          color: col,
          lifeMs: 900,
          pierce: true,
          wave: true,
        });
        this.spawnBurst(p.x + c.f * 45, p.y - 32, col, 16);
        this.shakeIntensity = Math.max(this.shakeIntensity, 10);
        break;
      }
      case 'magma_eruption': {
        c.sk = getComboDef(c.weapon, 2);
        c.set('attack');
        for (let i = 0; i < 5; i++) {
          const px = Math.max(60, Math.min(WORLD_W - 60, p.x + c.f * (-40 + i * 86)));
          this.fx.push({
            kind: 'spike',
            x: px,
            y: GROUND_Y,
            face: c.f,
            radius: 0,
            color: col,
            secondaryColor: col2,
            lifeMs: 460,
            maxLifeMs: 460,
            tickAccumMs: 0,
            done: false,
          });
          this.spawnBurst(px, GROUND_Y - 12, col, 10);
          for (const e of this.enemies) {
            if (e.dead || e.hp <= 0) continue;
            if (Math.abs(e.x - px) < e.w * 0.5 + 54) {
              this.damageEnemy(e, Math.round(combatDmg * 0.62), c.f, true, true);
              e.burnMs = Math.max(e.burnMs, stats.burnMs);
              e.burnDmg = Math.max(e.burnDmg, Math.round(combatDmg * 0.16));
            }
          }
        }
        this.shakeIntensity = Math.max(this.shakeIntensity, 12);
        break;
      }
      case 'frost_prison': {
        c.set('cast');
        c.tick = 0;
        c.beamOn = false;
        this.fx.push({
          kind: 'ring',
          x: p.x,
          y: p.y - 24,
          face: c.f,
          radius: 18,
          maxRadius: 250,
          dmg: Math.round(combatDmg * 0.72),
          freeze: true,
          color: col,
          lifeMs: 420,
          maxLifeMs: 420,
          tickAccumMs: 0,
          done: false,
        });
        for (const e of this.enemies) {
          if (!e.dead && e.hp > 0 && Math.abs(e.x - p.x) < 260) {
            e.freezeMs = Math.max(e.freezeMs, e.kind === 'boss' ? Math.round(stats.freezeMs * 0.55) : stats.freezeMs);
          }
        }
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2;
          this.projectiles.push({
            id: this.nextProjectileId++,
            fromPlayer: true,
            isSkill: true,
            x: p.x,
            y: p.y - 34,
            vx: Math.cos(ang) * 560,
            vy: Math.sin(ang) * 210,
            dmg: Math.round(combatDmg * 0.45),
            color: col,
            lifeMs: 750,
            pierce: true,
            freezeHit: true,
          });
        }
        this.shakeIntensity = Math.max(this.shakeIntensity, 8);
        break;
      }
      case 'thunder_cataclysm': {
        c.sk = getComboDef(c.weapon, 2);
        c.set('attack');
        const targets = this.enemies
          .filter((e) => !e.dead && e.hp > 0 && Math.abs(e.x - p.x) < 500)
          .sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))
          .slice(0, 4);
        const strikeXs =
          targets.length > 0
            ? targets.map((t) => t.x)
            : [p.x + c.f * 95, p.x + c.f * 185, p.x + c.f * 275, p.x + c.f * 365];
        for (const sx of strikeXs) {
          this.fx.push({
            kind: 'lightning',
            x: sx,
            y: GROUND_Y,
            face: c.f,
            radius: 0,
            color: col,
            lifeMs: 360,
            maxLifeMs: 360,
            tickAccumMs: 0,
            done: false,
          });
          this.spawnBurst(sx, GROUND_Y - 16, col2, 12);
          for (const e of this.enemies) {
            if (!e.dead && e.hp > 0 && Math.abs(e.x - sx) < e.w * 0.5 + 62) {
              this.damageEnemy(e, Math.round(combatDmg * 0.78), c.f, true, true);
              e.stunMs = Math.max(
                e.stunMs,
                e.kind === 'boss' ? Math.round(stats.stunMs * 0.55) : stats.stunMs
              );
            }
          }
        }
        this.shakeIntensity = Math.max(this.shakeIntensity, 12);
        break;
      }
      case 'cross_snare_stun': {
        c.vx = -c.f * SF_SCALE * 14;
        p.invulnMs = Math.max(p.invulnMs, 350);
        c.sk = getComboDef(c.weapon, 0);
        c.set('attack');
        for (let i = 0; i < 7; i++) {
          const spread = i - 3;
          this.projectiles.push({
            id: this.nextProjectileId++,
            fromPlayer: true,
            isSkill: true,
            x: p.x + c.f * 28,
            y: p.y - 34 + spread * 3,
            vx: c.f * (680 - Math.abs(spread) * 30),
            vy: spread * 46,
            dmg: Math.round(combatDmg * 0.54),
            color: col,
            lifeMs: 920,
            pierce: true,
            stunMs: stats.stunMs,
          });
        }
        this.spawnBurst(p.x + c.f * 36, p.y - 34, col, 12);
        this.shakeIntensity = Math.max(this.shakeIntensity, 7);
        break;
      }
      case 'holy_bastion_shield': {
        c.set('cast');
        c.tick = 0;
        c.beamOn = false;
        p.guardMs = Math.max(p.guardMs, 1600);
        p.invulnMs = Math.max(p.invulnMs, 500);
        this.fx.push({
          kind: 'sanctuary',
          x: p.x,
          y: p.y - 26,
          face: c.f,
          radius: 22,
          maxRadius: 235,
          dmg: combatDmg,
          color: col,
          secondaryColor: col2,
          lifeMs: 900,
          maxLifeMs: 900,
          tickAccumMs: 0,
          done: false,
        });
        this.sound.playParry();
        this.shakeIntensity = Math.max(this.shakeIntensity, 9);
        break;
      }
      case 'crimson_harvest': {
        c.sk = getComboDef(c.weapon, 2);
        c.set('attack');
        this.fx.push({
          kind: 'pull',
          x: p.x,
          y: p.y - 20,
          face: c.f,
          radius: 340,
          dmg: Math.round(combatDmg * 0.6),
          color: col,
          lifeMs: 500,
          maxLifeMs: 500,
          tickAccumMs: 0,
          done: false,
        });
        for (const e of this.enemies) {
          if (!e.dead && e.hp > 0 && Math.abs(e.x - p.x) < 230) {
            this.damageEnemy(e, Math.round(combatDmg * 0.7), c.f, true, true);
          }
        }
        this.sfFx.push({
          t: 'slash',
          x: p.x,
          y: p.y - SF_SCALE * 2,
          f: c.f,
          a0: -1.6,
          a1: 2.2,
          rIn: SF_SCALE * 1.1,
          rOut: SF_SCALE * 6.4,
          age: 0,
          life: 0.28,
          dur: 0.1,
          c: { ...c.el, c1: col, c2: col2 },
        });
        this.shakeIntensity = Math.max(this.shakeIntensity, 11);
        break;
      }
      case 'phantom_ambush': {
        const ahead = this.enemies
          .filter((e) => !e.dead && e.hp > 0 && Math.abs(e.x - p.x) < 460)
          .sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
        const destX = Math.max(
          64,
          Math.min(WORLD_W - 64, ahead ? ahead.x + c.f * 58 : p.x + c.f * 240)
        );
        const minX = Math.min(p.x, destX) - 55;
        const maxX = Math.max(p.x, destX) + 65;
        this.sfGhosts.push({
          snap: {
            x: c.x,
            y: c.y,
            f: c.f,
            scale: 1,
            t: c.t,
            pose: { ...c.pose },
            el: c.el,
            heroId: c.heroId,
            custom: c.custom,
            weapon: c.weapon,
          },
          age: 0,
          life: 0.45,
        });
        c.x = destX;
        p.x = destX;
        p.invulnMs = Math.max(p.invulnMs, 420);
        c.sk = getComboDef(c.weapon, 2);
        c.set('attack');
        for (const e of this.enemies) {
          if (!e.dead && e.hp > 0 && e.x >= minX && e.x <= maxX) {
            this.damageEnemy(e, combatDmg, c.f, true, true, 0, true);
          }
        }
        this.spawnBurst(destX, p.y - 30, col, 18);
        this.shakeIntensity = Math.max(this.shakeIntensity, 10);
        break;
      }
      case 'dragon_dive_pierce': {
        c.vy = -SF_SCALE * 14;
        c.vx = c.f * SF_SCALE * 17;
        p.invulnMs = Math.max(p.invulnMs, 420);
        c.sk = getComboDef(c.weapon, 2);
        c.set('attack');
        this.fx.push({
          kind: 'ring',
          x: Math.max(70, Math.min(WORLD_W - 70, c.x + c.f * 96)),
          y: GROUND_Y - 14,
          face: c.f,
          radius: 18,
          maxRadius: 235,
          dmg: combatDmg,
          stunMs: stats.stunMs,
          ignoreDefPct: skill.ignoreDefPct ?? 0.45,
          color: col,
          lifeMs: 400,
          maxLifeMs: 400,
          tickAccumMs: 0,
          done: false,
        });
        this.fx.push({
          kind: 'dragon',
          x: p.x + c.f * 36,
          y: p.y - 44,
          face: c.f,
          radius: 90,
          dmg: Math.round(combatDmg * 0.35),
          color: col,
          secondaryColor: col2,
          lifeMs: 700,
          maxLifeMs: 700,
          tickAccumMs: 0,
          done: false,
        });
        this.shakeIntensity = Math.max(this.shakeIntensity, 12);
        break;
      }
      case 'astral_sanctuary': {
        c.set('cast');
        c.tick = 0;
        c.beamOn = false;
        p.invulnMs = Math.max(p.invulnMs, 450);
        this.fx.push({
          kind: 'sanctuary',
          x: p.x,
          y: p.y - 26,
          face: c.f,
          radius: 22,
          maxRadius: 225,
          dmg: Math.round(combatDmg * 0.72),
          stunMs: stats.stunMs,
          color: col,
          secondaryColor: col2,
          lifeMs: 950,
          maxLifeMs: 950,
          tickAccumMs: 0,
          done: false,
        });
        this.fx.push({
          kind: 'orbs',
          x: p.x,
          y: p.y - 30,
          face: c.f,
          radius: 72,
          orbAngle: 0,
          dmg: Math.round(combatDmg * 0.48),
          color: col,
          lifeMs: 3600,
          maxLifeMs: 3600,
          tickAccumMs: 0,
          done: false,
        });
        this.shakeIntensity = Math.max(this.shakeIntensity, 8);
        break;
      }
      case 'spectral_vortex': {
        c.set('cast');
        c.tick = 0;
        c.beamOn = false;
        const rx = Math.max(90, Math.min(WORLD_W - 90, p.x + c.f * 135));
        this.fx.push({
          kind: 'voidrift',
          x: rx,
          y: GROUND_Y - 36,
          face: c.f,
          radius: 290,
          dmg: combatDmg,
          slowMs: stats.slowMs,
          stunMs: stats.stunMs,
          color: col,
          secondaryColor: col2,
          lifeMs: 820,
          maxLifeMs: 820,
          tickAccumMs: 0,
          done: false,
        });
        this.shakeIntensity = Math.max(this.shakeIntensity, 8);
        break;
      }
      case 'venom_blitz': {
        p.invulnMs = Math.max(p.invulnMs, 380);
        c.set('dash');
        c.gt = 0;
        for (const e of this.enemies) {
          if (e.dead || e.hp <= 0) continue;
          const dx = (e.x - c.x) * c.f;
          if (dx > -30 && dx < 340) {
            this.damageEnemy(e, combatDmg, c.f, true, true);
            e.burnMs = Math.max(e.burnMs, stats.burnMs);
            e.burnDmg = Math.max(e.burnDmg, Math.round(combatDmg * 0.22));
            this.spawnBurst(e.x, GROUND_Y - e.h * 0.5, col, 10);
          }
        }
        this.spawnBurst(p.x + c.f * 90, p.y - 30, col2, 16);
        this.shakeIntensity = Math.max(this.shakeIntensity, 8);
        break;
      }
      case 'oblivion_pierce': {
        c.sk = { ...getComboDef(c.weapon, 2), lunge: 20, big: true };
        c.set('attack');
        const ignoreDef = skill.ignoreDefPct ?? 0.6;
        for (const e of this.enemies) {
          if (e.dead || e.hp <= 0) continue;
          const dx = (e.x - c.x) * c.f;
          if (dx > -24 && dx < 310 + e.w * 0.4) {
            this.damageEnemy(e, combatDmg, c.f, true, true, ignoreDef);
            e.stunMs = Math.max(
              e.stunMs,
              e.kind === 'boss' ? Math.round(stats.stunMs * 0.55) : stats.stunMs
            );
          }
        }
        this.sfFx.push({
          t: 'slash',
          x: c.x + c.f * 28,
          y: c.y - SF_SCALE * 2,
          f: c.f,
          a0: -1.4,
          a1: 2.3,
          rIn: SF_SCALE * 1.4,
          rOut: SF_SCALE * 6.8,
          age: 0,
          life: 0.3,
          dur: 0.1,
          c: { ...c.el, c1: col, c2: col2 },
        });
        this.shakeIntensity = Math.max(this.shakeIntensity, 12);
        break;
      }
      case 'tempest_stride': {
        p.invulnMs = Math.max(p.invulnMs, 360);
        c.set('dash');
        c.gt = 0;
        const nearby = this.enemies
          .filter((e) => !e.dead && e.hp > 0 && Math.abs(e.x - p.x) < 460)
          .sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))
          .slice(0, 6);
        const pts: Array<{ x: number; y: number }> = [{ x: p.x, y: p.y - 36 }];
        for (const e of nearby) {
          const cy = e.kind === 'bat' ? e.y : GROUND_Y - e.h * 0.5;
          pts.push({ x: e.x, y: cy });
          this.damageEnemy(e, Math.round(combatDmg * 0.9), c.f, true, true);
          e.slowMs = Math.max(e.slowMs ?? 0, stats.slowMs);
        }
        if (pts.length === 1) {
          pts.push({ x: p.x + c.f * 260, y: p.y - 36 });
        }
        this.fx.push({
          kind: 'chain',
          x: p.x,
          y: p.y - 36,
          face: c.f,
          radius: 0,
          color: col,
          points: pts,
          lifeMs: 360,
          maxLifeMs: 360,
          tickAccumMs: 0,
          done: false,
        });
        this.shakeIntensity = Math.max(this.shakeIntensity, 9);
        break;
      }
      case 'sakura_iaido': {
        c.sk = getComboDef(c.weapon, 2);
        c.set('attack');
        p.invulnMs = Math.max(p.invulnMs, 380);
        for (let i = 0; i < 4; i++) {
          this.sfFx.push({
            t: 'slash',
            x: p.x + c.f * (i * 36),
            y: p.y - SF_SCALE * (1.8 + (i % 2) * 0.8),
            f: i % 2 === 0 ? c.f : (-c.f as 1 | -1),
            a0: -1.8 + i * 0.35,
            a1: 1.9 + i * 0.25,
            rIn: SF_SCALE * 1.1,
            rOut: SF_SCALE * 5.8,
            age: 0,
            life: 0.26 + i * 0.04,
            dur: 0.09,
            c: { ...c.el, c1: col, c2: col2 },
          });
        }
        for (const e of this.enemies) {
          if (!e.dead && e.hp > 0 && Math.abs(e.x - p.x) < 260) {
            this.damageEnemy(e, combatDmg, c.f, true, true);
            e.burnMs = Math.max(e.burnMs, stats.burnMs);
            e.burnDmg = Math.max(e.burnDmg, Math.round(combatDmg * 0.16));
          }
        }
        this.spawnBurst(p.x + c.f * 60, p.y - 38, col2, 20);
        this.shakeIntensity = Math.max(this.shakeIntensity, 10);
        break;
      }
      case 'void_collapse': {
        c.set('cast');
        c.tick = 0;
        c.beamOn = false;
        const rx = Math.max(100, Math.min(WORLD_W - 100, p.x + c.f * 145));
        this.fx.push({
          kind: 'voidrift',
          x: rx,
          y: GROUND_Y - 38,
          face: c.f,
          radius: 310,
          dmg: combatDmg,
          freeze: true,
          stunMs: stats.freezeMs,
          color: col,
          secondaryColor: col2,
          lifeMs: 760,
          maxLifeMs: 760,
          tickAccumMs: 0,
          done: false,
        });
        this.shakeIntensity = Math.max(this.shakeIntensity, 10);
        break;
      }
      case 'hellfire_apocalypse': {
        c.sk = getComboDef(c.weapon, 2);
        c.set('attack');
        for (let i = 0; i < 4; i++) {
          const targetX = Math.max(80, Math.min(WORLD_W - 80, p.x + c.f * (95 + i * 100)));
          this.projectiles.push({
            id: this.nextProjectileId++,
            x: targetX - c.f * 130,
            y: -70 - i * 45,
            vx: c.f * 270,
            vy: 660,
            dmg: Math.round(combatDmg * 0.72),
            color: col,
            fromPlayer: true,
            isSkill: true,
            meteor: true,
            burnMs: stats.burnMs,
            burnDmg: Math.round(combatDmg * 0.16),
            lifeMs: 1450,
            delayMs: i * 120,
          });
        }
        this.shakeIntensity = Math.max(this.shakeIntensity, 12);
        break;
      }
      case 'lunar_stasis': {
        c.set('cast');
        c.tick = 0;
        c.beamOn = false;
        this.fx.push({
          kind: 'eclipse',
          x: p.x,
          y: p.y - 28,
          face: c.f,
          radius: 22,
          maxRadius: 260,
          dmg: Math.round(combatDmg * 0.65),
          freeze: true,
          color: col,
          secondaryColor: col2,
          lifeMs: 620,
          maxLifeMs: 620,
          tickAccumMs: 0,
          done: false,
        });
        for (const e of this.enemies) {
          if (!e.dead && e.hp > 0 && Math.abs(e.x - p.x) < 270) {
            e.freezeMs = Math.max(e.freezeMs, e.kind === 'boss' ? Math.round(stats.freezeMs * 0.55) : stats.freezeMs);
          }
        }
        this.fx.push({
          kind: 'orbs',
          x: p.x,
          y: p.y - 30,
          face: c.f,
          radius: 74,
          orbAngle: 0,
          dmg: Math.round(combatDmg * 0.48),
          color: col,
          lifeMs: 4000,
          maxLifeMs: 4000,
          tickAccumMs: 0,
          done: false,
        });
        this.shakeIntensity = Math.max(this.shakeIntensity, 9);
        break;
      }
      case 'titan_quake': {
        c.sk = getComboDef(c.weapon, 2);
        c.set('attack');
        for (const fDir of [1, -1] as Array<1 | -1>) {
          this.fx.push({
            kind: 'spikes',
            x: p.x,
            y: GROUND_Y,
            face: fDir,
            radius: 0,
            dmg: Math.round(combatDmg * 0.68),
            stunMs: stats.stunMs,
            color: col,
            lifeMs: 520,
            maxLifeMs: 520,
            tickAccumMs: 0,
            spikeIndex: 0,
            done: false,
          });
        }
        this.fx.push({
          kind: 'ring',
          x: p.x,
          y: GROUND_Y - 18,
          face: c.f,
          radius: 18,
          maxRadius: 250,
          dmg: Math.round(combatDmg * 0.65),
          stunMs: stats.stunMs,
          color: col,
          lifeMs: 420,
          maxLifeMs: 420,
          tickAccumMs: 0,
          done: false,
        });
        this.shakeIntensity = Math.max(this.shakeIntensity, 16);
        break;
      }
      case 'emperor_dominion': {
        c.set('cast');
        c.tick = 0;
        c.beamOn = false;
        this.fx.push({
          kind: 'beam',
          x: p.x,
          y: p.y - 32,
          face: c.f,
          radius: 0,
          dmg: Math.round(combatDmg * 0.34),
          thickness: 68,
          stunMs: stats.stunMs,
          ignoreDefPct: skill.ignoreDefPct ?? 0.25,
          color: col,
          secondaryColor: col2,
          lifeMs: 760,
          maxLifeMs: 760,
          tickAccumMs: 0,
          done: false,
        });
        this.fx.push({
          kind: 'eclipse',
          x: p.x,
          y: p.y - 26,
          face: c.f,
          radius: 20,
          maxRadius: 220,
          dmg: Math.round(combatDmg * 0.4),
          stunMs: stats.stunMs,
          ignoreDefPct: skill.ignoreDefPct ?? 0.25,
          color: col,
          secondaryColor: col2,
          lifeMs: 540,
          maxLifeMs: 540,
          tickAccumMs: 0,
          done: false,
        });
        this.shakeIntensity = Math.max(this.shakeIntensity, 14);
        break;
      }
    }

    this.sound.playUniqueSkill(skill.rarity);
    this.showToast(`${skill.name.toUpperCase()}!`, skill.color);
    this.recordMissionProgress('skills', 1);
    this.emitHud(true);
  }

  private updatePlayer(dt: number, dtMs: number) {
    const p = this.player;
    const c = this.fighter;

    if (this.held.attack && ['idle', 'walk', 'run', 'air'].includes(c.state)) {
      this.atkQueued = true;
    }

    if (p.dashCooldownMs > 0) p.dashCooldownMs = Math.max(0, p.dashCooldownMs - dtMs);
    if (p.invulnMs > 0) p.invulnMs = Math.max(0, p.invulnMs - dtMs);
    if (p.guardMs > 0) p.guardMs = Math.max(0, p.guardMs - dtMs);
    if (p.uniqueSkillCdMs > 0) p.uniqueSkillCdMs = Math.max(0, p.uniqueSkillCdMs - dtMs);
    if (p.speedBoostMs > 0) {
      p.speedBoostMs = Math.max(0, p.speedBoostMs - dtMs);
      if (p.speedBoostMs <= 0) {
        p.speedBoostPct = 0;
      }
    }
    for (let i = 0; i < 3; i++) {
      if (p.skillCdsMs[i] > 0) {
        p.skillCdsMs[i] = Math.max(0, p.skillCdsMs[i] - dtMs);
      }
    }

    if (c.state !== 'spin' && this.ultCooldownMs > 0) {
      this.ultCooldownMs = Math.max(0, this.ultCooldownMs - dtMs);
    }
    const ultMaxCd = this.getEffectiveUltMaxCd();
    p.rage =
      c.state === 'spin'
        ? 100
        : Math.max(0, Math.min(100, Math.round((1 - this.ultCooldownMs / Math.max(1, ultMaxCd)) * 100)));
    p.ultTimerMs = c.state === 'spin' ? Math.max(0, Math.round((1.6 - c.st) * 1000)) : 0;

    c.t += dt;
    c.st += dt;
    c.flash = Math.max(0, c.flash - dt);
    if (c.ground) c.dj = false;

    const ax = this.getMoveAxis();
    const speedBoostMult = p.speedBoostMs > 0 ? 1 + p.speedBoostPct / 100 : 1;
    const speedRatio = (p.moveSpeed / 270) * (c.state === 'spin' ? 1.15 : 1) * speedBoostMult;
    if (p.speedBoostMs > 0 && Math.abs(ax) > 0.2 && Math.random() < 0.35) {
      this.spawnAuraParticle(p.x - c.f * 14, p.y - 18, '#7dd3fc');
    }

    switch (c.state) {
      case 'idle':
      case 'walk':
      case 'run':
      case 'air': {
        const targetVx = ax * SF_SCALE * 10 * speedRatio;
        const isIcyFloor = this.getActiveMapDef().id === 'ice-kingdom' && c.ground;
        if (isIcyFloor) {
          const accelRate = Math.abs(ax) > 0.1 ? 8.5 : 2.5;
          c.vx += (targetVx - c.vx) * Math.min(1, dt * accelRate);
        } else {
          c.vx = targetVx;
        }
        if (Math.abs(ax) > 0.15) {
          c.f = ax > 0 ? 1 : -1;
        }
        if (!c.ground) {
          p.walkPhase = 0;
          c.state = 'air';
          c.blend(P_air(c.vy), dt);
        } else if (Math.abs(ax) > 0.15) {
          p.walkPhase += dt;
          if (Math.abs(ax) < 0.58 || p.walkPhase < 0.16) {
            c.state = 'walk';
            c.blend(P_walk(c.t * 7.5), dt, 18);
          } else {
            c.state = 'run';
            c.blend(P_run(c.t * 11), dt, 22);
          }
        } else {
          p.walkPhase = 0;
          c.state = 'idle';
          c.blend(idlePose(c.t, c.weapon, c.heroId), dt, 12);
        }
        if (this.atkQueued) {
          this.atkQueued = false;
          c.sk = null;
          c.combo = 0;
          c.set('attack');
        }
        break;
      }
      case 'attack': {
        const A = c.sk || getComboDef(c.weapon, c.combo);
        const t = c.st / A.dur;
        if (t < 0.35) {
          c.pose = poseLerp(c.startPose, A.wind, easeOutCubic(t / 0.35));
        } else if (t < 0.55) {
          if (!c.struck) {
            c.struck = true;
            this.strikeFighter(c, A);
          }
          c.pose = poseLerp(A.wind, A.strike, easeOutCubic((t - 0.35) / 0.2), true);
        } else {
          c.pose = poseLerp(A.strike, idlePose(c.t, c.weapon, c.heroId), easeOutCubic((t - 0.55) / 0.45));
        }
        c.vx *= Math.exp(-dt * 10);
        const chain = !c.sk && this.atkQueued && c.combo < 2 && t > 0.55;
        if (chain) {
          normPose(c.pose);
          this.atkQueued = false;
          const n = c.combo + 1;
          if (Math.abs(ax) > 0.15) {
            c.f = ax > 0 ? 1 : -1;
          }
          c.set('attack');
          c.combo = n;
        } else if (t >= 1) {
          normPose(c.pose);
          this.atkQueued = false;
          c.sk = null;
          c.set(c.ground ? 'idle' : 'air');
        }
        break;
      }
      case 'dash': {
        c.vy = 0;
        c.vx = c.f * SF_SCALE * 42;
        c.blend(P_DASH, dt, 30);
        c.gt -= dt;
        if (c.gt <= 0) {
          c.gt = 0.03;
          this.sfGhosts.push({
            snap: {
              x: c.x,
              y: c.y,
              f: c.f,
              scale: 1,
              t: c.t,
              pose: { ...c.pose },
              el: c.el,
              heroId: c.heroId,
              custom: c.custom,
              weapon: c.weapon,
            },
            age: 0,
            life: 0.32,
          });
        }
        if (c.st > 0.2) {
          c.vx = c.f * SF_SCALE * 6;
          c.set(c.ground ? 'idle' : 'air');
        }
        break;
      }
      case 'cast': {
        c.vx *= Math.exp(-dt * 12);
        c.blend(P_CAST, dt, 20);
        const hasFxBeam = this.fx.some((q) => q.kind === 'beam');
        c.beamOn = !hasFxBeam && c.st > 0.18 && c.st < 0.85;
        if (c.beamOn) {
          c.tick -= dt;
          if (c.tick <= 0) {
            c.tick = 0.09;
            const by = joints(c, SF_SCALE).hR[1];
            let hit = false;
            for (const e of this.enemies) {
              if (e.dead || e.hp <= 0) continue;
              const dx = (e.x - c.x) * c.f;
              const ey = e.kind === 'bat' ? e.y : e.rig.y - SF_SCALE * 2.4 * e.rig.scale;
              if (dx > 0 && dx < LOGICAL_W * 1.1 && Math.abs(ey - by) < SF_SCALE * 2.6) {
                this.damageEnemy(e, (54 + Math.random() * 18) | 0, c.f, false, true);
                hit = true;
              }
            }
            if (hit) this.shakeIntensity = Math.max(this.shakeIntensity, 3);
          }
        }
        if (c.st > 0.72) {
          c.beamOn = false;
          c.set('idle');
        }
        break;
      }
      case 'volley': {
        c.vx *= Math.exp(-dt * 12);
        c.blend(P_RAISE, dt, 20);
        while (c.spawned < 7 && c.st > 0.12 + c.spawned * 0.07) {
          const tx = c.x + c.f * SF_SCALE * (3 + Math.random() * 9);
          const sx = tx - c.f * SF_SCALE * (6 + Math.random() * 3);
          const sy = -SF_SCALE * 2;
          const tt = 0.45;
          this.sfProjs.push({
            t: 'spear',
            x: sx,
            y: sy,
            f: c.f,
            vx: (tx - sx) / tt,
            vy: (GROUND_Y - sy) / tt,
          });
          c.spawned++;
        }
        if (c.st > 0.75) {
          c.set('idle');
        }
        break;
      }
      case 'spin': {
        c.vx = ax * SF_SCALE * 5;
        c.pose = {
          lean: 0.2,
          head: -0.1,
          uaR: 1.5,
          faR: 1.55,
          uaL: -1.2,
          faL: -0.8,
          thR: 0.7,
          shR: 0.15,
          thL: -0.6,
          shL: -0.4,
          sw: c.st * 26,
        };
        c.tick -= dt;
        if (c.tick <= 0 && c.st < 1.4) {
          c.tick = 0.1;
          for (const e of this.enemies) {
            if (e.dead || e.hp <= 0) continue;
            const dx = e.x - c.x;
            if (Math.abs(dx) < SF_SCALE * 5.2) {
              this.damageEnemy(e, (65 + Math.random() * 20) | 0, (Math.sign(dx) || 1) as 1 | -1, false, true);
              e.rig.vx = -(Math.sign(dx) || 1) * SF_SCALE * 3;
            }
          }
          this.shakeIntensity = Math.max(this.shakeIntensity, 3);
        }
        if (c.st >= 1.4 && !c.blast) {
          c.blast = true;
          this.hitstopMs = 120;
          this.shakeIntensity = Math.max(this.shakeIntensity, 14);
          this.sfFx.push({
            t: 'ring',
            x: c.x,
            y: c.y - SF_SCALE * 2,
            f: c.f,
            r0: SF_SCALE,
            r1: SF_SCALE * 9,
            age: 0,
            life: 0.5,
            c: c.el,
          });
          for (const e of this.enemies) {
            if (!e.dead && e.hp > 0 && Math.abs(e.x - c.x) < SF_SCALE * 7) {
              this.damageEnemy(
                e,
                (320 + Math.random() * 80) | 0,
                (Math.sign(e.x - c.x) || 1) as 1 | -1,
                true,
                true
              );
            }
          }
        }
        if (c.st > 1.6) {
          normPose(c.pose);
          c.set('idle');
        }
        break;
      }
      default:
        c.set('idle');
        break;
    }

    c.phys(dt, GROUND_Y, SF_SCALE);
    c.x = Math.max(48, Math.min(WORLD_W - 48, c.x));
    c.custom = this.saveData.customizations[this.hero.id]?.equipped ?? null;
    updCloth(c, GROUND_Y, SF_SCALE);

    // Sync ShadowKnightEngine Player state for HUD, coins, hazards, and camera
    p.x = c.x;
    p.y = c.y;
    p.vx = c.vx;
    p.vy = c.vy;
    p.face = c.f;
    p.grounded = c.ground;
    p.atkTimerMs = c.state === 'attack' ? Math.max(0, (1 - c.st / (c.sk || getComboDef(c.weapon, c.combo)).dur) * 220) : 0;
    p.dashTimerMs = c.state === 'dash' ? Math.max(0, (0.2 - c.st) * 1000) : 0;

    // Aura customization particles
    const equippedAuraId =
      this.saveData.customizations[this.hero.id]?.equipped.aura ?? null;
    const auraDef = getCustomOptionDef(equippedAuraId);
    if (auraDef && Math.random() < 0.32) {
      this.spawnAuraParticle(
        p.x + (Math.random() * 2 - 1) * 22,
        p.y - 6 - Math.random() * 54,
        auraDef.swatchColor
      );
    }
  }

  private strikeFighter(c: FighterRig, A: ComboAttackDef) {
    const j = joints({ ...c, pose: A.strike }, SF_SCALE);
    const radiusMult =
      c.weapon === 'fist'
        ? A.big
          ? 3.4
          : 2.85
        : c.weapon === 'scythe'
        ? A.big
          ? 5.0
          : 4.3
        : c.weapon === 'spear'
        ? A.big
          ? 5.2
          : 4.5
        : A.big
        ? 4.4
        : 3.7;
    this.sfFx.push({
      t: 'slash',
      x: j.sh[0],
      y: j.sh[1],
      f: c.f,
      a0: A.wind.sw,
      a1: A.strike.sw,
      rIn: SF_SCALE * (c.weapon === 'fist' ? 0.9 : 1.1),
      rOut: SF_SCALE * radiusMult * (c.scale || 1),
      age: 0,
      life: 0.26,
      dur: A.dur * 0.2,
      c: c.el,
    });
    if (c.weapon === 'fist' || c.weapon === 'hammer') {
      this.sfFx.push({
        t: 'ring',
        x: j.hR[0],
        y: j.hR[1],
        f: c.f,
        r0: SF_SCALE * 0.25,
        r1: SF_SCALE * (c.weapon === 'hammer' ? 3.0 : A.big ? 2.4 : 1.9),
        age: 0,
        life: 0.24,
        c: c.el,
      });
    }
    if (c.weapon === 'gun') {
      const boltDmg = ((A.big ? 175 : 95) + Math.random() * 25) | 0;
      this.projectiles.push({
        id: this.nextProjectileId++,
        x: j.tip[0],
        y: j.tip[1],
        vx: c.f * 760,
        vy: 0,
        dmg: boltDmg,
        color: this.hero.color,
        fromPlayer: true,
        isSkill: false,
        pierce: Boolean(A.big),
        freezeHit: c.el.key === 'frost',
        lifeMs: 650,
      });
      this.spawnBurst(j.tip[0], j.tip[1], this.hero.color, 6);
    }
    c.vx = c.f * SF_SCALE * A.lunge;

    if (A.wave) {
      this.sfProjs.push({
        t: 'wave',
        x: c.x + c.f * SF_SCALE * 1.5,
        y: c.y - SF_SCALE * 2.4,
        f: c.f,
        vx: c.f * SF_SCALE * 30,
        vy: 0,
        life: 0.8,
        hits: new Set<number>(),
      });
      this.shakeIntensity = Math.max(this.shakeIntensity, 5);
      this.sound.playSkill(1);
      return;
    }

    const reachMult =
      c.weapon === 'spear' || c.weapon === 'scythe'
        ? A.big
          ? 5.4
          : 4.7
        : A.big
        ? 4.8
        : 4;
    let hit = false;
    for (const e of this.enemies) {
      if (e.dead || e.hp <= 0) continue;
      const dx = (e.x - c.x) * c.f;
      const ey = e.kind === 'bat' ? e.y + SF_SCALE * 1.8 : e.rig.y;
      if (
        dx > -SF_SCALE * 0.8 &&
        dx < SF_SCALE * reachMult + e.w * 0.3 &&
        Math.abs(ey - c.y) < SF_SCALE * 3.8
      ) {
        const base = ((A.big ? 190 : 105) + Math.random() * 30) | 0;
        this.damageEnemy(e, base, c.f, Boolean(A.big), false);
        hit = true;
      }
    }
    if (hit) {
      this.hitstopMs = A.big ? 90 : 50;
      this.shakeIntensity = Math.max(this.shakeIntensity, A.big ? 9 : 4);
    }
    this.sound.playSlash(((c.combo % 3) + 1) as 1 | 2 | 3);
  }

  private updateShadowWorld(dt: number) {
    for (const pr of this.sfProjs) {
      if (pr.t === 'wave') {
        pr.x += pr.vx * dt;
        pr.life = (pr.life ?? 0) - dt;
        this.sfParticles.push({
          t: 'spark',
          x: pr.x,
          y: pr.y + (-1.5 + Math.random() * 3) * SF_SCALE,
          vx: -pr.vx * 0.1,
          vy: (-1 + Math.random() * 2) * SF_SCALE,
          life: 0.3,
          max: 0.3,
          r: SF_SCALE * 0.08,
          c: this.activeElement.c1,
        });
        for (const e of this.enemies) {
          if (!e.dead && e.hp > 0 && !pr.hits?.has(e.id) && Math.abs(e.x - pr.x) < SF_SCALE * 1.7 + e.w * 0.25) {
            pr.hits?.add(e.id);
            this.damageEnemy(e, (210 + Math.random() * 45) | 0, pr.f, true, true);
            this.hitstopMs = Math.max(this.hitstopMs, 40);
            this.shakeIntensity = Math.max(this.shakeIntensity, 5);
          }
        }
      } else if (pr.t === 'spear') {
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
        if (pr.y >= GROUND_Y) {
          pr.dead = true;
          this.shakeIntensity = Math.max(this.shakeIntensity, 3);
          this.sfFx.push({
            t: 'ring',
            x: pr.x,
            y: GROUND_Y,
            f: pr.f,
            r0: SF_SCALE * 0.2,
            r1: SF_SCALE * 2.2,
            age: 0,
            life: 0.3,
            c: this.activeElement,
            flat: 0.3,
          });
          for (let i = 0; i < 10; i++) {
            this.sfParticles.push({
              t: 'spark',
              x: pr.x,
              y: GROUND_Y,
              vx: SF_SCALE * (-8 + Math.random() * 16),
              vy: -SF_SCALE * (3 + Math.random() * 9),
              life: 0.4,
              max: 0.4,
              r: SF_SCALE * 0.09,
              c: this.activeElement.c1,
            });
          }
          for (const e of this.enemies) {
            if (!e.dead && e.hp > 0 && Math.abs(e.x - pr.x) < SF_SCALE * 2.1 + e.w * 0.25) {
              this.damageEnemy(
                e,
                (115 + Math.random() * 30) | 0,
                (Math.sign(pr.vx) || 1) as 1 | -1,
                false,
                true
              );
            }
          }
        }
      }
    }
    this.sfProjs = this.sfProjs.filter((p) => !p.dead && (p.life === undefined || p.life > 0));

    for (const p of this.sfParticles) {
      p.vy += SF_SCALE * (p.t === 'blood' ? 40 : 18) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.t === 'blood' && p.y >= GROUND_Y) {
        p.life = 0;
        if (Math.random() < 0.35) {
          this.sfDecals.push({
            x: p.x,
            w: SF_SCALE * (0.4 + Math.random()),
            a: 0.85,
          });
          if (this.sfDecals.length > 40) this.sfDecals.shift();
        }
      }
    }
    this.sfParticles = this.sfParticles.filter((p) => p.life > 0);
    if (this.sfParticles.length > 260) {
      this.sfParticles.splice(0, this.sfParticles.length - 260);
    }

    for (const f of this.sfFx) f.age += dt;
    this.sfFx = this.sfFx.filter((f) => f.age < f.life);

    for (const g of this.sfGhosts) g.age += dt;
    this.sfGhosts = this.sfGhosts.filter((g) => g.age < g.life);
  }

  private damageEnemy(
    e: Enemy,
    baseDmg: number,
    dirOrColor: 1 | -1 | string,
    heavyOrProc = false,
    isSkill = false,
    ignoreDefPct = 0,
    forceCrit = false
  ) {
    if (e.dead || e.teleportMs > 0) return;
    const dir: 1 | -1 =
      typeof dirOrColor === 'number'
        ? dirOrColor
        : e.x >= this.player.x
        ? 1
        : -1;
    const heavy = typeof dirOrColor === 'number' ? heavyOrProc : false;
    const isProc = typeof dirOrColor === 'string' ? heavyOrProc : false;

    const heroAtkScale = (this.hero.baseAttack ?? 245) / 245;
    let scaledDmg =
      baseDmg *
      heroAtkScale *
      (1 +
        this.upgrades.damage * 0.2 +
        (this.runGearBonus.atkPct +
          this.runSkillBonus.dmgPct +
          this.runUpgradeBonus.atkPct) /
          100);
    if (isSkill && this.runSkillBonus.skillDmgPct > 0) {
      scaledDmg *= 1 + this.runSkillBonus.skillDmgPct / 100;
    }
    if (this.fighter.state === 'spin') {
      scaledDmg *= 1.35;
    }
    if (this.saveData.equippedWeapon === 'sword') {
      scaledDmg *= 1.15;
    }
    const effectiveDef = Math.max(
      0,
      (e.defense ?? 12) * (1 - Math.max(0, Math.min(0.95, ignoreDefPct)))
    );
    scaledDmg *= 100 / (100 + effectiveDef);
    if (e.freezeMs > 0) scaledDmg *= 1.3;
    let isCrit = false;
    const totalCritChance =
      Math.max(0.18, (this.runGearBonus.critPct + this.runSkillBonus.critChancePct) / 100) +
      this.runUpgradeBonus.critPct / 100;
    if (forceCrit || (!isProc && Math.random() < totalCritChance)) {
      scaledDmg *= 1.8 + this.runSkillBonus.critDmgPct / 100;
      isCrit = true;
    }
    const finalAmt = Math.max(1, Math.round(scaledDmg));
    e.hp -= finalAmt;
    e.hitFlashMs = 90;
    e.rig.flash = 0.09;

    if (e.kind !== 'boss') {
      e.rig.vx = dir * SF_SCALE * (heavy ? 16 : 7);
      if (heavy) {
        e.rig.vy = -SF_SCALE * 12;
        e.rig.ground = false;
      }
      if (e.rig.state !== 'atk' || heavy) {
        e.rig.set('hurt');
      }
    }

    if (
      !isProc &&
      this.runSkillBonus.lifestealPct > 0 &&
      this.player.hp > 0 &&
      this.player.hp < this.player.maxHp
    ) {
      const heal = Math.max(
        1,
        Math.round(finalAmt * (this.runSkillBonus.lifestealPct / 100))
      );
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + heal);
    }

    if (!this.rageLock && !isProc && this.fighter.state !== 'spin' && this.ultCooldownMs > 0) {
      const shave = (heavy ? 750 : 450) * (1 + this.runSkillBonus.rageGainPct / 100);
      this.ultCooldownMs = Math.max(0, this.ultCooldownMs - shave);
    }

    if (!isProc) {
      this.hits += 1;
      this.maxHits = Math.max(this.maxHits, this.hits);
      this.hitDecayMs = 2200;
    }

    const cy = e.kind === 'bat' ? e.y : e.rig.y - SF_SCALE * 2.6 * e.rig.scale;
    // Shadow Fighter blood droplets & elemental sparks
    for (let i = 0; i < 14; i++) {
      this.sfParticles.push({
        t: 'blood',
        x: e.x,
        y: cy,
        vx: dir * SF_SCALE * (3 + Math.random() * 13),
        vy: -SF_SCALE * (2 + Math.random() * 10),
        life: 0.5 + Math.random() * 0.5,
        max: 1,
        r: SF_SCALE * (0.07 + Math.random() * 0.13),
      });
    }
    for (let i = 0; i < 8; i++) {
      this.sfParticles.push({
        t: 'spark',
        x: e.x,
        y: cy,
        vx: SF_SCALE * (-12 + Math.random() * 24),
        vy: SF_SCALE * (-12 + Math.random() * 18),
        life: 0.3,
        max: 0.3,
        r: SF_SCALE * (0.05 + Math.random() * 0.07),
        c: isCrit ? '#ffd34d' : this.activeElement.c1,
      });
    }

    const hitShake = isCrit ? 10 : heavy ? 8 : e.kind === 'boss' ? 4 : 5;
    this.shakeIntensity = Math.max(this.shakeIntensity, hitShake);

    const dmgX = e.x + (Math.random() * 2 - 1) * SF_SCALE;
    const dmgY = cy - SF_SCALE;
    const dmgText = `${finalAmt}${isCrit ? '!' : ''}`;

    const projPt = this.projectToScreen(dmgX, dmgY);
    if (typeof window !== 'undefined' && window.onGameHit) {
      window.onGameHit(finalAmt, this.hits, projPt?.x, projPt?.y, isCrit);
    } else if (this.callbacks.onDamagePopup) {
      this.emitDamagePopup(dmgX, dmgY, dmgText, isCrit);
    } else {
      this.damageNumbers.push({
        x: dmgX,
        y: dmgY,
        text: dmgText,
        color: isCrit ? '#ffd34d' : '#ffffff',
        big: isCrit,
        lifeMs: 700,
        maxLifeMs: 700,
      });
    }

    if (isCrit) {
      this.sound.playCrit();
    }
    this.sound.playHit(finalAmt >= 200, e.hp <= 0);

    if (e.hp <= 0 && !e.dead) {
      e.dead = true;
      e.deadTimerMs = 900;
      e.rig.set('dead');
      for (let i = 0; i < 30; i++) {
        this.sfParticles.push({
          t: 'spark',
          x: e.x,
          y: cy,
          vx: SF_SCALE * (-8 + Math.random() * 16),
          vy: -SF_SCALE * (2 + Math.random() * 12),
          life: 0.6 + Math.random() * 0.6,
          max: 1.2,
          r: SF_SCALE * (0.06 + Math.random() * 0.1),
          c: '#ff3b3b',
        });
      }
    }

    if (!isProc && e.hp > 0) {
      if (this.saveData.equippedWeapon === 'fire-blade') {
        e.burnMs = 3000;
        e.burnDmg = Math.max(35, Math.round(finalAmt * 0.16));
      }
      if (this.saveData.equippedWeapon === 'thunder-blade' && Math.random() < 0.1) {
        const nearby = this.enemies
          .filter(
            (other) =>
              other.id !== e.id &&
              !other.dead &&
              other.hp > 0 &&
              Math.abs(other.x - e.x) < 340
          )
          .sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x))
          .slice(0, 3);
        const chainTargets = nearby.length > 0 ? nearby : [e];
        const pts: Array<{ x: number; y: number }> = [{ x: e.x, y: cy }];
        const arcDmg = Math.max(40, Math.round(baseDmg * 0.65));
        for (const target of chainTargets) {
          const tcy = target.kind === 'bat' ? target.y : GROUND_Y - target.h * 0.5;
          pts.push({ x: target.x, y: tcy });
          this.damageEnemy(target, arcDmg, dir, true, true);
        }
        this.fx.push({
          kind: 'chain',
          x: e.x,
          y: cy,
          face: 1,
          radius: 0,
          color: '#ffe033',
          points: pts,
          lifeMs: 280,
          maxLifeMs: 280,
          tickAccumMs: 0,
          done: false,
        });
        this.sound.playSkill(3);
      }
    }
  }

  private hurtPlayer(dmg: number, dir?: 1 | -1) {
    const p = this.player;
    if (
      p.invulnMs > 0 ||
      this.pendingOutcome ||
      this.pendingShop ||
      this.pendingBossVictoryMs > 0
    ) {
      return;
    }

    const totalDefPct = Math.min(
      72,
      (this.hero.baseDefense ?? 12) +
        this.runSkillBonus.dmgReductionPct +
        this.runUpgradeBonus.defPct
    );
    let dmgMult = 1 - totalDefPct / 100;
    if (this.fighter.state === 'spin') {
      dmgMult *= 0.5;
    }
    const reducedDmg = Math.max(1, Math.round(dmg * dmgMult));
    const absorbed = Math.min(p.shieldHp, reducedDmg);
    if (absorbed > 0) {
      p.shieldHp = Math.max(0, p.shieldHp - absorbed);
      if (p.shieldHp <= 0) {
        p.maxShieldHp = 0;
      }
      this.spawnBurst(p.x, p.y - 32, '#38bdf8', 12);
      this.damageNumbers.push({
        x: p.x,
        y: p.y - 68,
        text: `SHIELD -${absorbed}`,
        color: '#38bdf8',
        lifeMs: 650,
        maxLifeMs: 650,
      });
      this.sound.playParry();
    }
    const remainingDmg = Math.max(0, reducedDmg - absorbed);
    if (remainingDmg <= 0) {
      p.invulnMs = 260;
      this.emitHud(true);
      return;
    }
    p.hp = Math.max(0, p.hp - remainingDmg);
    p.invulnMs = 500;
    this.fighter.flash = 0.12;
    if (dir !== undefined) {
      this.fighter.vx = dir * SF_SCALE * 12;
    }
    this.hits = 0;
    this.shakeIntensity = Math.max(this.shakeIntensity, 8);
    this.redFlash = 0.35;
    this.sound.playHurt();
    this.vibrate(30);

    if (typeof window !== 'undefined' && window.onPlayerHurt) {
      window.onPlayerHurt(Math.max(0, Math.ceil(p.hp)));
    }

    if (p.hp <= 0) {
      if (this.runSkillBonus.reviveOnce && !this.reviveUsed) {
        this.reviveUsed = true;
        p.hp = Math.max(1, Math.round(p.maxHp * 0.5));
        p.invulnMs = 2000;
        this.fighter.vy = -SF_SCALE * 12;
        this.shakeIntensity = Math.max(this.shakeIntensity, 14);
        this.sound.playLevelUp();
        this.vibrate(70);
        this.showToast('Undying Will! Revived at 50% HP', this.activeElement.c1);
        if (typeof window !== 'undefined' && window.onPlayerHurt) {
          window.onPlayerHurt(Math.ceil(p.hp));
        }
        this.emitHud(true);
        return;
      }

      this.emitHud(true);
      this.sound.playDefeat();
      this.pendingOutcome = 'GAME_OVER';
      this.endDelayMs = 650;
      return;
    }

    this.emitHud(true);
  }

  private updateSpawning(dtMs: number) {
    const aliveCount = this.enemies.filter((e) => !e.dead).length;
    if (this.bossId === null && this.kills >= this.targetKills) {
      this.spawnBoss();
      return;
    }

    if (
      this.bossId !== null ||
      this.kills + aliveCount >= this.targetKills ||
      aliveCount >= Math.min(12, 5 + this.stage)
    ) {
      return;
    }

    this.spawnTimerMs -= dtMs;
    if (this.spawnTimerMs <= 0) {
      this.spawnEnemy();
      const baseMs = Math.max(580, 1650 - this.stage * 200);
      this.spawnTimerMs = baseMs;
    }
  }

  private spawnEnemy() {
    const side = Math.random() < 0.5 ? -1 : 1;
    let sx = side < 0 ? this.camX - 50 : this.camX + LOGICAL_W + 50;
    sx = Math.max(-30, Math.min(WORLD_W + 30, sx));
    const face: 1 | -1 = sx < this.player.x ? 1 : -1;
    const r = Math.random();

    if (this.stage >= 2 && r < 0.2) {
      this.enemies.push({
        id: this.nextEnemyId++,
        kind: 'bat',
        x: sx,
        y: 165,
        kx: 0,
        w: 32,
        h: 26,
        hp: 150,
        maxHp: 150,
        speed: 130 + this.stage * 14,
        dmg: 40 + this.stage * 8,
        attackCooldownMs: 0,
        hitFlashMs: 0,
        freezeMs: 0,
        stunMs: 0,
        slowMs: 0,
        defense: 6 + this.stage * 2,
        burnMs: 0,
        burnTickMs: 0,
        burnDmg: 0,
        orbHitCdMs: 0,
        phase: Math.random() * 6,
        swoopMs: 0,
        bossTimerMs: 0,
        bossNextAction: 'dash',
        slamTelegraphMs: 0,
        slamMaxTelegraphMs: 750,
        dashTelegraphMs: 0,
        dashMaxTelegraphMs: 700,
        dashActiveMs: 0,
        dashDir: 1,
        dashHitPlayer: false,
        bossEnragedTriggered: false,
        teleportMs: 0,
        teleportCooldownMs: 0,
        rig: new FighterRig({
          x: sx,
          y: 165,
          f: face,
          horns: true,
          noSword: true,
          scale: 0.72,
          el: ENEMY_ELEMENT,
          state: 'walk',
          pose: P_idle(0),
        }),
      });
    } else if (this.stage >= 2 && r < 0.38) {
      this.enemies.push({
        id: this.nextEnemyId++,
        kind: 'archer',
        x: sx,
        y: GROUND_Y,
        kx: 0,
        w: 28,
        h: 52,
        hp: 200,
        maxHp: 200,
        speed: 82,
        dmg: 40 + this.stage * 8,
        attackCooldownMs: 950,
        hitFlashMs: 0,
        freezeMs: 0,
        stunMs: 0,
        slowMs: 0,
        defense: 9 + Math.round(this.stage * 2.5),
        burnMs: 0,
        burnTickMs: 0,
        burnDmg: 0,
        orbHitCdMs: 0,
        phase: Math.random() * 6,
        swoopMs: 0,
        bossTimerMs: 0,
        bossNextAction: 'dash',
        slamTelegraphMs: 0,
        slamMaxTelegraphMs: 750,
        dashTelegraphMs: 0,
        dashMaxTelegraphMs: 700,
        dashActiveMs: 0,
        dashDir: 1,
        dashHitPlayer: false,
        bossEnragedTriggered: false,
        teleportMs: 0,
        teleportCooldownMs: 0,
        rig: new FighterRig({
          x: sx,
          y: GROUND_Y,
          f: face,
          horns: true,
          noSword: true,
          scale: 0.94,
          el: ENEMY_ELEMENT,
          state: 'walk',
          pose: P_run(0),
        }),
      });
    } else if (r < 0.55) {
      this.enemies.push({
        id: this.nextEnemyId++,
        kind: 'hound',
        x: sx,
        y: GROUND_Y,
        kx: 0,
        w: 48,
        h: 30,
        hp: 180,
        maxHp: 180,
        speed: 195,
        dmg: 45 + this.stage * 8,
        attackCooldownMs: 0,
        hitFlashMs: 0,
        freezeMs: 0,
        stunMs: 0,
        slowMs: 0,
        defense: 14 + this.stage * 3,
        burnMs: 0,
        burnTickMs: 0,
        burnDmg: 0,
        orbHitCdMs: 0,
        phase: Math.random() * 6,
        swoopMs: 0,
        bossTimerMs: 0,
        bossNextAction: 'dash',
        slamTelegraphMs: 0,
        slamMaxTelegraphMs: 750,
        dashTelegraphMs: 0,
        dashMaxTelegraphMs: 700,
        dashActiveMs: 0,
        dashDir: 1,
        dashHitPlayer: false,
        bossEnragedTriggered: false,
        teleportMs: 0,
        teleportCooldownMs: 0,
        rig: new FighterRig({
          x: sx,
          y: GROUND_Y,
          f: face,
          horns: true,
          noSword: true,
          scale: 0.84,
          el: ENEMY_ELEMENT,
          state: 'walk',
          pose: P_run(0),
        }),
      });
    } else {
      this.enemies.push({
        id: this.nextEnemyId++,
        kind: 'fiend',
        x: sx,
        y: GROUND_Y,
        kx: 0,
        w: 32,
        h: 56,
        hp: 240,
        maxHp: 240,
        speed: 78 + this.stage * 10,
        dmg: 50 + this.stage * 10,
        attackCooldownMs: 0,
        hitFlashMs: 0,
        freezeMs: 0,
        stunMs: 0,
        slowMs: 0,
        defense: 18 + this.stage * 4,
        burnMs: 0,
        burnTickMs: 0,
        burnDmg: 0,
        orbHitCdMs: 0,
        phase: Math.random() * 6,
        swoopMs: 0,
        bossTimerMs: 0,
        bossNextAction: 'dash',
        slamTelegraphMs: 0,
        slamMaxTelegraphMs: 750,
        dashTelegraphMs: 0,
        dashMaxTelegraphMs: 700,
        dashActiveMs: 0,
        dashDir: 1,
        dashHitPlayer: false,
        bossEnragedTriggered: false,
        teleportMs: 0,
        teleportCooldownMs: 0,
        rig: new FighterRig({
          x: sx,
          y: GROUND_Y,
          f: face,
          horns: true,
          noSword: true,
          scale: 0.96,
          el: ENEMY_ELEMENT,
          state: 'walk',
          pose: P_run(0),
        }),
      });
    }
  }

  private spawnBoss() {
    const isBig = this.stage % 5 === 0;
    const bx =
      this.player.x + 420 < WORLD_W - 70
        ? this.player.x + 420
        : this.player.x - 420;
    const hp = 3000 + this.stage * 1500 + (isBig ? 2500 : 0);
    const bossColor = this.getBossColor(this.stage);
    const bossEl: ShadowElement = {
      key: 'blood',
      name: 'Boss',
      c1: bossColor,
      c2: '#ffd2d2',
      sky: ['#160b0d', '#41282c'],
    };
    const boss: Enemy = {
      id: this.nextEnemyId++,
      kind: 'boss',
      x: bx,
      y: GROUND_Y,
      kx: 0,
      w: isBig ? 114 : 96,
      h: isBig ? 174 : 140,
      hp,
      maxHp: hp,
      speed: Math.min(135, 64 + this.stage * 6),
      dmg: 100 + this.stage * 20,
      attackCooldownMs: 0,
      hitFlashMs: 0,
      freezeMs: 0,
      stunMs: 0,
      slowMs: 0,
      defense: 28 + this.stage * 5 + (isBig ? 8 : 0),
      burnMs: 0,
      burnTickMs: 0,
      burnDmg: 0,
      orbHitCdMs: 0,
      phase: 0,
      swoopMs: 0,
      bossTimerMs: 1450,
      bossNextAction: 'dash',
      slamTelegraphMs: 0,
      slamMaxTelegraphMs: 750,
      dashTelegraphMs: 0,
      dashMaxTelegraphMs: 700,
      dashActiveMs: 0,
      dashDir: 1,
      dashHitPlayer: false,
      bossEnragedTriggered: false,
      teleportMs: 0,
      teleportCooldownMs: 2600,
      rig: new FighterRig({
        x: bx,
        y: GROUND_Y,
        f: bx < this.player.x ? 1 : -1,
        horns: true,
        noSword: false,
        hasCape: true,
        weapon: 'sword',
        scale: isBig ? 2.15 : 1.72,
        el: bossEl,
        state: 'walk',
        pose: P_run(0),
      }),
    };
    this.bossId = boss.id;
    this.enemies.push(boss);
    this.stageBannerTimerMs = 2200;
    this.sound.playBossSpawn();
    this.shakeIntensity = isBig ? 16 : 12;
    this.emitHud(true);
  }

  private performBossSlam(e: Enemy, enraged: boolean) {
    const isBig = this.stage % 5 === 0;
    const maxR = isBig ? 280 : 215;
    let slamHit = false;
    const dir: 1 | -1 = this.player.x >= e.x ? 1 : -1;
    if (Math.abs(this.player.x - e.x) < e.w * 0.72 && this.player.y > GROUND_Y - 78) {
      this.hurtPlayer(Math.round(e.dmg * 1.4), dir);
      slamHit = true;
    }

    this.fx.push({
      kind: 'ering',
      x: e.x,
      y: GROUND_Y,
      face: 1,
      radius: 24,
      maxRadius: maxR,
      dmg: Math.round(e.dmg * 1.2),
      color: enraged ? '#ff2a2a' : '#ff6611',
      lifeMs: 440,
      maxLifeMs: 440,
      tickAccumMs: 0,
      done: slamHit,
    });
    this.sfFx.push({
      t: 'ring',
      x: e.x,
      y: GROUND_Y,
      f: 1,
      r0: SF_SCALE * 0.5,
      r1: maxR,
      age: 0,
      life: 0.44,
      c: e.rig.el,
      flat: 0.25,
    });
    this.spawnBurst(e.x - 42, GROUND_Y - 6, enraged ? '#ff2a2a' : '#ff7722', 10);
    this.spawnBurst(e.x + 42, GROUND_Y - 6, enraged ? '#ff2a2a' : '#ff7722', 10);
    this.shakeIntensity = Math.max(this.shakeIntensity, isBig ? 19 : 15);
    this.sound.playSlam();
    this.vibrate(70);
  }

  private updateEnemies(dt: number, dtMs: number) {
    const p = this.player;

    for (const e of this.enemies) {
      const r = e.rig;
      r.t += dt;
      r.st += dt;
      r.flash = Math.max(0, r.flash - dt);

      if (e.dead || e.hp <= 0) {
        if (!e.dead) {
          e.dead = true;
          e.deadTimerMs = 900;
          r.set('dead');
        }
        r.vx *= Math.exp(-dt * 8);
        r.blend(E_HURT, dt, 10);
        r.phys(dt, GROUND_Y, SF_SCALE);
        e.x = r.x;
        e.y = r.y;
        e.deadTimerMs = Math.max(0, (e.deadTimerMs ?? 0) - dtMs);
        r.alpha = Math.max(0, (e.deadTimerMs ?? 0) / 900);
        continue;
      }

      if (e.attackCooldownMs > 0) e.attackCooldownMs = Math.max(0, e.attackCooldownMs - dtMs);
      if (e.hitFlashMs > 0) e.hitFlashMs = Math.max(0, e.hitFlashMs - dtMs);
      if (e.orbHitCdMs > 0) e.orbHitCdMs = Math.max(0, e.orbHitCdMs - dtMs);
      if (e.burnMs > 0) {
        e.burnMs = Math.max(0, e.burnMs - dtMs);
        e.burnTickMs += dtMs;
        if (Math.random() < 0.35) {
          const bcy = e.kind === 'bat' ? e.y : GROUND_Y - e.h * 0.5;
          this.spawnBurst(
            e.x + (Math.random() - 0.5) * e.w * 0.7,
            bcy + (Math.random() - 0.5) * e.h * 0.5,
            '#ff551a',
            1
          );
        }
        if (e.burnTickMs >= 500) {
          e.burnTickMs -= 500;
          const bcy = e.kind === 'bat' ? e.y : GROUND_Y - e.h * 0.5;
          e.hp -= e.burnDmg;
          this.spawnBurst(e.x, bcy, '#ff551a', 4);
          this.damageNumbers.push({
            x: e.x + (Math.random() * 12 - 6),
            y: bcy - e.h * 0.45 - 6,
            text: `${Math.round(e.burnDmg)}`,
            color: '#ff6a1a',
            lifeMs: 460,
            maxLifeMs: 460,
          });
          if (e.hp <= 0) {
            e.dead = true;
            e.deadTimerMs = 900;
            r.set('dead');
            continue;
          }
        }
      }
      if (e.freezeMs > 0) {
        e.freezeMs = Math.max(0, e.freezeMs - dtMs);
        continue;
      }
      if (e.stunMs > 0) {
        e.stunMs = Math.max(0, e.stunMs - dtMs);
        if (e.kind === 'boss') {
          e.dashTelegraphMs = 0;
          e.dashActiveMs = 0;
          e.slamTelegraphMs = 0;
        }
        r.vx *= Math.exp(-dt * 10);
        r.blend(E_HURT, dt, 16);
        r.phys(dt, GROUND_Y, SF_SCALE);
        e.x = r.x;
        e.y = r.y;
        continue;
      }
      if (e.slowMs && e.slowMs > 0) {
        e.slowMs = Math.max(0, e.slowMs - dtMs);
      }

      if (Math.abs(e.kx) > 2) {
        r.x += e.kx * dt;
        e.x = r.x;
        e.kx *= Math.pow(0.002, dt);
      } else {
        e.kx = 0;
      }

      const d = p.x - e.x;
      const ad = Math.abs(d);
      const dir: 1 | -1 = d >= 0 ? 1 : -1;
      const slowMult = e.slowMs && e.slowMs > 0 ? 0.55 : 1;

      if (e.kind === 'bat') {
        e.x += dir * Math.min(e.speed * slowMult * dt, ad);
        const targetY =
          e.swoopMs > 0
            ? p.y - 30
            : 155 + Math.sin(this.ambientTimeSec * 3 + e.phase) * 48;
        if (e.swoopMs > 0) e.swoopMs = Math.max(0, e.swoopMs - dtMs);
        e.y += (targetY - e.y) * Math.min(1, dt * 4.8);
        if (ad < 165 && e.attackCooldownMs <= 0 && e.swoopMs <= 0 && Math.random() < 0.04) {
          e.swoopMs = 750;
        }
        if (ad < 26 && Math.abs(e.y - (p.y - 30)) < 32 && e.attackCooldownMs <= 0) {
          this.hurtPlayer(e.dmg, dir);
          e.attackCooldownMs = 1300;
        }
        e.x = Math.max(-40, Math.min(WORLD_W + 40, e.x));
        r.x = e.x;
        r.y = e.y;
        r.f = dir;
      } else if (e.kind === 'archer') {
        r.f = dir;
        if (r.state === 'hurt') {
          r.vx *= Math.exp(-dt * 8);
          r.blend(E_HURT, dt, 22);
          if (r.st > 0.25) r.set('walk');
        } else {
          if (ad > 360) {
            r.vx = dir * e.speed * slowMult;
            r.blend(P_run(r.t * 8), dt, 14);
          } else if (ad < 250) {
            r.vx = -dir * e.speed * slowMult;
            r.blend(P_run(r.t * 8), dt, 14);
          } else {
            r.vx = 0;
            r.blend(P_CAST, dt, 12);
          }
          if (e.attackCooldownMs <= 0 && ad < 500) {
            this.projectiles.push({
              id: this.nextProjectileId++,
              fromPlayer: false,
              x: e.x,
              y: GROUND_Y - 40,
              vx: dir * 420,
              vy: 0,
              dmg: e.dmg,
              color: '#f80',
              lifeMs: 2000,
            });
            e.attackCooldownMs = 1800;
            this.sound.playShoot();
          }
        }
        r.phys(dt, GROUND_Y, SF_SCALE);
        r.x = Math.max(-40, Math.min(WORLD_W + 40, r.x));
        e.x = r.x;
        e.y = r.y;
      } else if (e.kind === 'boss') {
        const isBig = this.stage % 5 === 0;
        const enraged = e.hp <= e.maxHp * 0.5;
        r.el.c1 = enraged ? '#ff2222' : this.getBossColor(this.stage);

        if (enraged && !e.bossEnragedTriggered) {
          e.bossEnragedTriggered = true;
          this.shakeIntensity = Math.max(this.shakeIntensity, 16);
          this.hitstopMs = Math.max(this.hitstopMs, 60);
          this.sound.playBossEnrage();
          this.vibrate(75);
          this.spawnBurst(e.x, GROUND_Y - e.h * 0.5, '#ff2222', 24);
          this.showToast(`${this.getBossTitle(this.stage)} ENRAGED!`, '#ff3333');
          this.emitHud(true);
        }

        if (enraged && Math.random() < 0.35) {
          this.spawnBurst(
            e.x + (Math.random() - 0.5) * e.w * 0.8,
            GROUND_Y - Math.random() * e.h * 0.8,
            '#ff2222',
            1
          );
        }

        if (e.teleportMs > 0) {
          e.teleportMs -= dtMs;
          r.blend(P_idle(r.t), dt, 10);
          if (e.teleportMs <= 0) {
            e.teleportMs = 0;
            this.spawnBurst(e.x, GROUND_Y - e.h * 0.45, enraged ? '#ff2222' : '#aa55ff', 14);
            const warpDir = Math.random() < 0.5 ? -1 : 1;
            e.x = Math.max(60, Math.min(WORLD_W - 60, p.x + warpDir * 240));
            this.spawnBurst(e.x, GROUND_Y - e.h * 0.45, enraged ? '#ff2222' : '#aa55ff', 14);
            this.sound.playTeleport();
          }
        } else if (e.dashTelegraphMs > 0) {
          e.dashTelegraphMs -= dtMs;
          r.f = e.dashDir;
          r.blend(P_RAISE, dt, 14);
          if (e.dashTelegraphMs <= 0) {
            e.dashTelegraphMs = 0;
            e.dashActiveMs = enraged ? 380 : 450;
            e.dashHitPlayer = false;
            this.sound.playBossDash();
            this.shakeIntensity = Math.max(this.shakeIntensity, 8);
          }
        } else if (e.dashActiveMs > 0) {
          e.dashActiveMs = Math.max(0, e.dashActiveMs - dtMs);
          r.f = e.dashDir;
          r.blend(P_DASH, dt, 24);
          r.gt -= dt;
          if (r.gt <= 0) {
            r.gt = 0.045;
            this.sfGhosts.push({
              snap: {
                x: r.x,
                y: r.y,
                f: r.f,
                scale: r.scale,
                t: r.t,
                pose: { ...r.pose },
                el: { ...r.el },
                horns: true,
              },
              age: 0,
              life: 0.3,
            });
          }
          const dashSpeed = (enraged ? 1160 : 900) * (isBig ? 1.1 : 1);
          e.x += e.dashDir * dashSpeed * dt;
          if (Math.random() < 0.7) {
            this.spawnBurst(
              e.x - e.dashDir * e.w * 0.45,
              GROUND_Y - e.h * 0.35,
              enraged ? '#ff2222' : this.getBossColor(this.stage),
              2
            );
          }
          if (
            !e.dashHitPlayer &&
            Math.abs(p.x - e.x) < e.w * 0.5 + 22 &&
            p.y > GROUND_Y - e.h * 0.85
          ) {
            e.dashHitPlayer = true;
            this.hurtPlayer(Math.round(e.dmg * 1.25), e.dashDir);
            this.shakeIntensity = Math.max(this.shakeIntensity, 15);
          }
          if (e.x <= 60 || e.x >= WORLD_W - 60) {
            e.x = Math.max(60, Math.min(WORLD_W - 60, e.x));
            e.dashActiveMs = 0;
            this.shakeIntensity = Math.max(this.shakeIntensity, 10);
          }
        } else if (e.slamTelegraphMs > 0) {
          e.slamTelegraphMs -= dtMs;
          r.f = dir;
          r.blend(P_RAISE, dt, 14);
          if (e.slamTelegraphMs <= 0) {
            e.slamTelegraphMs = 0;
            this.performBossSlam(e, enraged);
          }
        } else {
          r.f = dir;
          if (ad > 76) {
            e.x += dir * e.speed * slowMult * (enraged ? 1.55 : 1) * dt;
            r.blend(P_run(r.t * 7), dt, 14);
          } else if (e.attackCooldownMs > 800) {
            r.blend(E_STRIKE, dt, 20);
          } else {
            r.blend(P_idle(r.t), dt, 12);
          }
          e.bossTimerMs -= dtMs;
          if (e.bossTimerMs <= 0) {
            e.bossTimerMs = enraged ? 950 : 1550;
            if (e.bossNextAction === 'dash') {
              e.dashDir = p.x >= e.x ? 1 : -1;
              e.dashMaxTelegraphMs = enraged ? 480 : 700;
              e.dashTelegraphMs = e.dashMaxTelegraphMs;
              e.bossNextAction = 'slam';
              this.sound.playTelegraph(true);
            } else if (e.bossNextAction === 'slam') {
              e.slamMaxTelegraphMs = enraged ? 520 : 750;
              e.slamTelegraphMs = e.slamMaxTelegraphMs;
              e.bossNextAction = 'volley';
              this.sound.playTelegraph(true);
            } else {
              const burstCount = (isBig ? 5 : 3) + (enraged ? 2 : 0);
              const projSpeed = (enraged ? 450 : 360) + (isBig ? 30 : 0);
              const originY = GROUND_Y - e.h * 0.42;
              const baseAngle = dir > 0 ? -0.08 : Math.PI + 0.08;
              const spreadStep = 0.16;
              for (let i = 0; i < burstCount; i++) {
                const ang = baseAngle + (i - (burstCount - 1) * 0.5) * spreadStep;
                this.projectiles.push({
                  id: this.nextProjectileId++,
                  fromPlayer: false,
                  x: e.x + dir * (e.w * 0.35),
                  y: originY,
                  vx: Math.cos(ang) * projSpeed,
                  vy: Math.sin(ang) * projSpeed,
                  dmg: Math.round(e.dmg * 0.62),
                  color: enraged ? '#ff3333' : this.getBossColor(this.stage),
                  lifeMs: 2400,
                });
              }
              if (this.stage >= 3 && this.enemies.filter((x) => !x.dead).length < 10) {
                [-56, 56].forEach((offset) => {
                  const hx = Math.max(20, Math.min(WORLD_W - 20, e.x + offset));
                  this.enemies.push({
                    id: this.nextEnemyId++,
                    kind: 'hound',
                    x: hx,
                    y: GROUND_Y,
                    kx: 0,
                    w: 48,
                    h: 30,
                    hp: 180,
                    maxHp: 180,
                    speed: 195,
                    dmg: 45 + this.stage * 8,
                    attackCooldownMs: 400,
                    hitFlashMs: 0,
                    freezeMs: 0,
                    stunMs: 0,
                    slowMs: 0,
                    defense: 14 + this.stage * 3,
                    burnMs: 0,
                    burnTickMs: 0,
                    burnDmg: 0,
                    orbHitCdMs: 0,
                    phase: Math.random() * 6,
                    swoopMs: 0,
                    bossTimerMs: 0,
                    bossNextAction: 'dash',
                    slamTelegraphMs: 0,
                    slamMaxTelegraphMs: 750,
                    dashTelegraphMs: 0,
                    dashMaxTelegraphMs: 700,
                    dashActiveMs: 0,
                    dashDir: 1,
                    dashHitPlayer: false,
                    bossEnragedTriggered: false,
                    teleportMs: 0,
                    teleportCooldownMs: 0,
                    rig: new FighterRig({
                      x: hx,
                      y: GROUND_Y,
                      f: hx < this.player.x ? 1 : -1,
                      horns: true,
                      noSword: true,
                      scale: 0.84,
                      el: ENEMY_ELEMENT,
                      state: 'walk',
                      pose: P_run(0),
                    }),
                  });
                });
              }
              this.sound.playShoot();
              this.shakeIntensity = Math.max(this.shakeIntensity, 6);
              e.bossNextAction = 'dash';
            }
          }

          if ([2, 4, 0].includes(this.stage % 5)) {
            e.teleportCooldownMs -= dtMs;
            if (e.teleportCooldownMs <= 0) {
              e.teleportCooldownMs = enraged ? 3400 : 4600;
              e.teleportMs = 450;
              this.spawnBurst(e.x, GROUND_Y - e.h * 0.45, enraged ? '#ff2222' : '#aa55ff', 12);
            }
          }

          if (ad < e.w * 0.5 + 26 && e.attackCooldownMs <= 0 && p.y > GROUND_Y - 45) {
            const j = joints(r, SF_SCALE);
            this.sfFx.push({
              t: 'slash',
              x: j.sh[0],
              y: j.sh[1],
              f: dir,
              a0: -2.4,
              a1: -4.9,
              rIn: SF_SCALE * 1.1,
              rOut: SF_SCALE * 3.4 * r.scale,
              age: 0,
              life: 0.24,
              dur: 0.14,
              c: { ...r.el },
            });
            this.hurtPlayer(e.dmg, dir);
            e.attackCooldownMs = 1150;
          }
        }
        e.x = Math.max(-40, Math.min(WORLD_W + 40, e.x));
        r.x = e.x;
        r.y = e.y;
        r.alpha = e.teleportMs > 0 ? 0.3 : 1;
        updCloth(r, GROUND_Y, SF_SCALE);
      } else {
        // fiend & hound articulated Shadow Fighter combat
        if (r.state === 'hurt') {
          r.vx *= Math.exp(-dt * 8);
          r.blend(E_HURT, dt, 22);
          if (r.st > 0.25) r.set('walk');
        } else if (r.state === 'atk') {
          r.vx = 0;
          const tp = r.st / 0.55;
          if (tp < 0.45) {
            r.pose = poseLerp(r.startPose, E_WINDUP, easeOutCubic(tp / 0.45));
          } else if (tp < 0.7) {
            if (!r.struck) {
              r.struck = true;
              const j = joints(r, SF_SCALE);
              this.sfFx.push({
                t: 'slash',
                x: j.sh[0],
                y: j.sh[1],
                f: r.f,
                a0: -2.4,
                a1: -4.9,
                rIn: SF_SCALE * 0.9,
                rOut: SF_SCALE * 3.1 * r.scale,
                age: 0,
                life: 0.22,
                dur: 0.12,
                c: ENEMY_ELEMENT,
              });
              if (
                Math.abs(p.x - r.x) < SF_SCALE * 3.4 * r.scale &&
                Math.abs(p.y - r.y) < SF_SCALE * 3.2
              ) {
                this.hurtPlayer(e.dmg, r.f);
              }
            }
            r.pose = poseLerp(E_WINDUP, E_STRIKE, easeOutCubic((tp - 0.45) / 0.25), true);
          } else {
            r.pose = poseLerp(E_STRIKE, P_idle(r.t), (tp - 0.7) / 0.3);
          }
          if (tp >= 1) {
            normPose(r.pose);
            r.set('walk');
          }
        } else {
          r.f = dir;
          if (ad > SF_SCALE * (e.kind === 'hound' ? 2.1 : 2.3)) {
            r.vx = dir * e.speed * slowMult * (e.kind === 'hound' ? 1.12 : 1);
            r.blend(P_run(r.t * (e.kind === 'hound' ? 13 : 9)), dt, 16);
          } else {
            r.vx = 0;
            r.blend(P_idle(r.t), dt, 12);
            if (e.attackCooldownMs <= 0 && p.y > GROUND_Y - 58) {
              r.set('atk');
              e.attackCooldownMs = e.kind === 'hound' ? 920 : 1150;
            }
          }
        }
        r.phys(dt, GROUND_Y, SF_SCALE);
        r.x = Math.max(-40, Math.min(WORLD_W + 40, r.x));
        e.x = r.x;
        e.y = r.y;
      }
    }

    let bossDead = false;
    let killedThisStep = 0;
    for (const e of this.enemies) {
      if ((e.dead || e.hp <= 0) && !e.killCounted) {
        e.killCounted = true;
        if (!e.dead) {
          e.dead = true;
          e.deadTimerMs = 900;
          e.rig.set('dead');
        }
        this.kills += 1;
        this.totalKills += 1;
        killedThisStep += 1;
        const cy = e.kind === 'bat' ? e.y : GROUND_Y - e.h * 0.5;
        this.spawnBurst(e.x, cy, this.activeElement.c1, e.kind === 'boss' ? 28 : 12);
        this.sound.playHit(true, true);

        const isBoss = e.id === this.bossId;
        this.awardPlayerXp(isBoss ? 100 : 18, this.hero.id);
        const count = isBoss ? 18 : 3;
        const val = isBoss ? 4 : 1;
        for (let i = 0; i < count; i++) {
          this.coins.push({
            kind: 'gold',
            x: e.x,
            y: cy,
            vx: (Math.random() * 2 - 1) * 240,
            vy: -140 - Math.random() * 260,
            ageMs: 0,
            value: val,
          });
        }
        if (!isBoss && Math.random() < 0.18) {
          this.coins.push({
            kind: 'heal',
            x: e.x,
            y: cy,
            vx: (Math.random() * 2 - 1) * 140,
            vy: -240,
            ageMs: 0,
            value: 150,
          });
        }
        if (isBoss) {
          this.spawnLootDrop(e.x, cy, true);
          if (this.stage % 5 === 0) {
            this.spawnLootDrop(e.x, cy, true);
          }
          bossDead = true;
        } else if (Math.random() < 0.04 + this.stage * 0.002) {
          this.spawnLootDrop(e.x, cy, false);
        }
      }
    }

    this.enemies = this.enemies.filter((e) => !(e.dead && (e.deadTimerMs ?? 0) <= 0));
    if (typeof window !== 'undefined' && window.Game) {
      window.Game.enemies = this.enemies;
    }

    if (killedThisStep > 0) {
      this.recordMissionProgress('kills', killedThisStep);
    }

    if (bossDead) {
      this.bossId = null;
      this.hitstopMs = 0;
      this.shakeIntensity = 20;
      this.projectiles = [];
      this.addGold(50);
      const bossStageIdx = ((this.stage - 1) % 5) + 1;
      const prevDefeated = this.saveData.defeatedBossStages ?? [];
      if (!prevDefeated.includes(bossStageIdx)) {
        this.saveData = {
          ...this.saveData,
          defeatedBossStages: [...prevDefeated, bossStageIdx].sort((a, b) => a - b),
        };
      }
      this.bankProgress();
      this.awardSkillPoint(this.hero.id);
      this.recordMissionProgress('bosses', 1);
      this.recordMissionProgress('stages', 1);
      this.showToast(`+1 Skill Point (${this.hero.name})!`, this.activeElement.c1);
      this.sound.playVictory();
      this.pendingBossVictoryMs = 1500;
      this.victoryFlashAlpha = 0.95;
      this.emitHud(true);
    }
  }

  private updateCoins(dt: number, dtMs: number) {
    const p = this.player;
    const kept: CoinDrop[] = [];
    for (const c of this.coins) {
      c.ageMs += dtMs;
      const dx = p.x - c.x;
      const dy = p.y - 30 - c.y;
      const dist = Math.hypot(dx, dy);

      if (c.ageMs < 400 || dist > 220) {
        c.vy += 880 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        if (c.y > GROUND_Y - 5) {
          c.y = GROUND_Y - 5;
          c.vy *= -0.4;
          c.vx *= 0.78;
        }
      } else {
        const ang = Math.atan2(dy, dx);
        c.x += Math.cos(ang) * 560 * dt;
        c.y += Math.sin(ang) * 560 * dt;
      }

      if (dist < 26 && c.ageMs > 160) {
        if (c.kind === 'heal') {
          p.hp = Math.min(p.maxHp, p.hp + c.value);
          this.sound.playHealOrb();
        } else if (c.kind === 'item' && c.item) {
          this.itemsFound += 1;
          if (this.saveData.inventory.length < BAG_CAPACITY) {
            this.saveData = {
              ...this.saveData,
              inventory: [...this.saveData.inventory, c.item],
            };
            this.persistSaveData();
            this.showToast(
              `Found: ${c.item.name} (${formatGearStat(c.item)})`,
              RARITY_COLORS[c.item.rarity]
            );
            this.sound.playLoot(c.item.rarity);
          } else {
            const price = GEAR_SELL_PRICES[c.item.rarity] ?? 10;
            this.gold += price;
            this.goldEarned += price;
            this.recordMissionProgress('gold', price);
            this.showToast(`Bag full! Auto-sold ${c.item.name} +${price}g`, '#ffcc33');
            this.sound.playCoin();
          }
        } else {
          this.addGold(c.value);
          this.sound.playCoin();
        }
      } else {
        kept.push(c);
      }
    }
    this.coins = kept;
  }

  private spawnLootDrop(x: number, y: number, isBoss: boolean) {
    this.coins.push({
      kind: 'item',
      item: rollGearItem(this.stage, isBoss),
      x,
      y,
      vx: (Math.random() * 2 - 1) * 130,
      vy: -280,
      ageMs: 0,
      value: 0,
    });
  }

  private showToast(text: string, color: string) {
    this.toastText = text;
    this.toastColor = color;
    this.toastTimerMs = 2500;
  }

  private updateProjectiles(dt: number, dtMs: number) {
    const p = this.player;
    const alive: Projectile[] = [];

    for (const proj of this.projectiles) {
      if (proj.delayMs && proj.delayMs > 0) {
        proj.delayMs = Math.max(0, proj.delayMs - dtMs);
        alive.push(proj);
        continue;
      }

      if (proj.homing) {
        let best: Enemy | null = null;
        let bestDist = Infinity;
        for (const e of this.enemies) {
          if (e.hp <= 0) continue;
          const cy = e.kind === 'bat' ? e.y : GROUND_Y - e.h * 0.5;
          const dist = Math.hypot(e.x - proj.x, cy - proj.y);
          if (dist < bestDist) {
            bestDist = dist;
            best = e;
          }
        }
        if (best) {
          const cy = best.kind === 'bat' ? best.y : GROUND_Y - best.h * 0.5;
          const dx = best.x - proj.x;
          const dy = cy - proj.y;
          const d = Math.hypot(dx, dy) || 1;
          const blend = Math.min(1, dt * 7);
          proj.vx += ((dx / d) * 480 - proj.vx) * blend;
          proj.vy += ((dy / d) * 480 - proj.vy) * blend;
        }
      }

      proj.x += proj.vx * dt;
      proj.y += proj.vy * dt;
      proj.lifeMs -= dtMs;

      if (proj.lifeMs <= 0) continue;
      if (proj.meteor && proj.y >= GROUND_Y - 10) {
        this.shakeIntensity = Math.max(this.shakeIntensity, 15);
        this.hitstopMs = Math.max(this.hitstopMs, 65);
        this.sound.playSlam();
        this.spawnBurst(proj.x, GROUND_Y - 12, '#ff6a1a', 22);
        this.fx.push({
          kind: 'ring',
          x: proj.x,
          y: GROUND_Y - 18,
          face: 1,
          radius: 0,
          maxRadius: 210,
          dmg: proj.dmg,
          burnMs: proj.burnMs,
          burnDmg: proj.burnDmg,
          stunMs: proj.stunMs,
          ignoreDefPct: proj.ignoreDefPct,
          color: proj.color || '#ff6a1a',
          lifeMs: 360,
          maxLifeMs: 360,
          tickAccumMs: 0,
          done: false,
        });
        continue;
      }
      if (proj.rain && proj.y > GROUND_Y) continue;

      if (proj.fromPlayer) {
        let hitSingle = false;
        for (const e of this.enemies) {
          if (e.hp <= 0) continue;
          const cy = e.kind === 'bat' ? e.y : GROUND_Y - e.h * 0.5;
          if (
            Math.abs(proj.x - e.x) < e.w * 0.5 + (proj.meteor ? 32 : 10) &&
            Math.abs(proj.y - cy) < e.h * 0.5 + (proj.meteor ? 32 : 12)
          ) {
            if (proj.meteor) {
              this.shakeIntensity = Math.max(this.shakeIntensity, 15);
              this.hitstopMs = Math.max(this.hitstopMs, 65);
              this.sound.playSlam();
              this.spawnBurst(proj.x, cy, '#ff6a1a', 22);
              this.fx.push({
                kind: 'ring',
                x: proj.x,
                y: GROUND_Y - 18,
                face: 1,
                radius: 0,
                maxRadius: 210,
                dmg: proj.dmg,
                burnMs: proj.burnMs,
                burnDmg: proj.burnDmg,
                stunMs: proj.stunMs,
                ignoreDefPct: proj.ignoreDefPct,
                color: proj.color || '#ff6a1a',
                lifeMs: 360,
                maxLifeMs: 360,
                tickAccumMs: 0,
                done: false,
              });
              hitSingle = true;
              break;
            } else if (proj.pierce) {
              if (!proj.hitIds) proj.hitIds = new Set<number>();
              if (!proj.hitIds.has(e.id)) {
                this.damageEnemy(
                  e,
                  proj.dmg,
                  proj.color,
                  false,
                  Boolean(proj.isSkill),
                  proj.ignoreDefPct ?? 0
                );
                if (proj.freezeHit) {
                  e.freezeMs = Math.max(e.freezeMs, e.kind === 'boss' ? 450 : 1200);
                }
                if (proj.stunMs && proj.stunMs > 0) {
                  e.stunMs = Math.max(
                    e.stunMs,
                    e.kind === 'boss' ? Math.round(proj.stunMs * 0.55) : proj.stunMs
                  );
                }
                if (proj.slowMs && proj.slowMs > 0) {
                  e.slowMs = Math.max(e.slowMs ?? 0, proj.slowMs);
                }
                if (proj.burnMs && proj.burnMs > 0) {
                  e.burnMs = Math.max(e.burnMs, proj.burnMs);
                  e.burnDmg = Math.max(e.burnDmg, proj.burnDmg ?? Math.round(proj.dmg * 0.16));
                }
                proj.hitIds.add(e.id);
              }
            } else {
              this.damageEnemy(
                e,
                proj.dmg,
                proj.color,
                false,
                Boolean(proj.isSkill),
                proj.ignoreDefPct ?? 0
              );
              if (proj.stunMs && proj.stunMs > 0) {
                e.stunMs = Math.max(
                  e.stunMs,
                  e.kind === 'boss' ? Math.round(proj.stunMs * 0.55) : proj.stunMs
                );
              }
              if (proj.slowMs && proj.slowMs > 0) {
                e.slowMs = Math.max(e.slowMs ?? 0, proj.slowMs);
              }
              if (proj.burnMs && proj.burnMs > 0) {
                e.burnMs = Math.max(e.burnMs, proj.burnMs);
                e.burnDmg = Math.max(e.burnDmg, proj.burnDmg ?? Math.round(proj.dmg * 0.16));
              }
              hitSingle = true;
              break;
            }
          }
        }
        if (hitSingle) continue;
      } else {
        if (
          p.guardMs > 0 &&
          Math.abs(proj.x - p.x) < 72 &&
          Math.abs(proj.y - (p.y - 28)) < 54
        ) {
          proj.fromPlayer = true;
          proj.isSkill = true;
          proj.vx *= -1.5;
          proj.dmg *= 2;
          proj.color = this.hero.color;
          proj.lifeMs = 1600;
          this.spawnBurst(proj.x, proj.y, this.hero.color, 8);
          this.sound.playParry();
          alive.push(proj);
          continue;
        }

        if (
          p.atkTimerMs > 0 &&
          (proj.x - p.x) * p.face > -10 &&
          Math.abs(proj.x - p.x) < 88 &&
          Math.abs(proj.y - (p.y - 30)) < 54
        ) {
          this.spawnBurst(proj.x, proj.y, '#fbbf24', 7);
          this.sound.playParry();
          continue;
        }

        if (Math.abs(proj.x - p.x) < 18 && Math.abs(proj.y - (p.y - 30)) < 34) {
          this.hurtPlayer(proj.dmg);
          continue;
        }
      }

      alive.push(proj);
    }

    this.projectiles = alive;
  }

  private updateFx(dt: number, dtMs: number) {
    const p = this.player;
    const alive: VisualEffect[] = [];

    for (const q of this.fx) {
      q.lifeMs -= dtMs;
      if (q.kind === 'beam') {
        q.x = p.x;
        q.y = p.y - 32;
        q.tickAccumMs += dtMs;
        if (q.tickAccumMs >= 80) {
          q.tickAccumMs -= 80;
          const th = q.thickness ?? 36;
          for (const e of this.enemies) {
            if (e.hp <= 0) continue;
            const dx = (e.x - p.x) * q.face;
            const cy = e.kind === 'bat' ? e.y : GROUND_Y - e.h * 0.5;
            if (dx > -10 && dx < 450 && Math.abs(cy - q.y) < e.h * 0.5 + th * 0.8) {
              this.damageEnemy(
                e,
                q.dmg ?? 120,
                q.color ?? this.hero.color,
                false,
                true,
                q.ignoreDefPct ?? 0
              );
              if (q.freeze) {
                e.freezeMs = Math.max(e.freezeMs, e.kind === 'boss' ? 670 : 2000);
              }
              if (q.stunMs && q.stunMs > 0) {
                e.stunMs = Math.max(
                  e.stunMs,
                  e.kind === 'boss' ? Math.round(q.stunMs * 0.55) : q.stunMs
                );
              }
            }
          }
        }
      } else if (q.kind === 'ring') {
        const maxR = q.maxRadius ?? 210;
        if (!q.done) {
          q.done = true;
          this.hitstopMs = Math.max(this.hitstopMs, 75);
          if (q.healPct && q.healPct > 0) {
            p.hp = Math.min(p.maxHp, p.hp + p.maxHp * q.healPct);
            this.sound.playHealOrb();
            this.damageNumbers.push({
              x: p.x,
              y: p.y - 96,
              text: '+HP',
              color: '#44ff88',
              lifeMs: 650,
              maxLifeMs: 650,
            });
          }
          for (const e of this.enemies) {
            if (e.hp <= 0) continue;
            const cy = e.kind === 'bat' ? e.y : GROUND_Y - e.h * 0.5;
            if (Math.hypot(e.x - q.x, cy - q.y) < maxR) {
              this.damageEnemy(
                e,
                q.dmg ?? 380,
                q.color ?? this.hero.color,
                false,
                true,
                q.ignoreDefPct ?? 0
              );
              if (q.freeze) {
                e.freezeMs = Math.max(e.freezeMs, e.kind === 'boss' ? 670 : 2500);
              } else {
                e.kx = (e.x > q.x ? 1 : -1) * (e.kind === 'boss' ? 140 : 620);
              }
              if (q.stunMs && q.stunMs > 0) {
                e.stunMs = Math.max(
                  e.stunMs,
                  e.kind === 'boss' ? Math.round(q.stunMs * 0.55) : q.stunMs
                );
              }
              if (q.slowMs && q.slowMs > 0) {
                e.slowMs = Math.max(e.slowMs ?? 0, q.slowMs);
              }
              if (q.burnMs && q.burnMs > 0) {
                e.burnMs = Math.max(e.burnMs, q.burnMs);
                e.burnDmg = Math.max(e.burnDmg, q.burnDmg ?? Math.round((q.dmg ?? 160) * 0.16));
              }
            }
          }
        }
        q.radius += (maxR / (q.maxLifeMs / 1000)) * dt;
      } else if (q.kind === 'sanctuary') {
        q.x = p.x;
        q.y = p.y - 26;
        const maxR = q.maxRadius ?? 230;
        if (!q.done) {
          q.done = true;
          for (const e of this.enemies) {
            if (e.hp <= 0) continue;
            const cy = e.kind === 'bat' ? e.y : GROUND_Y - e.h * 0.5;
            if (Math.hypot(e.x - q.x, cy - q.y) < maxR) {
              if (q.dmg && q.dmg > 0) {
                this.damageEnemy(
                  e,
                  q.dmg,
                  q.color ?? this.hero.color,
                  false,
                  true,
                  q.ignoreDefPct ?? 0
                );
              }
              e.kx = (e.x >= q.x ? 1 : -1) * (e.kind === 'boss' ? 180 : 680);
              if (q.stunMs && q.stunMs > 0) {
                e.stunMs = Math.max(
                  e.stunMs,
                  e.kind === 'boss' ? Math.round(q.stunMs * 0.55) : q.stunMs
                );
              }
            }
          }
        }
        q.radius = Math.min(maxR, q.radius + (maxR / Math.max(0.2, q.maxLifeMs / 1000)) * 2.2 * dt);
      } else if (q.kind === 'eclipse') {
        const maxR = q.maxRadius ?? 240;
        if (!q.done) {
          q.done = true;
          for (const e of this.enemies) {
            if (e.hp <= 0) continue;
            const cy = e.kind === 'bat' ? e.y : GROUND_Y - e.h * 0.5;
            if (Math.hypot(e.x - q.x, cy - q.y) < maxR) {
              if (q.dmg && q.dmg > 0) {
                this.damageEnemy(
                  e,
                  q.dmg,
                  q.color ?? this.hero.color,
                  false,
                  true,
                  q.ignoreDefPct ?? 0
                );
              }
              if (q.freeze) {
                e.freezeMs = Math.max(e.freezeMs, e.kind === 'boss' ? 650 : 2200);
              }
              if (q.stunMs && q.stunMs > 0) {
                e.stunMs = Math.max(
                  e.stunMs,
                  e.kind === 'boss' ? Math.round(q.stunMs * 0.55) : q.stunMs
                );
              }
            }
          }
        }
        q.radius += (maxR / (q.maxLifeMs / 1000)) * dt;
      } else if (q.kind === 'voidrift') {
        for (const e of this.enemies) {
          if (e.hp <= 0) continue;
          const dx = q.x - e.x;
          if (Math.abs(dx) < q.radius) {
            if (Math.abs(dx) > 36) {
              e.x += Math.sign(dx) * (e.kind === 'boss' ? 85 : 340) * dt;
            }
            if (q.slowMs && q.slowMs > 0) {
              e.slowMs = Math.max(e.slowMs ?? 0, 500);
            }
          }
        }
        if (q.lifeMs <= 0 && !q.done) {
          q.done = true;
          this.spawnBurst(q.x, q.y, q.color ?? '#9333ea', 24);
          this.shakeIntensity = Math.max(this.shakeIntensity, 10);
          for (const e of this.enemies) {
            if (e.hp <= 0) continue;
            if (Math.abs(e.x - q.x) < 190) {
              this.damageEnemy(
                e,
                q.dmg ?? 280,
                q.color ?? '#9333ea',
                false,
                true,
                q.ignoreDefPct ?? 0
              );
              if (q.freeze) {
                e.freezeMs = Math.max(e.freezeMs, e.kind === 'boss' ? 650 : 1400);
              }
              if (q.stunMs && q.stunMs > 0) {
                e.stunMs = Math.max(
                  e.stunMs,
                  e.kind === 'boss' ? Math.round(q.stunMs * 0.55) : q.stunMs
                );
              }
            }
          }
        }
      } else if (q.kind === 'ering') {
        const maxR = q.maxRadius ?? 220;
        q.radius += (maxR / (q.maxLifeMs / 1000)) * dt;
        if (!q.done && q.dmg) {
          if (Math.abs(Math.abs(p.x - q.x) - q.radius) < 38 && p.y > GROUND_Y - 58) {
            this.hurtPlayer(q.dmg);
            q.done = true;
          }
        }
      } else if (q.kind === 'spikes') {
        q.tickAccumMs += dtMs;
        while (q.tickAccumMs >= 50 && (q.spikeIndex ?? 0) < 9) {
          q.tickAccumMs -= 50;
          const idx = q.spikeIndex ?? 0;
          q.spikeIndex = idx + 1;
          const sx = q.x + q.face * (52 + idx * 46);
          this.fx.push({
            kind: 'spike',
            x: sx,
            y: GROUND_Y,
            face: q.face,
            radius: 0,
            color: q.color,
            lifeMs: 360,
            maxLifeMs: 360,
            tickAccumMs: 0,
            done: false,
          });
          for (const e of this.enemies) {
            if (e.hp <= 0 || e.kind === 'bat') continue;
            if (Math.abs(e.x - sx) < e.w * 0.5 + 32) {
              this.damageEnemy(
                e,
                q.dmg ?? 220,
                q.color ?? this.hero.color,
                false,
                true,
                q.ignoreDefPct ?? 0
              );
              if (q.stunMs && q.stunMs > 0) {
                e.stunMs = Math.max(
                  e.stunMs,
                  e.kind === 'boss' ? Math.round(q.stunMs * 0.55) : q.stunMs
                );
              }
            }
          }
        }
      } else if (q.kind === 'pull') {
        q.x = p.x;
        q.y = p.y - 20;
        for (const e of this.enemies) {
          if (e.hp <= 0) continue;
          const dx = p.x - e.x;
          if (Math.abs(dx) < 340 && Math.abs(dx) > 45) {
            e.x += Math.sign(dx) * (e.kind === 'boss' ? 75 : 360) * dt;
          }
        }
        if (q.lifeMs <= 0 && !q.done) {
          q.done = true;
          for (const e of this.enemies) {
            if (e.hp <= 0) continue;
            if (Math.abs(e.x - p.x) < 140) {
              this.damageEnemy(e, q.dmg ?? 300, q.color ?? this.hero.color, false, true);
            }
          }
        }
      } else if (q.kind === 'orbs') {
        q.orbAngle = (q.orbAngle ?? 0) + dt * 7.2;
        for (let i = 0; i < 3; i++) {
          const ang = q.orbAngle + i * ((Math.PI * 2) / 3);
          const ox = p.x + Math.cos(ang) * 68;
          const oy = p.y - 30 + Math.sin(ang) * 36;
          for (const e of this.enemies) {
            if (e.hp <= 0 || e.orbHitCdMs > 0) continue;
            const cy = e.kind === 'bat' ? e.y : GROUND_Y - e.h * 0.5;
            if (Math.abs(ox - e.x) < e.w * 0.5 + 16 && Math.abs(oy - cy) < e.h * 0.5 + 16) {
              this.damageEnemy(e, q.dmg ?? 110, q.color ?? this.hero.color, false, true);
              e.orbHitCdMs = 300;
            }
          }
        }
      } else if (q.kind === 'inferno') {
        q.x = p.x;
        q.y = p.y - 26;
        q.tickAccumMs += dtMs;
        if (Math.random() < 0.55) {
          this.spawnBurst(
            q.x + (Math.random() * 2 - 1) * q.radius * 0.85,
            GROUND_Y - 12,
            '#ff6a1a',
            1
          );
        }
        if (q.tickAccumMs >= 260) {
          q.tickAccumMs -= 260;
          for (const e of this.enemies) {
            if (e.hp <= 0) continue;
            const cy = e.kind === 'bat' ? e.y : GROUND_Y - e.h * 0.5;
            if (Math.hypot(e.x - q.x, cy - q.y) < q.radius + e.w * 0.4) {
              this.damageEnemy(e, q.dmg ?? 135, '#ff6a1a', false, true);
            }
          }
        }
      } else if (q.kind === 'blizzard') {
        q.tickAccumMs += dtMs;
        if (Math.random() < 0.7) {
          this.spawnBurst(
            q.x + (Math.random() * 2 - 1) * q.radius * 0.9,
            GROUND_Y - 120 - Math.random() * 80,
            '#66e0ff',
            1
          );
        }
        if (q.tickAccumMs >= 280) {
          q.tickAccumMs -= 280;
          for (const e of this.enemies) {
            if (e.hp <= 0) continue;
            if (Math.abs(e.x - q.x) < q.radius + e.w * 0.4) {
              this.damageEnemy(e, q.dmg ?? 115, '#66e0ff', false, true);
              e.freezeMs = Math.max(e.freezeMs, e.kind === 'boss' ? 450 : 1200);
            }
          }
        }
      } else if (q.kind === 'dragon') {
        q.x += q.face * 540 * dt;
        q.tickAccumMs += dtMs;
        if (Math.random() < 0.7) {
          this.spawnBurst(q.x, q.y + (Math.random() - 0.5) * 40, '#ffd24d', 1);
        }
        if (q.tickAccumMs >= 160) {
          q.tickAccumMs -= 160;
          for (const e of this.enemies) {
            if (e.hp <= 0) continue;
            const cy = e.kind === 'bat' ? e.y : GROUND_Y - e.h * 0.5;
            if (Math.abs(e.x - q.x) < q.radius + e.w * 0.5 && Math.abs(cy - q.y) < 105) {
              this.damageEnemy(e, q.dmg ?? 220, '#72eb5b', false, true);
            }
          }
        }
      }

      if (q.lifeMs > 0) alive.push(q);
    }

    this.fx = alive;
  }

  private spawnBurst(x: number, y: number, color: string, count: number) {
    let spawned = 0;
    for (const pt of this.particles) {
      if (!pt.active) {
        pt.active = true;
        pt.x = x;
        pt.y = y;
        pt.vx = (Math.random() * 2 - 1) * 260;
        pt.vy = -Math.random() * 340;
        pt.gravityScale = 1;
        pt.size = 3;
        pt.maxLifeMs = 420;
        pt.lifeMs = 420;
        pt.color = color;
        spawned++;
        if (spawned >= count) break;
      }
    }
  }

  private spawnAuraParticle(x: number, y: number, color: string) {
    for (const pt of this.particles) {
      if (!pt.active) {
        pt.active = true;
        pt.x = x;
        pt.y = y;
        pt.vx = (Math.random() * 2 - 1) * 44;
        pt.vy = -120 - Math.random() * 140;
        pt.gravityScale = -0.25;
        pt.size = 3 + Math.random() * 3;
        pt.maxLifeMs = 460;
        pt.lifeMs = 460;
        pt.color = Math.random() < 0.25 ? '#ffffff' : color;
        break;
      }
    }
  }

  private updateParticles(dt: number, dtMs: number) {
    for (const pt of this.particles) {
      if (!pt.active) continue;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 900 * (pt.gravityScale ?? 1) * dt;
      pt.lifeMs -= dtMs;
      if (pt.lifeMs <= 0) pt.active = false;
    }
  }

  private updateDamageNumbers(dt: number, dtMs: number) {
    for (const d of this.damageNumbers) {
      d.y -= 48 * dt;
      d.lifeMs -= dtMs;
    }
    this.damageNumbers = this.damageNumbers.filter((d) => d.lifeMs > 0);
  }

  private collectRemainingDrops() {
    const p = this.player;
    for (const c of this.coins) {
      if (c.kind === 'heal') {
        p.hp = Math.min(p.maxHp, p.hp + c.value);
      } else if (c.kind === 'item' && c.item) {
        this.itemsFound += 1;
        if (this.saveData.inventory.length < BAG_CAPACITY) {
          this.saveData = {
            ...this.saveData,
            inventory: [...this.saveData.inventory, c.item],
          };
          this.persistSaveData();
        } else {
          const price = GEAR_SELL_PRICES[c.item.rarity] ?? 10;
          this.addGold(price);
        }
      } else {
        this.addGold(c.value);
      }
    }
    this.coins = [];
  }

  private computeVictoryStars(hpRatio: number, stageTimeMs: number): 1 | 2 | 3 {
    let stars = 1;
    if (hpRatio >= 0.45) stars += 1;
    if (stageTimeMs <= 95000) stars += 1;
    return Math.max(1, Math.min(3, stars)) as 1 | 2 | 3;
  }

  private buildSummaryPayload(
    outcome: 'VICTORY' | 'GAME_OVER',
    isFinalVictory: boolean,
    isNewBest: boolean,
    bestTimeMs: number | null
  ): RunSummary {
    const hpRemaining = Math.max(0, Math.ceil(this.player.hp));
    const hpMax = Math.max(1, this.player.maxHp);
    const hpRatio = Math.max(0, Math.min(1, hpRemaining / hpMax));
    const stageTimeMs = Math.max(0, Math.round(this.elapsedMs - this.stageStartElapsedMs));
    const stageKills = Math.max(0, this.totalKills - this.stageStartKills);
    const stageGold = Math.max(0, this.goldEarned - this.stageStartGoldEarned);

    return {
      outcome,
      isFinalVictory,
      heroId: this.hero.id,
      heroName: this.hero.name,
      heroColor: this.hero.color,
      elapsedMs: Math.round(this.elapsedMs),
      stageTimeMs,
      stageReached: this.stage,
      maxStage: MAX_STAGE,
      mode: this.saveData.mode,
      totalKills: this.totalKills,
      stageKills,
      goldEarned: this.goldEarned,
      stageGold,
      bankTotal: this.saveData.bank,
      bestStage: this.saveData.bestStage,
      bestEndlessStage: this.saveData.bestEndlessStage,
      itemsFound: this.itemsFound,
      maxHits: this.maxHits,
      hpRemaining,
      hpMax,
      hpLeftPct: Math.round(hpRatio * 100),
      stars: this.computeVictoryStars(hpRatio, stageTimeMs),
      isNewBest,
      bestTimeMs,
    };
  }

  private finalizeStageVictory() {
    this.status = 'VICTORY';
    this.clearHeldInputs();
    this.bankProgress();
    const bestTimeMs = this.getBestTimeMs(this.hero.id);
    this.callbacks.onRunEnd(
      this.buildSummaryPayload('VICTORY', false, false, bestTimeMs)
    );
  }

  private finalizeRun(outcome: 'VICTORY' | 'GAME_OVER') {
    this.status = outcome;
    this.clearHeldInputs();
    this.bankProgress();
    let isNewBest = false;
    let bestTimeMs = this.getBestTimeMs(this.hero.id);
    if (outcome === 'VICTORY') {
      const saved = this.saveBestTimeIfFaster(this.hero.id, this.elapsedMs);
      isNewBest = saved.isNewBest;
      bestTimeMs = saved.bestTimeMs;
    }
    this.callbacks.onRunEnd(
      this.buildSummaryPayload(outcome, outcome === 'VICTORY', isNewBest, bestTimeMs)
    );
  }

  private buildHudSnapshot(): HudSnapshot {
    const boss = this.enemies.find((e) => e.id === this.bossId && !e.dead);
    const p = this.player;
    const mapDef = this.getActiveMapDef();
    const sys = sanitizeSkillSystemState(this.saveData.skillSystem);
    const effLv = getEffectiveSkillSystemLevel(this.hero.id, this.saveData);
    const sysUnlocked = effLv >= SKILL_SYSTEM_UNLOCK_LEVEL;
    const equippedUnique = getEquippedUniqueSkillForHero(this.hero.id, this.saveData);
    const eqLv = equippedUnique ? sys.unlockedSkills[equippedUnique.id]?.level ?? 1 : 1;

    return {
      heroId: this.hero.id,
      heroName: this.hero.name,
      heroColor: this.activeElement.c1,
      skills: this.hero.skills,
      hp: Math.max(0, Math.ceil(p.hp)),
      maxHp: p.maxHp,
      rage: Math.round(p.rage),
      ultTimerMs: Math.round(p.ultTimerMs),
      ultMaxMs: 1600,
      gold: this.gold,
      upgrades: { ...this.upgrades },
      stage: this.stage,
      maxStage: MAX_STAGE,
      mode: this.saveData.mode,
      mapId: mapDef.id,
      mapName: mapDef.name,
      mapHazard: mapDef.hazardLabel,
      kills: this.kills,
      targetKills: this.targetKills,
      totalKills: this.totalKills,
      hits: this.hits,
      maxHits: this.maxHits,
      elapsedMs: Math.round(this.elapsedMs),
      dashCdMs: Math.round(p.dashCooldownMs),
      dashMaxCdMs: this.getEffectiveDashMaxCd(),
      skillCdsMs: [
        Math.round(p.skillCdsMs[0]),
        Math.round(p.skillCdsMs[1]),
        Math.round(p.skillCdsMs[2]),
      ],
      skillMaxCdsMs: this.getEffectiveSkillMaxCds(),
      bossActive: Boolean(boss),
      bossIsEpic: Boolean(boss && this.stage % 5 === 0),
      bossName: this.getBossTitle(this.stage),
      bossHp: boss ? Math.max(0, Math.ceil(boss.hp)) : 0,
      bossMaxHp: boss ? boss.maxHp : 3000 + this.stage * 1500,
      bossEnraged: Boolean(boss && boss.hp <= boss.maxHp * 0.5),
      stageBannerTimerMs: this.stageBannerTimerMs,
      itemsFound: this.itemsFound,
      toastText: this.toastText,
      toastColor: this.toastColor,
      playerLevel: effLv,
      shieldHp: Math.max(0, Math.round(p.shieldHp)),
      maxShieldHp: Math.max(0, Math.round(p.maxShieldHp)),
      speedBoostMs: Math.max(0, Math.round(p.speedBoostMs)),
      uniqueSkillCdMs: Math.max(0, Math.round(p.uniqueSkillCdMs)),
      uniqueSkillMaxCdMs: p.uniqueSkillMaxCdMs,
      uniqueSkillUnlockedSystem: sysUnlocked,
      uniqueSkill: equippedUnique
        ? {
            id: equippedUnique.id,
            name: equippedUnique.name,
            rarity: equippedUnique.rarity,
            color: equippedUnique.color,
            level: eqLv,
            iconKey: equippedUnique.iconKey,
          }
        : null,
    };
  }

  private projectToScreen(worldX: number, worldY: number): { x: number; y: number } | null {
    const scale = Math.min(this.cssWidth / LOGICAL_W, this.cssHeight / LOGICAL_H);
    const offsetX = (this.cssWidth - LOGICAL_W * scale) * 0.5;
    const offsetY = (this.cssHeight - LOGICAL_H * scale) * 0.5;
    const x = offsetX + (worldX - this.camX) * scale;
    const y = offsetY + worldY * scale;
    if (x < -40 || x > this.cssWidth + 40) return null;
    return { x, y };
  }

  private emitDamagePopup(
    worldX: number,
    worldY: number,
    amount: string,
    crit: boolean
  ) {
    if (!this.callbacks.onDamagePopup) return;
    const pt = this.projectToScreen(worldX, worldY);
    if (!pt) return;
    this.callbacks.onDamagePopup({
      id: this.nextDamagePopupId++,
      x: pt.x,
      y: pt.y,
      amount,
      crit,
    });
  }

  private emitHud(force: boolean) {
    if (!force && this.status !== 'PLAYING') return;
    this.callbacks.onHudUpdate(this.buildHudSnapshot());
  }

  // -------------------- RENDERING --------------------

  private render() {
    const ctx = this.ctx;
    const mapDef = this.getActiveMapDef();
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    const scaleX = this.cssWidth / LOGICAL_W;
    const scaleY = this.cssHeight / LOGICAL_H;
    const scale = Math.min(scaleX, scaleY);
    const offsetX = (this.cssWidth - LOGICAL_W * scale) * 0.5;
    const offsetY = (this.cssHeight - LOGICAL_H * scale) * 0.5;

    const bgGrad = ctx.createLinearGradient(0, 0, 0, this.cssHeight);
    bgGrad.addColorStop(0, mapDef.skyTop);
    bgGrad.addColorStop(0.75, mapDef.skyBottom);
    bgGrad.addColorStop(0.76, mapDef.groundColor);
    bgGrad.addColorStop(1, '#020204');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, this.cssWidth, this.cssHeight);

    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    this.drawSkyBackdrop(ctx, mapDef);

    if (
      this.status !== 'SELECT' &&
      this.status !== 'HERO_UPGRADE' &&
      this.status !== 'REALMS' &&
      this.status !== 'BOSSES' &&
      this.status !== 'SHOP_HUB' &&
      this.status !== 'INTRO' &&
      this.status !== 'LOBBY' &&
      this.status !== 'DAILY_REWARDS' &&
      this.status !== 'PROFILE' &&
      this.status !== 'UNIQUE_SKILLS'
    ) {
      ctx.save();
      const sx = this.shakeIntensity > 0.2 ? (Math.random() * 2 - 1) * this.shakeIntensity : 0;
      const sy = this.shakeIntensity > 0.2 ? (Math.random() * 2 - 1) * this.shakeIntensity : 0;
      ctx.translate(-this.camX + sx, sy);
      this.drawWorld(ctx, mapDef);
      ctx.restore();

      if (mapDef.id === 'dark-forest') {
        const pxScreen = this.player.x - this.camX + sx;
        const pyScreen = this.player.y - 34 + sy;
        const fogGrad = ctx.createRadialGradient(
          pxScreen,
          pyScreen,
          175,
          pxScreen,
          pyScreen,
          395
        );
        fogGrad.addColorStop(0, 'rgba(3, 10, 6, 0)');
        fogGrad.addColorStop(0.55, 'rgba(3, 12, 7, 0.58)');
        fogGrad.addColorStop(1, 'rgba(2, 8, 5, 0.93)');
        ctx.save();
        ctx.fillStyle = fogGrad;
        ctx.fillRect(-140, -140, LOGICAL_W + 280, LOGICAL_H + 280);
        ctx.restore();
      }

      for (const q of this.fx) {
        if (q.kind === 'ult') {
          const alpha = Math.max(0, q.lifeMs / q.maxLifeMs);
          ctx.save();
          ctx.globalAlpha = alpha * 0.65;
          ctx.fillStyle = this.hero.color;
          ctx.fillRect(-100, -100, LOGICAL_W + 200, LOGICAL_H + 200);
          ctx.globalAlpha = alpha * 0.45;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-100, -100, LOGICAL_W + 200, LOGICAL_H + 200);
          ctx.restore();
        }
      }

      if (this.ultDark > 0.01) {
        ctx.save();
        ctx.fillStyle = `rgba(0,0,0,${this.ultDark})`;
        ctx.fillRect(-140, -140, LOGICAL_W + 280, LOGICAL_H + 280);
        ctx.restore();
      }

      if (this.redFlash > 0.01) {
        ctx.save();
        const rf = ctx.createRadialGradient(
          LOGICAL_W * 0.5,
          LOGICAL_H * 0.5,
          LOGICAL_W * 0.25,
          LOGICAL_W * 0.5,
          LOGICAL_H * 0.5,
          LOGICAL_W * 0.72
        );
        rf.addColorStop(0, 'transparent');
        rf.addColorStop(1, `rgba(255,0,20,${this.redFlash})`);
        ctx.fillStyle = rf;
        ctx.fillRect(-140, -140, LOGICAL_W + 280, LOGICAL_H + 280);
        ctx.restore();
      }

      if (this.victoryFlashAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, this.victoryFlashAlpha * 0.88);
        ctx.fillStyle = '#fff3cf';
        ctx.fillRect(-120, -120, LOGICAL_W + 240, LOGICAL_H + 240);
        ctx.globalAlpha = Math.min(1, this.victoryFlashAlpha * 0.55);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-120, -120, LOGICAL_W + 240, LOGICAL_H + 240);
        ctx.restore();
      }
    } else {
      ctx.save();
      ctx.translate(-this.camX, 0);
      this.drawBridgeArches(ctx, mapDef);
      ctx.restore();
    }

    ctx.restore();
  }

  private drawSkyBackdrop(ctx: CanvasRenderingContext2D, mapDef: BattleMapDef) {
    const sky = ctx.createLinearGradient(0, -120, 0, GROUND_Y);
    sky.addColorStop(0, mapDef.skyTop);
    sky.addColorStop(1, mapDef.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(-200, -140, LOGICAL_W + 400, GROUND_Y + 140);

    // Subtle parallax celestial orb
    const moonX = 740 - this.camX * 0.04;
    const moonY = 110;
    ctx.fillStyle = mapDef.moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 82, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = mapDef.moonColor;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 40, 0, Math.PI * 2);
    ctx.fill();
    if (mapDef.id === 'dragon-castle') {
      ctx.fillStyle = mapDef.skyTop;
      ctx.beginPath();
      ctx.arc(moonX - 9, moonY - 4, 30, 0, Math.PI * 2);
      ctx.fill();
    }

    // Parallax Layers: Far (0.14x), Mid (0.30x), Near (0.50x)
    const layers = [
      { speed: 0.14, segW: 240, color: mapDef.farColor, scale: 1.0 },
      { speed: 0.3, segW: 180, color: mapDef.midColor, scale: 0.8 },
      { speed: 0.5, segW: 150, color: mapDef.nearColor, scale: 0.62 },
    ];

    for (let lIdx = 0; lIdx < layers.length; lIdx++) {
      const layer = layers[lIdx];
      const off = this.camX * layer.speed;
      const i0 = Math.floor(off / layer.segW);
      ctx.fillStyle = layer.color;

      for (let i = i0 - 2; i <= i0 + LOGICAL_W / layer.segW + 3; i++) {
        const bx = i * layer.segW - off;
        const seed = Math.abs((i * 53 + lIdx * 19) % 7);

        if (mapDef.id === 'lava-world') {
          const peakH = (115 + seed * 18) * layer.scale;
          const baseW = layer.segW * 0.95;
          ctx.beginPath();
          ctx.moveTo(bx - 12, GROUND_Y);
          ctx.lineTo(bx + baseW * 0.34, GROUND_Y - peakH);
          ctx.lineTo(bx + baseW * 0.56, GROUND_Y - peakH * 0.9);
          ctx.lineTo(bx + baseW + 12, GROUND_Y);
          ctx.closePath();
          ctx.fill();
          if (lIdx === 1 && seed % 2 === 0) {
            ctx.save();
            ctx.strokeStyle = 'rgba(255, 95, 25, 0.38)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(bx + baseW * 0.45, GROUND_Y - peakH * 0.88);
            ctx.lineTo(bx + baseW * 0.48, GROUND_Y - 12);
            ctx.stroke();
            ctx.restore();
          }
        } else if (mapDef.id === 'ice-kingdom') {
          const spireH = (125 + seed * 20) * layer.scale;
          const ww = 42 * layer.scale + 16;
          ctx.beginPath();
          ctx.moveTo(bx, GROUND_Y);
          ctx.lineTo(bx + ww * 0.48, GROUND_Y - spireH);
          ctx.lineTo(bx + ww, GROUND_Y);
          ctx.closePath();
          ctx.fill();
          if (lIdx >= 1) {
            ctx.save();
            ctx.strokeStyle = 'rgba(180, 240, 255, 0.2)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.restore();
          }
        } else if (mapDef.id === 'dark-forest') {
          const trunkW = 14 * layer.scale + 5;
          const treeH = (135 + seed * 16) * layer.scale;
          ctx.fillRect(bx + 26, GROUND_Y - treeH, trunkW, treeH);
          ctx.beginPath();
          ctx.arc(bx + 26 + trunkW * 0.5, GROUND_Y - treeH, 38 * layer.scale + 10, 0, Math.PI * 2);
          ctx.arc(bx + 12, GROUND_Y - treeH * 0.82, 26 * layer.scale + 8, 0, Math.PI * 2);
          ctx.arc(bx + 42 + trunkW, GROUND_Y - treeH * 0.8, 28 * layer.scale + 8, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // dragon-castle
          const hh = (135 + seed * 16) * layer.scale;
          const ww = 46 * layer.scale + 22;
          ctx.fillRect(bx, GROUND_Y - hh, ww, hh);
          ctx.beginPath();
          ctx.moveTo(bx - 5, GROUND_Y - hh);
          ctx.lineTo(bx + ww * 0.5, GROUND_Y - hh - 46 * layer.scale);
          ctx.lineTo(bx + ww + 5, GROUND_Y - hh);
          ctx.closePath();
          ctx.fill();
          if (lIdx === 0) {
            ctx.fillRect(bx + ww, GROUND_Y - hh * 0.58, layer.segW - ww, hh * 0.58);
          } else if (lIdx === 1 && seed % 2 === 1) {
            ctx.save();
            ctx.fillStyle = 'rgba(255, 210, 77, 0.35)';
            ctx.fillRect(bx + ww * 0.42, GROUND_Y - hh * 0.72, 6, 14);
            ctx.restore();
          }
        }
      }
    }

    // Horizon mist band
    const fog = ctx.createLinearGradient(0, GROUND_Y - 95, 0, GROUND_Y);
    fog.addColorStop(0, 'rgba(255, 255, 255, 0)');
    fog.addColorStop(
      1,
      mapDef.id === 'lava-world'
        ? 'rgba(255, 85, 25, 0.22)'
        : mapDef.id === 'ice-kingdom'
        ? 'rgba(180, 235, 255, 0.25)'
        : mapDef.id === 'dark-forest'
        ? 'rgba(40, 140, 85, 0.24)'
        : 'rgba(170, 110, 230, 0.2)'
    );
    ctx.fillStyle = fog;
    ctx.fillRect(-200, GROUND_Y - 95, LOGICAL_W + 400, 95);

    // Map atmospheric particles
    const fr = this.ambientTimeSec * 60;
    if (mapDef.id === 'ice-kingdom') {
      ctx.save();
      ctx.fillStyle = 'rgba(230, 248, 255, 0.72)';
      for (let i = 0; i < 64; i++) {
        const sx = (((i * 79 - fr * 1.4 - this.camX * 0.25) % LOGICAL_W) + LOGICAL_W) % LOGICAL_W;
        const sy = ((i * 47 + fr * (2.4 + (i % 3) * 0.6)) % LOGICAL_H);
        const r = 1.4 + (i % 3) * 0.9;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (mapDef.id === 'lava-world') {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 130, 40, 0.55)';
      for (let i = 0; i < 34; i++) {
        const ex = (((i * 97 + Math.sin(this.ambientTimeSec * 2 + i) * 18 - this.camX * 0.35) % LOGICAL_W) + LOGICAL_W) % LOGICAL_W;
        const ey = LOGICAL_H - ((i * 43 + fr * 2.1) % LOGICAL_H);
        ctx.fillRect(ex, ey, 2.5, 2.5);
      }
      ctx.restore();
    } else if (mapDef.id === 'dark-forest') {
      ctx.save();
      ctx.fillStyle = 'rgba(110, 255, 170, 0.45)';
      for (let i = 0; i < 28; i++) {
        const fx = (((i * 89 + Math.sin(this.ambientTimeSec + i) * 24 - this.camX * 0.3) % LOGICAL_W) + LOGICAL_W) % LOGICAL_W;
        const fy = 120 + ((i * 37 + Math.cos(this.ambientTimeSec * 1.3 + i) * 18) % (GROUND_Y - 130));
        ctx.beginPath();
        ctx.arc(fx, fy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 210, 77, 0.42)';
      for (let i = 0; i < 24; i++) {
        const gx = (((i * 103 + fr * 0.6 - this.camX * 0.25) % LOGICAL_W) + LOGICAL_W) % LOGICAL_W;
        const gy = LOGICAL_H - ((i * 53 + fr * 1.4) % LOGICAL_H);
        ctx.fillRect(gx, gy, 2, 2);
      }
      ctx.restore();
    }
  }

  private drawBridgeArches(ctx: CanvasRenderingContext2D, mapDef: BattleMapDef) {
    ctx.fillStyle = mapDef.groundColor;
    ctx.fillRect(this.camX - 180, GROUND_Y, LOGICAL_W + 360, LOGICAL_H - GROUND_Y + 120);

    const startArch = Math.floor((this.camX - 160) / 180) * 180;
    const endArch = this.camX + LOGICAL_W + 240;
    for (let ax = startArch; ax < endArch; ax += 180) {
      ctx.strokeStyle = mapDef.archColor;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(ax + 90, LOGICAL_H + 10, 68, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = mapDef.pillarColor;
      ctx.fillRect(ax - 8, GROUND_Y + 32, 16, LOGICAL_H - GROUND_Y + 80);
    }

    if (mapDef.id === 'ice-kingdom') {
      ctx.save();
      ctx.fillStyle = 'rgba(140, 235, 255, 0.42)';
      ctx.fillRect(this.camX - 180, GROUND_Y, LOGICAL_W + 360, 4);
      ctx.restore();
    }

    if (mapDef.id === 'lava-world') {
      for (const cx of LAVA_PIT_CENTERS) {
        const left = cx - LAVA_PIT_HALF_W;
        const width = LAVA_PIT_HALF_W * 2;
        ctx.save();
        const glow = ctx.createLinearGradient(0, GROUND_Y - 24, 0, GROUND_Y + 16);
        glow.addColorStop(0, 'rgba(255, 85, 20, 0)');
        glow.addColorStop(1, 'rgba(255, 95, 20, 0.55)');
        ctx.fillStyle = glow;
        ctx.fillRect(left - 8, GROUND_Y - 24, width + 16, 26);

        ctx.fillStyle = '#ff4500';
        ctx.fillRect(left, GROUND_Y - 2, width, 16);
        ctx.fillStyle = '#ffae33';
        const wave = Math.sin(this.ambientTimeSec * 6 + cx) * 2;
        ctx.fillRect(left + 6, GROUND_Y + 1 + wave * 0.4, width - 12, 5);
        ctx.strokeStyle = '#ff7722';
        ctx.lineWidth = 2;
        ctx.strokeRect(left, GROUND_Y - 2, width, 16);
        ctx.restore();
      }
    }
  }

  private drawWorld(ctx: CanvasRenderingContext2D, mapDef: BattleMapDef) {
    this.drawBridgeArches(ctx, mapDef);

    if (mapDef.id === 'dragon-castle' && this.fallingRocks.length > 0) {
      for (const rock of this.fallingRocks) {
        if (rock.telegraphMs > 0) {
          const prog = 1 - rock.telegraphMs / rock.maxTelegraphMs;
          const r = rock.radius * (0.45 + prog * 0.75);
          ctx.save();
          ctx.fillStyle = `rgba(10, 4, 20, ${0.4 + prog * 0.45})`;
          ctx.beginPath();
          ctx.ellipse(rock.x, GROUND_Y + 2, r * 1.25, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = `rgba(255, 210, 77, ${0.45 + prog * 0.5})`;
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.strokeStyle = `rgba(190, 90, 255, ${0.18 + prog * 0.35})`;
          ctx.setLineDash([8, 8]);
          ctx.beginPath();
          ctx.moveTo(rock.x, 0);
          ctx.lineTo(rock.x, GROUND_Y);
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.save();
          ctx.fillStyle = '#090412';
          ctx.strokeStyle = '#ffd24d';
          ctx.shadowColor = '#a855f7';
          ctx.shadowBlur = 12;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(rock.x, rock.y - rock.radius);
          ctx.lineTo(rock.x + rock.radius * 0.9, rock.y - rock.radius * 0.2);
          ctx.lineTo(rock.x + rock.radius * 0.65, rock.y + rock.radius * 0.85);
          ctx.lineTo(rock.x - rock.radius * 0.75, rock.y + rock.radius * 0.8);
          ctx.lineTo(rock.x - rock.radius * 0.95, rock.y - rock.radius * 0.15);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    // Elemental ground glow around the Shadow Fighter
    ctx.save();
    const E = this.activeElement;
    const gg = ctx.createRadialGradient(
      this.fighter.x,
      GROUND_Y,
      4,
      this.fighter.x,
      GROUND_Y,
      LOGICAL_W * 0.42
    );
    gg.addColorStop(0, hexA(E.c1, 0.24));
    gg.addColorStop(1, 'transparent');
    ctx.fillStyle = gg;
    ctx.fillRect(this.camX - 180, GROUND_Y - 120, LOGICAL_W + 360, 140);
    ctx.restore();

    // Persistent blood decals on bridge floor
    for (const d of this.sfDecals) {
      ctx.fillStyle = 'rgba(130,8,15,.65)';
      ctx.beginPath();
      ctx.ellipse(d.x, GROUND_Y + 2, d.w, 3, 0, 0, TAU);
      ctx.fill();
    }

    // Shadow Fighter skill 2 continuous beam
    if (this.fighter.state === 'cast' && this.fighter.beamOn) {
      const m = joints(this.fighter, SF_SCALE).hR;
      const x1 = m[0] + this.fighter.f * LOGICAL_W * 1.15;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      const beamLayers: Array<[string, number, number]> = [
        [E.c1, 44, 0.25],
        [E.c1, 22, 0.6],
        [E.c2, 10, 0.9],
        ['#fff', 4, 1],
      ];
      for (const [col, w, a] of beamLayers) {
        ctx.globalAlpha = a;
        ctx.strokeStyle = col;
        ctx.lineWidth = w;
        drawSeg(ctx, m, [x1, m[1]]);
      }
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.ellipse(m[0], m[1], 18, 28, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    for (const e of this.enemies) {
      this.drawEnemy(ctx, e);
    }

    const weaponGlowColor = getLegendaryWeapon(this.saveData.equippedWeapon)?.glowColor ?? null;
    const p = this.player;
    const isTransformed = p.ultTimerMs > 0;

    // Dash & skill ghost afterimages
    for (const g of this.sfGhosts) {
      drawFighter(ctx, g.snap, {
        color: g.snap.el.c1,
        alpha: (1 - g.age / g.life) * 0.45,
      });
    }

    if (isTransformed && this.fighter.state === 'spin') {
      const pulse = 0.92 + Math.sin(this.ambientTimeSec * 16) * 0.08;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const auraGrad = ctx.createRadialGradient(
        p.x,
        p.y - 44,
        8,
        p.x,
        p.y - 44,
        78 * pulse
      );
      auraGrad.addColorStop(0, hexA(E.c1, 0.65));
      auraGrad.addColorStop(0.55, hexA(E.c1, 0.25));
      auraGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(p.x, p.y - 44, 78 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const blinkAlpha =
      p.invulnMs > 0 &&
      this.fighter.state !== 'dash' &&
      p.guardMs <= 0 &&
      Math.floor(p.invulnMs / 55) % 2 === 1
        ? 0.45
        : 1;

    this.fighter.weaponGlowColor = weaponGlowColor;
    this.fighter.alpha = blinkAlpha;
    this.fighter.scale = isTransformed && this.fighter.state !== 'spin' ? 1.12 : 1;

    if (this.fighter.state === 'spin') {
      ctx.save();
      ctx.translate(this.fighter.x, this.fighter.y - SF_SCALE * 2);
      ctx.rotate(this.fighter.st * 18 * this.fighter.f);
      ctx.translate(-this.fighter.x, -(this.fighter.y - SF_SCALE * 2));
      drawFighter(ctx, this.fighter);
      ctx.restore();
    } else {
      drawFighter(ctx, this.fighter);
    }

    if (p.guardMs > 0 || p.shieldHp > 0) {
      const shieldColor = p.shieldHp > 0 ? '#38bdf8' : E.c1;
      ctx.save();
      ctx.globalAlpha = 0.22 + 0.1 * Math.sin(this.ambientTimeSec * 16);
      ctx.fillStyle = shieldColor;
      ctx.beginPath();
      ctx.arc(p.x, p.y - 28, p.shieldHp > 0 ? 46 : 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.78;
      ctx.strokeStyle = shieldColor;
      ctx.lineWidth = p.shieldHp > 0 ? 3.5 : 3;
      ctx.stroke();
      ctx.restore();
    }

    // Shadow Fighter projectiles (waves & sky spears)
    for (const pr of this.sfProjs) {
      if (pr.t === 'wave') {
        crescent(
          ctx,
          pr.x,
          pr.y,
          pr.f,
          0.25,
          2.85,
          SF_SCALE * 2.2,
          SF_SCALE * 4,
          1,
          0.95,
          E
        );
      } else if (pr.t === 'spear') {
        const a = Math.atan2(pr.vy, pr.vx);
        const len = SF_SCALE * 2.4;
        const tx = pr.x - Math.cos(a) * len;
        const ty = pr.y - Math.sin(a) * len;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        ctx.shadowColor = E.c1;
        ctx.shadowBlur = 16;
        ctx.strokeStyle = E.c1;
        ctx.lineWidth = 7;
        drawSeg(ctx, [tx, ty], [pr.x, pr.y]);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2.5;
        drawSeg(ctx, [tx, ty], [pr.x, pr.y]);
        ctx.restore();
      }
    }

    // Shadow Fighter crescent slash arcs & expanding rings
    for (const f of this.sfFx) {
      if (f.t === 'slash' && f.a0 !== undefined && f.a1 !== undefined && f.rIn !== undefined && f.rOut !== undefined) {
        const pProg = Math.min(1, f.age / (f.dur || 0.08));
        const aAlpha = 1 - Math.max(0, (f.age - 0.04) / (f.life - 0.04));
        crescent(
          ctx,
          f.x,
          f.y,
          f.f,
          f.a0,
          f.a1,
          f.rIn,
          f.rOut,
          easeOutCubic(pProg),
          Math.max(0, aAlpha),
          f.c
        );
      } else if (f.t === 'ring' && f.r0 !== undefined && f.r1 !== undefined) {
        const u = easeOutCubic(f.age / f.life);
        const r = f.r0 + (f.r1 - f.r0) * u;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.max(0, 1 - u);
        ctx.strokeStyle = f.c.c1;
        ctx.lineWidth = 5 * (1 - u) + 1;
        ctx.beginPath();
        ctx.ellipse(f.x, f.y, r, r * (f.flat || 1), 0, 0, TAU);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Ultimate vortex spinning crescents
    if (this.fighter.state === 'spin' && this.fighter.st < 1.4) {
      for (let i = 0; i < 3; i++) {
        const off = this.fighter.st * 16 + i * 2.1;
        crescent(
          ctx,
          this.fighter.x,
          this.fighter.y - SF_SCALE * 2,
          1,
          off,
          off + 2.4,
          SF_SCALE * 2,
          SF_SCALE * 4.5,
          1,
          0.75,
          E
        );
      }
    }

    // Shadow Fighter crimson blood & elemental sparks
    for (const pt of this.sfParticles) {
      const a = pt.life / pt.max;
      ctx.save();
      ctx.globalAlpha = a;
      if (pt.t === 'spark') ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = pt.t === 'blood' ? '#b30c18' : pt.c || E.c1;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r * (0.4 + 0.6 * a), 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    for (const q of this.fx) {
      if (q.kind === 'ult') continue;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      if (q.kind === 'beam') {
        const a = Math.min(1, q.lifeMs / 160);
        const hh = (q.thickness ?? 36) * Math.min(1, q.lifeMs / 120);
        const sx = q.face > 0 ? q.x + 12 : q.x - 450;
        ctx.globalAlpha = a * 0.8;
        ctx.fillStyle = q.color ?? this.hero.color;
        ctx.fillRect(sx, q.y - hh * 0.5, 440, hh);
        ctx.globalAlpha = a;
        ctx.fillStyle = q.secondaryColor ?? '#ffffff';
        ctx.fillRect(sx, q.y - hh / 6, 440, hh / 3);
      } else if (q.kind === 'ring') {
        const alpha = Math.max(0, q.lifeMs / q.maxLifeMs);
        const col = q.color ?? this.hero.color;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = col;
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.arc(q.x, q.y, q.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = alpha * 0.25;
        ctx.fillStyle = col;
        ctx.fill();
      } else if (q.kind === 'ering') {
        const alpha = Math.max(0, q.lifeMs / q.maxLifeMs);
        const col = q.color ?? '#ff4400';
        ctx.globalAlpha = alpha * 0.25;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(q.x, q.y, q.radius * 1.1, q.radius * 0.17, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = col;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.ellipse(q.x, q.y, q.radius * 1.1, q.radius * 0.16, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = alpha * 0.9;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(q.x, q.y, q.radius * 1.02, q.radius * 0.13, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (q.kind === 'spike') {
        const h = 76 * Math.sin(Math.PI * (1 - q.lifeMs / q.maxLifeMs));
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = q.color ?? this.hero.color;
        ctx.beginPath();
        ctx.moveTo(q.x - 15, GROUND_Y);
        ctx.lineTo(q.x, GROUND_Y - h);
        ctx.lineTo(q.x + 15, GROUND_Y);
        ctx.closePath();
        ctx.fill();
      } else if (q.kind === 'sanctuary') {
        const alpha = Math.max(0, q.lifeMs / q.maxLifeMs);
        const col = q.color ?? '#f59e0b';
        ctx.globalAlpha = alpha * 0.22;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(q.x, q.y, q.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha * 0.9;
        ctx.strokeStyle = q.secondaryColor ?? '#fef3c7';
        ctx.lineWidth = 6;
        ctx.stroke();
      } else if (q.kind === 'eclipse') {
        const alpha = Math.max(0, q.lifeMs / q.maxLifeMs);
        const col = q.color ?? '#818cf8';
        ctx.globalAlpha = alpha * 0.95;
        ctx.strokeStyle = col;
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.arc(q.x, q.y, q.radius, -Math.PI * 0.85, Math.PI * 0.85);
        ctx.stroke();
        ctx.strokeStyle = q.secondaryColor ?? '#ffffff';
        ctx.lineWidth = 4;
        ctx.stroke();
      } else if (q.kind === 'voidrift') {
        const alpha = Math.min(1, q.lifeMs / 240);
        const col = q.color ?? '#9333ea';
        ctx.globalAlpha = alpha * 0.45;
        ctx.fillStyle = '#140526';
        ctx.beginPath();
        ctx.arc(q.x, q.y, 38, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = col;
        ctx.lineWidth = 4;
        for (let i = 0; i < 3; i++) {
          const frac = ((q.lifeMs + i * 240) % q.maxLifeMs) / q.maxLifeMs;
          ctx.globalAlpha = alpha * 0.65 * frac;
          ctx.beginPath();
          ctx.arc(q.x, q.y, q.radius * frac, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (q.kind === 'pull') {
        ctx.strokeStyle = q.color ?? this.hero.color;
        ctx.lineWidth = 3;
        for (let i = 0; i < 3; i++) {
          const frac = ((q.lifeMs + i * 280) % q.maxLifeMs) / q.maxLifeMs;
          const rr = 340 * frac;
          ctx.globalAlpha = 0.5 * frac;
          ctx.beginPath();
          ctx.arc(q.x, q.y, rr, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (q.kind === 'orbs') {
        ctx.globalAlpha = Math.min(1, q.lifeMs / 450);
        const baseAngle = q.orbAngle ?? 0;
        for (let i = 0; i < 3; i++) {
          const ang = baseAngle + i * ((Math.PI * 2) / 3);
          const ox = p.x + Math.cos(ang) * 68;
          const oy = p.y - 30 + Math.sin(ang) * 36;
          ctx.fillStyle = q.color ?? this.hero.color;
          ctx.beginPath();
          ctx.arc(ox, oy, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(ox, oy, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (q.kind === 'inferno') {
        const pulse = 0.88 + Math.sin(this.ambientTimeSec * 16) * 0.12;
        const alpha = Math.min(1, q.lifeMs / 450);
        ctx.globalAlpha = alpha * 0.22;
        ctx.fillStyle = '#ff6a1a';
        ctx.beginPath();
        ctx.arc(q.x, q.y, q.radius * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = '#ff8c2a';
        ctx.lineWidth = 4;
        ctx.stroke();
      } else if (q.kind === 'blizzard') {
        const alpha = Math.min(1, q.lifeMs / 450);
        ctx.globalAlpha = alpha * 0.18;
        ctx.fillStyle = '#66e0ff';
        ctx.fillRect(q.x - q.radius, GROUND_Y - 220, q.radius * 2, 220);
        ctx.globalAlpha = alpha * 0.8;
        ctx.strokeStyle = '#a8f0ff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(q.x, GROUND_Y - 4, q.radius, 12, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (q.kind === 'lightning') {
        const alpha = Math.max(0, q.lifeMs / q.maxLifeMs);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#ffd726';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(q.x - 10, 0);
        ctx.lineTo(q.x + 14, 130);
        ctx.lineTo(q.x - 12, 250);
        ctx.lineTo(q.x + 8, 340);
        ctx.lineTo(q.x, GROUND_Y);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();
      } else if (q.kind === 'chain' && q.points && q.points.length >= 2) {
        const alpha = Math.max(0, q.lifeMs / q.maxLifeMs);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#ffd726';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(q.points[0].x, q.points[0].y);
        for (let i = 1; i < q.points.length; i++) {
          const prev = q.points[i - 1];
          const curr = q.points[i];
          const mx = (prev.x + curr.x) * 0.5;
          const my = (prev.y + curr.y) * 0.5 + (i % 2 === 0 ? -18 : 18);
          ctx.lineTo(mx, my);
          ctx.lineTo(curr.x, curr.y);
        }
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (q.kind === 'dragon') {
        const alpha = Math.min(1, q.lifeMs / 320);
        const bob = Math.sin(this.ambientTimeSec * 20) * 20;
        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = q.color ?? '#72eb5b';
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(q.x - q.face * 95, q.y - bob);
        ctx.quadraticCurveTo(q.x - q.face * 45, q.y + bob * 1.4, q.x, q.y + bob * 0.3);
        ctx.stroke();
        ctx.strokeStyle = q.secondaryColor ?? '#ffd24d';
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.fillStyle = q.secondaryColor ?? '#ffd24d';
        ctx.beginPath();
        ctx.moveTo(q.x + q.face * 24, q.y + bob * 0.3);
        ctx.lineTo(q.x - q.face * 10, q.y + bob * 0.3 - 14);
        ctx.lineTo(q.x - q.face * 10, q.y + bob * 0.3 + 14);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    for (const proj of this.projectiles) {
      if (proj.delayMs && proj.delayMs > 0) continue;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = proj.color;
      ctx.strokeStyle = proj.color;
      if (proj.wave) {
        const s = Math.sign(proj.vx) || 1;
        ctx.lineWidth = 10;
        ctx.beginPath();
        if (s > 0) {
          ctx.arc(proj.x - 22, proj.y, 40, -1, 1);
        } else {
          ctx.arc(proj.x + 22, proj.y, 40, Math.PI - 1, Math.PI + 1);
        }
        ctx.stroke();
      } else if (proj.meteor) {
        ctx.fillStyle = '#ff6a1a';
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd24d';
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, 11, 0, Math.PI * 2);
        ctx.fill();
      } else if (proj.shuriken) {
        ctx.save();
        ctx.translate(proj.x, proj.y);
        ctx.rotate(this.ambientTimeSec * 22);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-9, 0);
        ctx.lineTo(9, 0);
        ctx.moveTo(0, -9);
        ctx.lineTo(0, 9);
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(proj.x, proj.y);
        ctx.lineTo(proj.x - proj.vx * 0.045, proj.y - proj.vy * 0.045);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Gold coins, green health orbs & glowing gear gems
    for (const coin of this.coins) {
      if (coin.kind === 'heal') {
        ctx.fillStyle = '#22ee66';
        ctx.beginPath();
        ctx.arc(coin.x, coin.y, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(coin.x - 4, coin.y - 1.2, 8, 2.4);
        ctx.fillRect(coin.x - 1.2, coin.y - 4, 2.4, 8);
      } else if (coin.kind === 'item' && coin.item) {
        const col = RARITY_COLORS[coin.item.rarity];
        const bob = Math.sin(this.ambientTimeSec * 7 + coin.x) * 2.5;
        if (coin.item.rarity >= 2) {
          ctx.save();
          ctx.globalAlpha = 0.28;
          ctx.fillStyle = col;
          ctx.fillRect(coin.x - 3, coin.y - 96, 6, 96);
          ctx.restore();
        }
        ctx.save();
        ctx.fillStyle = col;
        ctx.shadowColor = col;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.moveTo(coin.x, coin.y - 12 + bob);
        ctx.lineTo(coin.x + 9, coin.y + bob);
        ctx.lineTo(coin.x, coin.y + 12 + bob);
        ctx.lineTo(coin.x - 9, coin.y + bob);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(SLOT_ICONS[coin.item.slot], coin.x, coin.y + 3.5 + bob);
      } else {
        ctx.fillStyle = '#ffcc33';
        ctx.beginPath();
        ctx.arc(coin.x, coin.y, coin.value > 1 ? 6.5 : 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffee99';
        ctx.beginPath();
        ctx.arc(coin.x - 1.5, coin.y - 1.5, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (const pt of this.particles) {
      if (!pt.active) continue;
      ctx.globalAlpha = Math.max(0, pt.lifeMs / pt.maxLifeMs);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.size * 0.5, pt.y - pt.size * 0.5, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.textAlign = 'center';
    for (const d of this.damageNumbers) {
      ctx.font = d.big
        ? '800 20px "JetBrains Mono", monospace'
        : '700 14px "JetBrains Mono", monospace';
      ctx.globalAlpha = Math.min(1, d.lifeMs / 240);
      ctx.fillStyle = '#050508';
      ctx.fillText(d.text, d.x + 1, d.y + 1);
      ctx.fillStyle = d.color;
      ctx.fillText(d.text, d.x, d.y);
    }
    ctx.restore();
  }

  private drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy) {
    const face: 1 | -1 = e.x < this.player.x ? 1 : -1;
    const fr = this.ambientTimeSec * 60;

    if (e.kind === 'bat') {
      const isHit = e.hitFlashMs > 0;
      ctx.save();
      ctx.globalAlpha = e.rig.alpha;
      ctx.fillStyle = isHit ? '#ffffff' : '#04040a';
      const wing = Math.sin(fr / 3) * 14;
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(e.x - 26, e.y - 12 + wing);
      ctx.lineTo(e.x - 12, e.y + 4);
      ctx.lineTo(e.x - 4, e.y + 10);
      ctx.lineTo(e.x + 4, e.y + 10);
      ctx.lineTo(e.x + 12, e.y + 4);
      ctx.lineTo(e.x + 26, e.y - 12 + wing);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(e.x, e.y, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff3333';
      ctx.fillRect(e.x + face * 2 - 4, e.y - 3, 3, 3);
      ctx.fillRect(e.x + face * 2 + 2, e.y - 3, 3, 3);
      ctx.restore();
    } else {
      drawFighter(ctx, e.rig);
      if (e.kind === 'archer' && !e.dead) {
        const j = joints(e.rig, SF_SCALE);
        ctx.save();
        ctx.globalAlpha = e.rig.alpha;
        ctx.strokeStyle = '#ff9933';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(j.hL[0] + e.rig.f * 4, j.hL[1], 14, e.rig.f > 0 ? -1.1 : Math.PI - 1.1, e.rig.f > 0 ? 1.1 : Math.PI + 1.1);
        ctx.stroke();
        ctx.restore();
      }
    }

    if (e.freezeMs > 0 && !e.dead) {
      ctx.fillStyle = 'rgba(120, 220, 255, 0.42)';
      if (e.kind === 'bat') {
        ctx.fillRect(e.x - e.w * 0.5 - 3, e.y - 14, e.w + 6, 28);
      } else {
        ctx.fillRect(e.x - e.w * 0.5 - 3, GROUND_Y - e.h - 3, e.w + 6, e.h + 3);
      }
    }

    if (e.stunMs > 0 && !e.dead) {
      const sy = e.kind === 'bat' ? e.y - 26 : GROUND_Y - e.h - 16;
      ctx.save();
      ctx.fillStyle = '#facc15';
      for (let i = 0; i < 3; i++) {
        const ang = this.ambientTimeSec * 9 + i * ((Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.arc(e.x + Math.cos(ang) * 16, sy + Math.sin(ang) * 5, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (e.slowMs && e.slowMs > 0 && !e.dead) {
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(e.x, GROUND_Y + 2, e.w * 0.62, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (e.kind !== 'boss' && !e.dead) {
      const by = e.kind === 'bat' ? e.y - 24 : e.rig.y - SF_SCALE * 5.2 * e.rig.scale;
      ctx.fillStyle = 'rgba(0,0,0,.6)';
      ctx.fillRect(e.x - SF_SCALE * 0.9, by, SF_SCALE * 1.8, 5);
      ctx.fillStyle = '#ff2d2d';
      ctx.fillRect(
        e.x - SF_SCALE * 0.9,
        by,
        SF_SCALE * 1.8 * Math.max(0, e.hp) / e.maxHp,
        5
      );
    }

    if (e.dashTelegraphMs > 0) {
      const isBig = this.stage % 5 === 0;
      const dashLen = isBig ? 540 : 430;
      const progress = 1 - e.dashTelegraphMs / e.dashMaxTelegraphMs;
      const lineY = GROUND_Y - e.h * 0.4;
      const startX = e.x;
      const endX = Math.max(40, Math.min(WORLD_W - 40, e.x + e.dashDir * dashLen));
      ctx.save();
      ctx.fillStyle = `rgba(255, 30, 30, ${0.1 + progress * 0.16})`;
      const laneLeft = Math.min(startX, endX);
      const laneW = Math.abs(endX - startX);
      ctx.fillRect(laneLeft, GROUND_Y - e.h * 0.72, laneW, e.h * 0.72);
      ctx.strokeStyle = '#ff2222';
      ctx.shadowColor = '#ff2222';
      ctx.shadowBlur = 12;
      ctx.lineWidth = 3 + progress * 4;
      ctx.setLineDash([14, 10]);
      ctx.beginPath();
      ctx.moveTo(startX, lineY);
      ctx.lineTo(endX, lineY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(startX, GROUND_Y - 3);
      ctx.lineTo(endX, GROUND_Y - 3);
      ctx.stroke();
      // Warning chevron tips
      ctx.fillStyle = '#ff4444';
      const step = 95;
      const steps = Math.max(1, Math.floor(laneW / step));
      for (let i = 1; i <= steps; i++) {
        const cx = startX + e.dashDir * (i * step - (progress * 30) % step);
        if ((e.dashDir > 0 && cx < endX - 12) || (e.dashDir < 0 && cx > endX + 12)) {
          ctx.beginPath();
          ctx.moveTo(cx + e.dashDir * 12, lineY);
          ctx.lineTo(cx - e.dashDir * 6, lineY - 9);
          ctx.lineTo(cx - e.dashDir * 6, lineY + 9);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();
    }

    if (e.slamTelegraphMs > 0) {
      const isBig = this.stage % 5 === 0;
      const slamR = isBig ? 280 : 215;
      const progress = 1 - e.slamTelegraphMs / e.slamMaxTelegraphMs;
      ctx.save();
      ctx.strokeStyle = '#ff3333';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(e.x, GROUND_Y + 2, slamR, 13, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 40, 40, 0.28)';
      ctx.beginPath();
      ctx.ellipse(e.x, GROUND_Y + 2, slamR * progress, 13 * progress, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
