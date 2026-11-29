import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Gift,
  Mail,
  Music,
  Settings,
  Shield,
  Sparkles,
  Sword,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  PLAYABLE_ROSTER_HEROES,
  ROSTER_HEROES,
  findRosterHeroById,
  getRosterHeroRarity,
} from '../game/characterRoster';
import { getCustomOptionDef } from '../game/customization';
import { canClaimDailyReward, getActiveDailyDayIndex } from '../game/dailyRewards';
import { EQUIPMENT_CATALOG, getEquippedCatalogBonus } from '../game/equipmentCatalog';
import { BAG_CAPACITY } from '../game/gear';
import {
  getEquippedPowerBonus,
  getHeroArtworkPath,
  getHeroLevel,
  getHeroPowerScore,
} from '../game/heroes';
import { BATTLE_MAPS, BattleMapId } from '../game/maps';
import { countClaimableMissions } from '../game/missions';
import {
  COMBO_DEFS,
  ComboAttackDef,
  ElementKey,
  FighterSnapshot,
  Pose,
  SHADOW_ELEMENTS,
  ScarfNode,
  ShadowElement,
  ShadowRendererWeapon,
  TAU,
  crescent,
  drawFighter,
  easeOutCubic,
  getElementForHero,
  getShadowWeaponForHero,
  hexA,
  idlePose,
  initCloth,
  joints,
  normPose,
  poseLerp,
  updCloth,
} from '../game/shadowFighter';
import {
  GameMode,
  HeroDef,
  SaveData,
  ShadowLobbyHero,
  ShadowLobbyState,
  WeaponKind,
} from '../game/types';
import { getLegendaryWeapon } from '../game/weapons';
import {
  SKILL_SYSTEM_UNLOCK_LEVEL,
  UNIQUE_SKILLS,
  getEffectiveSkillSystemLevel,
  getXpForNextPlayerLevel,
} from '../game/uniqueSkills';
import { PurchaseConfirmModal, PurchaseConfirmPayload } from './PurchaseConfirmModal';

interface MainLobbyScreenProps {
  selectedHero: HeroDef;
  saveData: SaveData;
  muted: boolean;
  musicMuted: boolean;
  onPlay: () => void;
  onSelectHero: (hero: HeroDef) => void;
  onUnlockHero: (hero: HeroDef) => { unlocked: boolean; message: string };
  onOpenCharacters: () => void;
  onOpenWeapons: () => void;
  onOpenArmory: () => void;
  onOpenUniqueSkills: () => void;
  onOpenMissions: () => void;
  onOpenDailyRewards: () => void;
  onOpenHeroUpgrade: (hero: HeroDef) => void;
  onOpenRealms: () => void;
  onOpenBosses: () => void;
  onOpenSupplyShop: () => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
  onSelectMode: (mode: GameMode) => void;
  onSelectEndlessMap: (mapId: BattleMapId) => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
}

interface LobbySpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  a: number;
  p: number;
  c: string;
}

interface LobbyFxSlash {
  t: 'slash';
  x: number;
  y: number;
  f: 1 | -1;
  a0: number;
  a1: number;
  rIn: number;
  rOut: number;
  age: number;
  life: number;
  dur: number;
  c: ShadowElement;
}

interface LobbyFxRing {
  t: 'ring';
  x: number;
  y: number;
  r0: number;
  r1: number;
  age: number;
  life: number;
  c: ShadowElement;
}

type LobbyFx = LobbyFxSlash | LobbyFxRing;

interface LobbyBurst {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  max: number;
  c: string;
}

interface LobbyFighter extends FighterSnapshot {
  st: number;
  state: 'idle' | 'attack';
  combo: number;
  queued: boolean;
  startPose: Pose;
  struck: boolean;
  weapon: ShadowRendererWeapon;
  swap: boolean;
  swapT: number;
  cape: ScarfNode[] | null;
  scarf: ScarfNode[] | null;
}

const WEAPON_LABEL: Record<WeaponKind, string> = {
  fist: 'Gauntlets',
  scythe: 'Scythe',
  staff: 'Solar Staff',
  gun: 'Cryo Rifle',
  blade: 'Jade Katana',
  sword: 'Flame Blade',
  daggers: 'Twin Daggers',
  hammer: 'Warhammer',
  spear: 'Dragon Spear',
  axe: 'War Axe',
};

function makeLobbyHero(hero: HeroDef, unlockedIds: string[], equippedBonusPwr: number): ShadowLobbyHero {
  const elKey: ElementKey = getElementForHero(hero.id);
  const weapon = getShadowWeaponForHero(hero.id);
  const owned = unlockedIds.includes(hero.id) || hero.unlockCost === 0;
  return {
    key: hero.id,
    heroId: hero.id,
    name: hero.name.toUpperCase(),
    title: hero.roleHint,
    el: elKey,
    weapon,
    pwr: getHeroPowerScore(hero, equippedBonusPwr),
    owned,
    cost: hero.unlockCost,
  };
}

export const MainLobbyScreen: React.FC<MainLobbyScreenProps> = ({
  selectedHero,
  saveData,
  muted,
  musicMuted,
  onPlay,
  onSelectHero,
  onUnlockHero,
  onOpenCharacters,
  onOpenWeapons,
  onOpenArmory,
  onOpenUniqueSkills,
  onOpenMissions,
  onOpenDailyRewards,
  onOpenHeroUpgrade,
  onOpenRealms,
  onOpenBosses,
  onOpenSupplyShop,
  onOpenSettings,
  onOpenProfile,
  onSelectMode,
  onSelectEndlessMap,
  onToggleMute,
  onToggleMusic,
}) => {
  const rootRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [lobbyEm, setLobbyEm] = useState(14);
  const [toastText, setToastText] = useState<string | null>(null);
  const [toastVisible, setToastVisible] = useState(false);
  const [confirmPayload, setConfirmPayload] = useState<PurchaseConfirmPayload | null>(null);

  const equippedWeapon = getLegendaryWeapon(saveData.equippedWeapon);
  const catalogBonus = useMemo(() => getEquippedCatalogBonus(saveData), [saveData]);
  const ownedEquipCount = Object.keys(saveData.ownedEquipment ?? {}).length;
  const effectiveLobbyWeapon =
    catalogBonus.weaponKindOverride ?? getShadowWeaponForHero(selectedHero.id);
  const effectiveWeaponGlow =
    catalogBonus.glowColor ?? equippedWeapon?.glowColor ?? null;
  const claimableMissions = countClaimableMissions(saveData.missions);
  const dailyReady = canClaimDailyReward(saveData.dailyRewards);
  const activeDailyDay = getActiveDailyDayIndex(saveData.dailyRewards) + 1;

  const knightLevel = getEffectiveSkillSystemLevel(selectedHero.id, saveData);
  const sysState = saveData.skillSystem;
  const playerLvForXp = sysState?.playerLevel ?? 1;
  const xpRequired = getXpForNextPlayerLevel(playerLvForXp);
  const xpPct = Math.max(
    4,
    Math.min(100, Math.round(((sysState?.playerXp ?? 0) / Math.max(1, xpRequired)) * 100))
  );
  const freeSpinsCount = sysState?.freeSpins ?? 0;
  const unlockedUniqueCount = Object.keys(sysState?.unlockedSkills ?? {}).length;

  const equippedBonusPwr = getEquippedPowerBonus(saveData);

  const lobbyHeroes = useMemo<ShadowLobbyHero[]>(
    () => PLAYABLE_ROSTER_HEROES.map((h) => makeLobbyHero(h, saveData.unlockedIds, equippedBonusPwr)),
    [equippedBonusPwr, saveData.unlockedIds]
  );

  const activeHeroIdx = useMemo(() => {
    const idx = lobbyHeroes.findIndex((h) => h.heroId === selectedHero.id);
    return idx >= 0 ? idx : 0;
  }, [lobbyHeroes, selectedHero.id]);

  const activeLobbyHero = lobbyHeroes[activeHeroIdx] ?? lobbyHeroes[0];
  const activeElement = SHADOW_ELEMENTS[activeLobbyHero.el];

  const skinDef = getCustomOptionDef(
    saveData.customizations[selectedHero.id]?.equipped.skin ?? null
  );

  const showToast = useCallback((msg: string) => {
    setToastText(msg);
    setToastVisible(true);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
      toastTimerRef.current = null;
    }, 2000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Mutable animation state for the 2D canvas loop
  const sceneStateRef = useRef<{
    W: number;
    H: number;
    dpr: number;
    groundY: number;
    s: number;
    camShake: number;
    sparks: LobbySpark[];
    fx: LobbyFx[];
    burst: LobbyBurst[];
    hero: LobbyFighter;
    prevHeroId: string;
  }>({
    W: 960,
    H: 540,
    dpr: 1,
    groundY: 432,
    s: 34,
    camShake: 0,
    sparks: [],
    fx: [],
    burst: [],
    hero: {
      x: 480,
      y: 432,
      f: 1,
      scale: 1,
      t: 0,
      st: 0,
      state: 'idle',
      combo: 0,
      queued: false,
      pose: idlePose(0, effectiveLobbyWeapon),
      startPose: idlePose(0, effectiveLobbyWeapon),
      struck: false,
      el: SHADOW_ELEMENTS[getElementForHero(selectedHero.id)],
      heroId: selectedHero.id,
      custom: saveData.customizations[selectedHero.id]?.equipped ?? null,
      weapon: effectiveLobbyWeapon,
      swap: false,
      swapT: 0,
      alpha: 1,
      cape: null,
      scarf: null,
      bodyColor: skinDef?.bodyTint,
      weaponGlowColor: effectiveWeaponGlow,
    },
    prevHeroId: selectedHero.id,
  });

  // Sync hero visual config & swap effect when hero / skin / weapon / customization changes
  useEffect(() => {
    const st = sceneStateRef.current;
    const nextEl = SHADOW_ELEMENTS[getElementForHero(selectedHero.id)];
    const nextWeapon =
      catalogBonus.weaponKindOverride ?? getShadowWeaponForHero(selectedHero.id);
    const heroChanged = st.prevHeroId !== selectedHero.id;

    st.hero.el = nextEl;
    st.hero.heroId = selectedHero.id;
    st.hero.custom = saveData.customizations[selectedHero.id]?.equipped ?? null;
    st.hero.weapon = nextWeapon;
    st.hero.bodyColor = skinDef?.bodyTint;
    st.hero.weaponGlowColor =
      catalogBonus.glowColor ?? equippedWeapon?.glowColor ?? null;

    if (heroChanged) {
      st.prevHeroId = selectedHero.id;
      st.hero.state = 'idle';
      st.hero.queued = false;
      st.hero.combo = 0;
      st.hero.pose = idlePose(st.hero.t, nextWeapon, selectedHero.id);
      st.hero.swap = true;
      st.hero.swapT = 0;
      for (let i = 0; i < 16; i++) {
        st.burst.push({
          x: st.hero.x + (Math.random() - 0.5) * st.s * 2,
          y: st.hero.y - st.s * (1 + Math.random() * 2.5),
          vx: (Math.random() - 0.5) * st.s * 5,
          vy: -st.s * (1 + Math.random() * 4),
          r: st.s * 0.08,
          life: 0.5,
          max: 0.5,
          c: nextEl.c1,
        });
      }
      for (const sp of st.sparks) {
        sp.c = Math.random() < 0.7 ? nextEl.c1 : '#ffb380';
      }
    }
  }, [
    catalogBonus.glowColor,
    catalogBonus.weaponKindOverride,
    equippedWeapon?.glowColor,
    saveData.customizations,
    selectedHero.id,
    skinDef?.bodyTint,
  ]);

  // Keep window.Lobby synchronized
  const lobbyCallbacksRef = useRef({
    onOpenCharacters,
    onOpenWeapons,
    onOpenArmory,
    onOpenUniqueSkills,
    onOpenMissions,
    onOpenDailyRewards,
    onOpenHeroUpgrade,
    onOpenRealms,
    onOpenBosses,
    onOpenSupplyShop,
    onOpenSettings,
    onOpenProfile,
    selectedHero,
  });
  lobbyCallbacksRef.current = {
    onOpenCharacters,
    onOpenWeapons,
    onOpenArmory,
    onOpenUniqueSkills,
    onOpenMissions,
    onOpenDailyRewards,
    onOpenHeroUpgrade,
    onOpenRealms,
    onOpenBosses,
    onOpenSupplyShop,
    onOpenSettings,
    onOpenProfile,
    selectedHero,
  };

  useEffect(() => {
    const existingOnPlay = window.Lobby?.onPlay;
    const stateObj: ShadowLobbyState = {
      gold: saveData.bank,
      gems: saveData.gems,
      level: knightLevel,
      xp: xpPct / 100,
      best: `${saveData.bestStage}/5`,
      endless: saveData.bestEndlessStage,
      mode: saveData.mode,
      dailyClaimed: !dailyReady,
      missionsReady: claimableMissions.total,
      armory: `${saveData.inventory.length}/${BAG_CAPACITY}`,
      weapons: `${ownedEquipCount}/${EQUIPMENT_CATALOG.length}`,
      heroIdx: activeHeroIdx,
    };

    window.Lobby = {
      STATE: stateObj,
      HEROES: lobbyHeroes,
      refresh: () => {
        // React props already drive re-renders cleanly
      },
      onPlay: existingOnPlay,
      onOpen: (section: string) => {
        const cb = lobbyCallbacksRef.current;
        if (section === 'hero') cb.onOpenCharacters();
        else if (section === 'weapons') cb.onOpenWeapons();
        else if (section === 'armory') cb.onOpenArmory();
        else if (section === 'unique-skills') cb.onOpenUniqueSkills();
        else if (section === 'missions') cb.onOpenMissions();
        else if (section === 'daily') cb.onOpenDailyRewards();
        else if (section === 'upgrade') cb.onOpenHeroUpgrade(cb.selectedHero);
        else if (section === 'realms') cb.onOpenRealms();
        else if (section === 'bosses') cb.onOpenBosses();
        else if (section === 'shop') cb.onOpenSupplyShop();
        else if (section === 'settings') cb.onOpenSettings();
        else if (section === 'profile') cb.onOpenProfile();
      },
    };
  }, [
    activeHeroIdx,
    claimableMissions.total,
    dailyReady,
    knightLevel,
    lobbyHeroes,
    saveData.bank,
    saveData.bestEndlessStage,
    saveData.bestStage,
    saveData.gems,
    saveData.inventory.length,
    saveData.mode,
    ownedEquipCount,
    xpPct,
  ]);

  // Responsive ResizeObserver + 2D Gothic Canvas Render Loop
  useEffect(() => {
    const root = rootRef.current;
    const cv = canvasRef.current;
    if (!root || !cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const st = sceneStateRef.current;

    const initSparks = (w: number, h: number, s: number, el: ShadowElement) => {
      st.sparks = Array.from({ length: 42 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 20,
        vy: -(15 + Math.random() * 45),
        r: (0.8 + Math.random() * 1.8) * (s / 28),
        a: 0.25 + Math.random() * 0.7,
        p: Math.random() * TAU,
        c: Math.random() < 0.7 ? el.c1 : '#ffb380',
      }));
    };

    const syncLayout = (w: number, h: number) => {
      if (w <= 0 || h <= 0) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      st.W = w;
      st.H = h;
      st.dpr = dpr;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      st.groundY = h * 0.77;
      st.s = Math.min(h * 0.082, w * 0.056);
      st.hero.x = w * 0.5;
      st.hero.y = st.groundY;
      initCloth(st.hero, st.s);
      initSparks(w, h, st.s, st.hero.el);
      setLobbyEm(Math.max(8, Math.min(16.5, h / 32)));
    };

    const rect = root.getBoundingClientRect();
    syncLayout(rect.width || window.innerWidth, rect.height || window.innerHeight);

    const observer = new ResizeObserver((entries) => {
      const r = entries[0]?.contentRect;
      if (r) syncLayout(r.width, r.height);
    });
    observer.observe(root);

    let last = performance.now();
    let rafId = 0;

    const strikeInLobby = (h: LobbyFighter, A: ComboAttackDef) => {
      const s = st.s;
      const j = joints({ ...h, pose: A.strike }, s);
      const rad =
        h.weapon === 'fist' ? 2.7 : h.weapon === 'scythe' ? 4.6 : 4;
      st.fx.push({
        t: 'slash',
        x: j.sh[0],
        y: j.sh[1],
        f: 1,
        a0: A.wind.sw,
        a1: A.strike.sw,
        rIn: s * 1.0,
        rOut: s * rad,
        age: 0,
        life: 0.26,
        dur: A.dur * 0.2,
        c: h.el,
      });
      if (h.weapon === 'fist') {
        st.fx.push({
          t: 'ring',
          x: j.hR[0],
          y: j.hR[1],
          r0: s * 0.2,
          r1: s * 2.2,
          age: 0,
          life: 0.26,
          c: h.el,
        });
      }
      for (let i = 0; i < 12; i++) {
        st.burst.push({
          x: j.hR[0] + Math.random() * s * 1.5,
          y: j.hR[1] + (Math.random() - 0.5) * s,
          vx: (0.5 + Math.random() * 4) * s,
          vy: (Math.random() - 0.5) * s * 3,
          r: s * 0.06,
          life: 0.35,
          max: 0.35,
          c: Math.random() < 0.5 ? h.el.c2 : h.el.c1,
        });
      }
      st.camShake = Math.max(st.camShake, A.big ? 6 : 3);
    };

    const drawRay = (cx: number, cy: number, a: number, len: number, w1: number, col: string) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a - 0.06) * len, cy + Math.sin(a - 0.06) * len);
      ctx.lineTo(cx + Math.cos(a + w1) * len, cy + Math.sin(a + w1) * len);
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();
    };

    const drawRose = (cx: number, cy: number, r: number, col: string) => {
      ctx.save();
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.32, 0, TAU);
      ctx.fill();
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawGothic = (x: number, base: number, w: number, h: number, elColor: string) => {
      ctx.fillStyle = '#070508';
      ctx.beginPath();
      ctx.moveTo(x - w * 0.5, base);
      ctx.lineTo(x - w * 0.5, base - h * 0.52);
      ctx.lineTo(x - w * 0.44, base - h * 0.52);
      ctx.lineTo(x - w * 0.42, base - h * 0.72);
      ctx.lineTo(x - w * 0.36, base - h * 0.52);
      ctx.lineTo(x - w * 0.25, base - h * 0.55);
      ctx.lineTo(x - w * 0.2, base - h * 0.92);
      ctx.lineTo(x - w * 0.13, base - h * 0.58);
      ctx.lineTo(x, base - h * 1.0);
      ctx.lineTo(x + w * 0.13, base - h * 0.58);
      ctx.lineTo(x + w * 0.2, base - h * 0.92);
      ctx.lineTo(x + w * 0.25, base - h * 0.55);
      ctx.lineTo(x + w * 0.36, base - h * 0.52);
      ctx.lineTo(x + w * 0.42, base - h * 0.72);
      ctx.lineTo(x + w * 0.44, base - h * 0.52);
      ctx.lineTo(x + w * 0.5, base - h * 0.52);
      ctx.lineTo(x + w * 0.5, base);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = hexA(elColor, 0.24);
      for (const sx of [-0.28, -0.07, 0.07, 0.28]) {
        ctx.fillRect(x + w * sx - 2, base - h * 0.42, 4, h * 0.16);
      }
      drawRose(x, base - h * 0.44, w * 0.07, hexA(elColor, 0.35));
    };

    const drawSpire = (x: number, base: number, w: number, h: number) => {
      ctx.fillStyle = '#120c13';
      ctx.beginPath();
      ctx.moveTo(x - w * 0.5, base);
      ctx.lineTo(x - w * 0.45, base - h * 0.7);
      ctx.lineTo(x - w * 0.15, base - h * 0.72);
      ctx.lineTo(x, base - h);
      ctx.lineTo(x + w * 0.15, base - h * 0.72);
      ctx.lineTo(x + w * 0.45, base - h * 0.7);
      ctx.lineTo(x + w * 0.5, base);
      ctx.closePath();
      ctx.fill();
    };

    const drawTree = (x: number, y: number, ang: number, len: number, thick: number, depth: number) => {
      if (depth <= 0 || len < 4) return;
      const nx = x + Math.cos(ang) * len;
      const ny = y + Math.sin(ang) * len;
      ctx.strokeStyle = '#050406';
      ctx.lineWidth = thick;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(nx, ny);
      ctx.stroke();
      const spread = 0.38;
      drawTree(nx, ny, ang - spread, len * 0.7, thick * 0.65, depth - 1);
      drawTree(nx, ny, ang + spread * 0.9, len * 0.66, thick * 0.62, depth - 1);
      if (depth > 2) {
        drawTree(nx, ny, ang + 0.08, len * 0.55, thick * 0.5, depth - 2);
      }
    };

    const drawFogBand = (y: number, h: number, spd: number, a: number, t: number, W: number, elColor: string) => {
      const g = ctx.createLinearGradient(0, y - h, 0, y + h);
      g.addColorStop(0, 'transparent');
      g.addColorStop(0.5, hexA(elColor, a));
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      const off = Math.sin(t * spd) * W * 0.04;
      ctx.fillRect(off - 40, y - h, W + 80, h * 2);
    };

    const drawCliff = (W: number, H: number, groundY: number, elColor: string) => {
      const pts: Array<[number, number]> = [
        [0, H],
        [0, groundY + 12],
        [W * 0.14, groundY + 4],
        [W * 0.28, groundY + 2],
        [W * 0.42, groundY],
        [W * 0.58, groundY],
        [W * 0.72, groundY + 3],
        [W * 0.86, groundY + 8],
        [W, groundY + 14],
        [W, H],
      ];
      ctx.fillStyle = '#040305';
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = hexA(elColor, 0.35);
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 1; i < pts.length - 1; i++) {
        if (i === 1) ctx.moveTo(pts[i][0], pts[i][1]);
        else ctx.lineTo(pts[i][0], pts[i][1]);
      }
      ctx.stroke();
    };

    const drawGrass = (W: number, groundY: number, t: number) => {
      ctx.fillStyle = '#050406';
      for (let x = 8; x < W; x += 14) {
        const lean = Math.sin(t * 2 + x * 0.08) * 3;
        const h = 10 + ((x * 7) % 14);
        ctx.beginPath();
        ctx.moveTo(x - 2, groundY + 10);
        ctx.lineTo(x + lean, groundY - h + 6);
        ctx.lineTo(x + 2, groundY + 10);
        ctx.fill();
      }
    };

    const step = (dt: number) => {
      const h = st.hero;
      h.t += dt;
      h.st += dt;

      if (h.swap) {
        h.swapT += dt;
        if (h.swapT >= 0.45) h.swap = false;
      }

      if (h.state === 'idle') {
        h.pose = idlePose(h.t, h.weapon);
      } else if (h.state === 'attack') {
        const A = COMBO_DEFS[h.combo];
        const t = h.st / A.dur;
        if (t < 0.35) {
          h.pose = poseLerp(h.startPose, A.wind, easeOutCubic(t / 0.35));
        } else if (t < 0.55) {
          if (!h.struck) {
            h.struck = true;
            strikeInLobby(h, A);
          }
          h.pose = poseLerp(A.wind, A.strike, easeOutCubic((t - 0.35) / 0.2), true);
        } else {
          h.pose = poseLerp(A.strike, idlePose(h.t, h.weapon), easeOutCubic((t - 0.55) / 0.45));
        }
        if (h.queued && h.combo < 2 && t > 0.55) {
          normPose(h.pose);
          h.queued = false;
          h.combo++;
          h.st = 0;
          h.startPose = { ...h.pose };
          h.struck = false;
        } else if (t >= 1) {
          normPose(h.pose);
          h.queued = false;
          h.state = 'idle';
          h.st = 0;
        }
      }

      updCloth(h, st.groundY, st.s);

      for (const sp of st.sparks) {
        sp.p += dt * 2;
        sp.x += sp.vx * dt + Math.sin(sp.p) * 10 * dt;
        sp.y += sp.vy * dt;
        if (sp.y < -10) {
          sp.y = st.H + 10;
          sp.x = Math.random() * st.W;
        }
      }
      for (let i = st.fx.length - 1; i >= 0; i--) {
        st.fx[i].age += dt;
        if (st.fx[i].age >= st.fx[i].life) st.fx.splice(i, 1);
      }
      for (let i = st.burst.length - 1; i >= 0; i--) {
        const q = st.burst[i];
        q.life -= dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.vy += st.s * 6 * dt;
        if (q.life <= 0) st.burst.splice(i, 1);
      }
      st.camShake = Math.max(0, st.camShake - dt * 18);
    };

    const draw = () => {
      const { W, H, dpr, groundY, s, hero: h } = st;
      const E = h.el;
      const t = h.t;

      ctx.save();
      ctx.scale(dpr, dpr);
      if (st.camShake > 0) {
        ctx.translate(
          (Math.random() - 0.5) * st.camShake,
          (Math.random() - 0.5) * st.camShake
        );
      }

      // Sky gradient
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0c090e');
      bg.addColorStop(0.45, '#2a1b24');
      bg.addColorStop(1, '#10090e');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Moon & crescent rim
      const mx = W * 0.5;
      const my = H * 0.36;
      const mr = H * 0.24;
      const pulse = 1 + Math.sin(t * 1.4) * 0.04;
      const mg = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 1.8 * pulse);
      mg.addColorStop(0, hexA(E.c1, 0.38));
      mg.addColorStop(0.55, hexA(E.c1, 0.14));
      mg.addColorStop(1, 'transparent');
      ctx.fillStyle = mg;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = '#060408';
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, TAU);
      ctx.fill();

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.shadowColor = E.c1;
      ctx.shadowBlur = 24;
      ctx.strokeStyle = hexA(E.c1, 0.78);
      ctx.lineWidth = Math.max(2, mr * 0.03);
      ctx.beginPath();
      ctx.arc(mx, my, mr * 0.99, -Math.PI * 0.85, Math.PI * 0.05);
      ctx.stroke();
      ctx.restore();

      // Rotating god rays
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const a = -0.3 + i * 0.22 + Math.sin(t * 0.3 + i) * 0.04;
        drawRay(mx, my, a, H * 1.1, 0.12, hexA(E.c1, 0.045));
      }
      ctx.restore();

      // Distant spires & central gothic cathedral
      drawSpire(W * 0.17, groundY + 10, W * 0.11, H * 0.56);
      drawSpire(W * 0.83, groundY + 10, W * 0.11, H * 0.56);
      drawGothic(W * 0.5, groundY + 6, W * 0.36, H * 0.62, E.c1);

      // Fog band 1
      drawFogBand(groundY - H * 0.06, H * 0.11, 0.22, 0.14, t, W, E.c1);

      // Gnarled trees
      drawTree(W * 0.2, groundY + 10, -Math.PI / 2 + 0.08, H * 0.18, s * 0.28, 4);
      drawTree(W * 0.81, groundY + 10, -Math.PI / 2 - 0.1, H * 0.17, s * 0.25, 4);

      // Jagged cliff & fog band 2
      drawCliff(W, H, groundY, E.c1);
      drawFogBand(groundY + H * 0.03, H * 0.09, -0.3, 0.18, t, W, E.c1);

      // Centerpiece hero
      const ha = h.swap ? easeOutCubic(h.swapT / 0.45) : 1;
      drawFighter(ctx, h, { scalePx: s, alpha: ha, dpr });

      // Crescent slashes & punch rings
      for (const f of st.fx) {
        if (f.t === 'slash') {
          const pr = Math.min(1, f.age / f.dur);
          const al = 1 - Math.max(0, (f.age - 0.04) / (f.life - 0.04));
          crescent(ctx, f.x, f.y, f.f, f.a0, f.a1, f.rIn, f.rOut, easeOutCubic(pr), al, f.c);
        } else {
          const u = easeOutCubic(f.age / f.life);
          const r = f.r0 + (f.r1 - f.r0) * u;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 1 - u;
          ctx.strokeStyle = f.c.c1;
          ctx.lineWidth = 4 * (1 - u) + 1;
          ctx.beginPath();
          ctx.arc(f.x, f.y, r, 0, TAU);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Hit burst sparks
      for (const q of st.burst) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = q.life / q.max;
        ctx.fillStyle = q.c;
        ctx.beginPath();
        ctx.arc(q.x, q.y, q.r, 0, TAU);
        ctx.fill();
        ctx.restore();
      }

      // Foreground swaying grass & embers
      drawGrass(W, groundY, t);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const sp of st.sparks) {
        ctx.globalAlpha = sp.a * (0.6 + 0.4 * Math.sin(sp.p));
        ctx.fillStyle = sp.c;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, TAU);
        ctx.fill();
      }
      ctx.restore();

      // Atmospheric vignette
      const vg = ctx.createRadialGradient(W * 0.5, H * 0.5, H * 0.3, W * 0.5, H * 0.5, W * 0.72);
      vg.addColorStop(0, 'transparent');
      vg.addColorStop(1, 'rgba(0,0,0,0.68)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);

      ctx.restore();
    };

    const loop = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      step(dt);
      draw();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  const triggerHeroPreviewCombo = () => {
    const h = sceneStateRef.current.hero;
    if (h.state === 'idle') {
      h.state = 'attack';
      h.st = 0;
      h.combo = 0;
      h.queued = false;
      h.startPose = { ...h.pose };
      h.struck = false;
    } else if (h.state === 'attack') {
      h.queued = true;
    }
  };

  const handleCycleHero = (dir: -1 | 1) => {
    const nextIdx =
      (activeHeroIdx + dir + PLAYABLE_ROSTER_HEROES.length) %
      PLAYABLE_ROSTER_HEROES.length;
    onSelectHero(PLAYABLE_ROSTER_HEROES[nextIdx]);
  };

  const handleUnlockCurrent = () => {
    const rosterHero = findRosterHeroById(selectedHero.id);
    const rarity = rosterHero
      ? getRosterHeroRarity(rosterHero)
      : { label: 'LEGENDARY', color: '#fbbf24' };
    setConfirmPayload({
      title: selectedHero.name,
      subtitle: rosterHero?.title ?? selectedHero.roleHint ?? 'Shadow Warrior',
      rarityLabel: rarity.label,
      rarityColor: rarity.color,
      price: activeLobbyHero.cost,
      statsSummary: [
        `HP ${selectedHero.baseHp}`,
        `ATK ${selectedHero.baseAttack ?? 245}`,
        `DEF ${selectedHero.baseDefense ?? 12}%`,
        `PWR ${activeLobbyHero.pwr}`,
      ],
      description: rosterHero?.description,
      icon: (
        <img
          src={getHeroArtworkPath(selectedHero.id)}
          alt={selectedHero.name}
          className="h-full w-full object-contain"
        />
      ),
      onConfirm: () => {
        const res = onUnlockHero(selectedHero);
        showToast(res.message);
      },
    });
  };

  const handleBattleClick = () => {
    if (!activeLobbyHero.owned) {
      showToast(`Hero locked · Unlock for ${activeLobbyHero.cost} Gold`);
      return;
    }
    if (window.Lobby?.onPlay) {
      window.Lobby.onPlay(saveData.mode, activeLobbyHero.key);
    } else {
      onPlay();
    }
  };

  const rosterUnlockedCount = ROSTER_HEROES.filter((h) =>
    saveData.unlockedIds.includes(h.id)
  ).length;

  const menuItems = [
    {
      id: 'hero',
      label: 'HEROES',
      sub: selectedHero.name,
      badge: `${rosterUnlockedCount}/${ROSTER_HEROES.length}`,
      color: '#ef233c',
      dot: false,
      icon: <User className="h-[1.05em] w-[1.05em]" />,
      onClick: onOpenCharacters,
    },
    {
      id: 'weapons',
      label: 'WEAPONS',
      sub: catalogBonus.weaponItem?.name ?? equippedWeapon?.name ?? 'Blades & relics',
      badge: `${ownedEquipCount}/${EQUIPMENT_CATALOG.length}`,
      color: '#e08b36',
      dot: false,
      icon: <Sword className="h-[1.05em] w-[1.05em]" />,
      onClick: onOpenWeapons,
    },
    {
      id: 'armory',
      label: 'ARMORY',
      sub: catalogBonus.armorItem?.name ?? 'Plates & helms',
      badge: `${saveData.inventory.length}/${BAG_CAPACITY}`,
      color: '#9b6ee6',
      dot: false,
      icon: <Shield className="h-[1.05em] w-[1.05em]" />,
      onClick: onOpenArmory,
    },
    {
      id: 'unique-skills',
      label: 'UNIQUE SKILLS',
      sub:
        knightLevel < SKILL_SYSTEM_UNLOCK_LEVEL
          ? `Unlocks Lv ${SKILL_SYSTEM_UNLOCK_LEVEL}`
          : freeSpinsCount > 0
          ? `${freeSpinsCount} Free Spin Ready`
          : 'Spin Wheel & Equip',
      badge:
        knightLevel < SKILL_SYSTEM_UNLOCK_LEVEL
          ? `Lv.${knightLevel}/${SKILL_SYSTEM_UNLOCK_LEVEL}`
          : freeSpinsCount > 0
          ? 'Free Spin!'
          : `${unlockedUniqueCount}/${UNIQUE_SKILLS.length}`,
      color: '#fbbf24',
      dot: freeSpinsCount > 0,
      icon: <Sparkles className="h-[1.05em] w-[1.05em]" />,
      onClick: onOpenUniqueSkills,
    },
    {
      id: 'missions',
      label: 'MISSIONS',
      sub: 'Daily & weekly',
      badge: claimableMissions.total > 0 ? `${claimableMissions.total} Ready` : 'View',
      color: '#34b6c9',
      dot: claimableMissions.total > 0,
      icon: (
        <svg viewBox="0 0 24 24" className="h-[1.05em] w-[1.05em]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 3H5v18l7-4 7 4z" />
        </svg>
      ),
      onClick: onOpenMissions,
    },
    {
      id: 'daily',
      label: 'DAILY REWARDS',
      sub: dailyReady ? `Day ${activeDailyDay} ready` : 'Claimed today',
      badge: dailyReady ? 'Claim' : 'Done',
      color: '#4caf50',
      dot: dailyReady,
      icon: <Gift className="h-[1.05em] w-[1.05em]" />,
      onClick: onOpenDailyRewards,
    },
  ];

  return (
    <section
      ref={rootRef}
      aria-label="Shadow Knight Main Lobby"
      className="sk-lobby screen-enter absolute inset-0 z-20 overflow-hidden bg-[#000]"
      style={
        {
          '--lobby-em': `${lobbyEm}px`,
          '--accent': activeElement.c1,
        } as React.CSSProperties
      }
    >
      {/* Gothic 2D Canvas Environment & Interactive Hero */}
      <canvas
        ref={canvasRef}
        onClick={triggerHeroPreviewCombo}
        className="absolute inset-0 block h-full w-full cursor-pointer"
      />

      {/* Top-Left Player Profile */}
      <button
        type="button"
        onClick={onOpenProfile}
        className="sk-plate sk-profile absolute z-10 text-left"
      >
        <div className="sk-pframe">
          <div className="sk-pinner overflow-hidden">
            <img
              src={getHeroArtworkPath(selectedHero.id)}
              alt={selectedHero.name}
              referrerPolicy="no-referrer"
              draggable={false}
              className="h-full w-full object-contain object-center p-[0.15em] select-none"
            />
          </div>
          <span className="sk-plv">LV {knightLevel}</span>
        </div>
        <div>
          <div className="sk-pname">SHADOW KNIGHT</div>
          <div className="sk-pbest">
            Best {saveData.bestStage}/5 · Endless {saveData.bestEndlessStage}
          </div>
          <div className="sk-xp">
            <i style={{ width: `${xpPct}%` }} />
          </div>
        </div>
      </button>

      {/* Top-Right Currencies, Audio & Settings */}
      <div className="sk-top absolute z-10">
        <div className="sk-plate sk-cur">
          <svg viewBox="0 0 24 24" className="w-[1.25em] h-[1.25em]" aria-hidden="true">
            <circle cx="12" cy="12" r="9" fill="#f5c14a" stroke="#7a5418" strokeWidth="2" />
            <circle cx="12" cy="12" r="4" fill="#ffe799" />
          </svg>
          <span>{saveData.bank.toLocaleString()}</span>
          <button
            type="button"
            onClick={onOpenDailyRewards}
            aria-label="Daily Rewards"
            title="Daily Rewards"
            className="plus"
          >
            +
          </button>
        </div>

        <div className="sk-plate sk-cur">
          <svg viewBox="0 0 24 24" className="w-[1.25em] h-[1.25em]" aria-hidden="true">
            <polygon points="12,2 21,9 12,22 3,9" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1.5" />
            <polygon points="12,2 17,9 12,22" fill="#bae6fd" opacity=".45" />
          </svg>
          <span>{saveData.gems.toLocaleString()}</span>
          <button
            type="button"
            onClick={onOpenMissions}
            aria-label="Missions"
            title="Missions"
            className="plus"
          >
            +
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (claimableMissions.total > 0) {
              onOpenMissions();
            } else {
              showToast('No new mail');
            }
          }}
          aria-label="Mail"
          title="Mail"
          className="sk-plate sk-ibtn"
        >
          <Mail className="h-[1.1em] w-[1.1em]" />
        </button>

        <button
          type="button"
          onClick={onToggleMusic}
          aria-label={musicMuted || muted ? 'Turn music ON' : 'Turn music OFF'}
          aria-pressed={!(musicMuted || muted)}
          title={musicMuted || muted ? 'Music: OFF' : 'Music: ON'}
          className={`sk-plate sk-ibtn relative ${musicMuted || muted ? 'opacity-55' : ''}`}
        >
          <Music className="h-[1.1em] w-[1.1em]" />
          {(musicMuted || muted) && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute h-[2px] w-[1.45em] -rotate-45 rounded bg-red-400"
            />
          )}
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          title={muted ? 'Sound Off' : 'Sound On'}
          className="sk-plate sk-ibtn"
        >
          {muted ? (
            <VolumeX className="h-[1.1em] w-[1.1em] opacity-60" />
          ) : (
            <Volume2 className="h-[1.1em] w-[1.1em]" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Settings"
          title="Settings"
          className="sk-plate sk-ibtn"
        >
          <Settings className="h-[1.1em] w-[1.1em]" />
        </button>
      </div>

      {/* Left Menu Column */}
      <nav aria-label="Lobby Navigation" className="sk-menu absolute z-10">
        {menuItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={item.onClick}
            className="sk-plate sk-mbtn"
            style={{ '--c': item.color } as React.CSSProperties}
          >
            <div className="gem">{item.icon}</div>
            <div className="min-w-0 flex-1">
              <div className="lbl">{item.label}</div>
              <div className="sub truncate">{item.sub}</div>
            </div>
            <span className="badge">{item.badge}</span>
            {item.dot && <i className="dot" />}
          </button>
        ))}
      </nav>

      {/* Bottom-Center Hero Selector */}
      <div className="sk-selector absolute z-10">
        <button
          type="button"
          onClick={() => handleCycleHero(-1)}
          aria-label="Previous Hero"
          className="sk-plate sk-arrow"
        >
          ◀
        </button>

        <div className="sk-hinfo">
          <div className="sk-hname">{activeLobbyHero.name}</div>
          <div className="sk-hsub">
            LV {getHeroLevel(selectedHero.id, saveData)} · {activeElement.name} · {WEAPON_LABEL[activeLobbyHero.weapon]} · PWR {activeLobbyHero.pwr}
          </div>
          <div className="mt-[0.35em] flex flex-wrap items-center justify-center gap-[0.45em]">
            <button
              type="button"
              onClick={() => onOpenHeroUpgrade(selectedHero)}
              className="sk-unlock !mt-0"
            >
              Train &amp; Details
            </button>
            {!activeLobbyHero.owned && (
              <button type="button" onClick={handleUnlockCurrent} className="sk-unlock !mt-0">
                Unlock · {activeLobbyHero.cost} Gold
              </button>
            )}
          </div>
          <div className="sk-hhint">Tap the hero to see moves</div>
        </div>

        <button
          type="button"
          onClick={() => handleCycleHero(1)}
          aria-label="Next Hero"
          className="sk-plate sk-arrow"
        >
          ▶
        </button>
      </div>

      {/* Bottom-Right Battle Panel */}
      <div className="sk-plate sk-battle absolute z-10">
        <div className="grid grid-cols-3 gap-[0.32em]">
          <button
            type="button"
            onClick={onOpenRealms}
            className="sk-tab !py-[0.36em] !text-[0.65em] hover:text-[#f3d58a]"
          >
            REALMS
          </button>
          <button
            type="button"
            onClick={onOpenBosses}
            className="sk-tab !py-[0.36em] !text-[0.65em] hover:text-[#f3d58a]"
          >
            BOSSES
          </button>
          <button
            type="button"
            onClick={onOpenSupplyShop}
            className="sk-tab !py-[0.36em] !text-[0.65em] hover:text-[#f3d58a]"
          >
            SHOP
          </button>
        </div>

        <div className="sk-modes">
          <button
            type="button"
            onClick={() => onSelectMode('story')}
            className={`sk-tab ${saveData.mode === 'story' ? 'on' : ''}`}
          >
            STORY
          </button>
          <button
            type="button"
            onClick={() => onSelectMode('endless')}
            className={`sk-tab ${saveData.mode === 'endless' ? 'on' : ''}`}
          >
            ENDLESS ∞
          </button>
        </div>

        <div className="sk-mdesc">
          {saveData.mode === 'story' ? (
            <span>4 realms · 5 bosses · Best {saveData.bestStage}/5</span>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-1">
                {BATTLE_MAPS.map((map) => {
                  const active = saveData.endlessMap === map.id;
                  return (
                    <button
                      key={map.id}
                      type="button"
                      onClick={() => onSelectEndlessMap(map.id)}
                      className="rounded border px-1.5 py-0.5 text-[0.95em] font-semibold transition-colors cursor-pointer truncate"
                      style={{
                        backgroundColor: active
                          ? 'rgba(201,162,90,0.14)'
                          : 'rgba(0,0,0,0.35)',
                        borderColor: active ? map.accent : 'rgba(201,162,90,0.2)',
                        color: active ? map.accent : '#8f8278',
                      }}
                    >
                      {map.name}
                    </button>
                  );
                })}
              </div>
              <span>Endless waves · Best {saveData.bestEndlessStage} · x1.5 gold</span>
            </>
          )}
        </div>

        <button type="button" onClick={handleBattleClick} className="sk-bbtn">
          BATTLE
        </button>
      </div>

      {/* Lobby Toast */}
      <div className={`sk-plate sk-lobby-toast ${toastVisible ? 'on' : ''}`}>
        {toastText}
      </div>

      {/* Purchase Confirmation Modal */}
      <PurchaseConfirmModal
        payload={confirmPayload}
        currentGold={saveData.bank}
        onClose={() => setConfirmPayload(null)}
      />
    </section>
  );
};
