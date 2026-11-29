import { useCallback, useEffect, useRef, useState } from 'react';
import { BossSelectScreen } from './components/BossSelectScreen';
import { CharacterUpgradeScreen } from './components/CharacterUpgradeScreen';
import { GameHud } from './components/GameHud';
import { HeroSelect } from './components/HeroSelect';
import { LogoIntroScreen } from './components/LogoIntroScreen';
import { MainLobbyScreen } from './components/MainLobbyScreen';
import { Overlays } from './components/Overlays';
import { PlayerProfileModal } from './components/PlayerProfileModal';
import { RealmSelectScreen } from './components/RealmSelectScreen';
import { SupplyOfferId } from './components/SupplyShopModal';
import { SoundEngine } from './game/audio';
import {
  ALL_ROSTER_IDS,
  PLAYABLE_ROSTER_HEROES,
  ROSTER_HEROES,
  RosterHeroDef,
  TEMP_UNLOCK_ALL_FOR_TESTING,
  findAnyHeroById,
  findRosterHeroById,
  getAllKnownHeroIds,
  toPlayableHeroDef,
} from './game/characterRoster';
import { ChestRewardRoll } from './game/chest';
import { createFreshDailyRewardState } from './game/dailyRewards';
import { ShadowKnightEngine, ULT_TRANSFORM_DURATION_MS } from './game/engine';
import { CustomOptionId, CustomizeTab } from './game/customization';
import { GearSlot } from './game/gear';
import { DASH_MAX_CD_MS, SKILL_MAX_CDS_MS } from './game/heroes';
import { BattleMapId, getBattleMapDef, getStoryMapForStage } from './game/maps';
import { createFreshMissionsState } from './game/missions';
import { ELEMENT_KEYS } from './game/shadowFighter';
import { SkillNodeId } from './game/skillTree';
import {
  GameMode,
  GameSettings,
  GameStatus,
  HeroDef,
  HeroUpgradeStatKey,
  HudDamageEvent,
  HudLevelUpPayload,
  HudSnapshot,
  RunStartOptions,
  RunSummary,
  SaveData,
  ShopUpgradeKey,
  SkillSlot,
} from './game/types';
import { LegendaryWeaponId } from './game/weapons';
import {
  SpinWheelResult,
  createFreshSkillSystemState,
} from './game/uniqueSkills';

function makeInitialHud(hero: HeroDef): HudSnapshot {
  const initialMap = getBattleMapDef(getStoryMapForStage(1));
  return {
    heroId: hero.id,
    heroName: hero.name,
    heroColor: hero.color,
    skills: hero.skills,
    hp: hero.baseHp,
    maxHp: hero.baseHp,
    rage: 0,
    ultTimerMs: 0,
    ultMaxMs: ULT_TRANSFORM_DURATION_MS,
    gold: 0,
    upgrades: { damage: 0, health: 0, cooldown: 0 },
    stage: 1,
    maxStage: 5,
    mode: 'story',
    mapId: initialMap.id,
    mapName: initialMap.name,
    mapHazard: initialMap.hazardLabel,
    kills: 0,
    targetKills: 11,
    totalKills: 0,
    hits: 0,
    maxHits: 0,
    elapsedMs: 0,
    dashCdMs: 0,
    dashMaxCdMs: DASH_MAX_CD_MS,
    skillCdsMs: [0, 0, 0],
    skillMaxCdsMs: SKILL_MAX_CDS_MS,
    bossActive: false,
    bossIsEpic: false,
    bossName: 'Stone Brute',
    bossHp: 0,
    bossMaxHp: 4500,
    bossEnraged: false,
    stageBannerTimerMs: 0,
    itemsFound: 0,
    toastText: null,
    toastColor: '#ffffff',
    playerLevel: 1,
    shieldHp: 0,
    maxShieldHp: 0,
    speedBoostMs: 0,
    uniqueSkillCdMs: 0,
    uniqueSkillMaxCdMs: 6500,
    uniqueSkillUnlockedSystem: false,
    uniqueSkill: null,
  };
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<ShadowKnightEngine | null>(null);
  const soundRef = useRef<SoundEngine | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const gearFeedbackTimerRef = useRef<number | null>(null);
  const weaponFeedbackTimerRef = useRef<number | null>(null);
  const skillTreeFeedbackTimerRef = useRef<number | null>(null);
  const uniqueSkillFeedbackTimerRef = useRef<number | null>(null);
  const missionFeedbackTimerRef = useRef<number | null>(null);
  const customizeFeedbackTimerRef = useRef<number | null>(null);
  const dailyFeedbackTimerRef = useRef<number | null>(null);
  const upgradeFeedbackTimerRef = useRef<number | null>(null);
  const supplyFeedbackTimerRef = useRef<number | null>(null);
  const hitPopupSeqRef = useRef(0);
  const screenStackRef = useRef<GameStatus[]>([]);

  const [status, setStatus] = useState<GameStatus>('INTRO');
  const [selectedHero, setSelectedHero] = useState<HeroDef>(PLAYABLE_ROSTER_HEROES[0]);
  const [focusedRosterId, setFocusedRosterId] = useState<string>(ROSTER_HEROES[0].id);
  const [activeRosterId, setActiveRosterId] = useState<string>(ROSTER_HEROES[0].id);
  const [skillTreeHero, setSkillTreeHero] = useState<HeroDef>(PLAYABLE_ROSTER_HEROES[0]);
  const [customizeHero, setCustomizeHero] = useState<HeroDef>(PLAYABLE_ROSTER_HEROES[0]);
  const [hud, setHud] = useState<HudSnapshot>(() => makeInitialHud(PLAYABLE_ROSTER_HEROES[0]));
  const [chestRoll, setChestRoll] = useState<ChestRewardRoll | null>(null);
  const [chestFeedback, setChestFeedback] = useState<string | null>(null);
  const [runSummary, setRunSummary] = useState<RunSummary | null>(null);
  const [bestTimes, setBestTimes] = useState<Record<string, number | null>>({});
  const [saveData, setSaveData] = useState<SaveData>(() => ({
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
  }));
  const [unlockFeedback, setUnlockFeedback] = useState<string | null>(null);
  const [gearFeedback, setGearFeedback] = useState<string | null>(null);
  const [weaponFeedback, setWeaponFeedback] = useState<string | null>(null);
  const [skillTreeFeedback, setSkillTreeFeedback] = useState<string | null>(null);
  const [uniqueSkillFeedback, setUniqueSkillFeedback] = useState<string | null>(null);
  const [missionFeedback, setMissionFeedback] = useState<string | null>(null);
  const [customizeFeedback, setCustomizeFeedback] = useState<string | null>(null);
  const [dailyFeedback, setDailyFeedback] = useState<string | null>(null);
  const [upgradeFeedback, setUpgradeFeedback] = useState<string | null>(null);
  const [supplyFeedback, setSupplyFeedback] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [musicMuted, setMusicMuted] = useState(false);
  const [damagePopups, setDamagePopups] = useState<HudDamageEvent[]>([]);
  const [levelUpPayload, setLevelUpPayload] = useState<HudLevelUpPayload | null>(null);
  const [showTouchControls, setShowTouchControls] = useState(false);
  const [hasTouch, setHasTouch] = useState(false);
  const [viewport, setViewport] = useState<{ w: number; h: number }>(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 960,
    h: typeof window !== 'undefined' ? window.innerHeight : 540,
  }));

  const focusedRosterHero =
    findRosterHeroById(focusedRosterId) ?? ROSTER_HEROES[0];

  const statusRef = useRef<GameStatus>(status);
  const heroRef = useRef<HeroDef>(selectedHero);
  const focusedRosterRef = useRef<RosterHeroDef>(focusedRosterHero);
  const activeRosterIdRef = useRef<string>(activeRosterId);
  const levelUpPayloadRef = useRef<HudLevelUpPayload | null>(levelUpPayload);
  const hudRef = useRef<HudSnapshot>(hud);
  statusRef.current = status;
  heroRef.current = selectedHero;
  focusedRosterRef.current = focusedRosterHero;
  activeRosterIdRef.current = activeRosterId;
  levelUpPayloadRef.current = levelUpPayload;
  hudRef.current = hud;

  const isRotated = hasTouch && viewport.h > viewport.w;

  useEffect(() => {
    const touchCapable =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || navigator.maxTouchPoints > 0);
    setHasTouch(touchCapable);
    setShowTouchControls(touchCapable || window.innerWidth < 768);
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      if (gearFeedbackTimerRef.current !== null) {
        window.clearTimeout(gearFeedbackTimerRef.current);
      }
      if (weaponFeedbackTimerRef.current !== null) {
        window.clearTimeout(weaponFeedbackTimerRef.current);
      }
      if (skillTreeFeedbackTimerRef.current !== null) {
        window.clearTimeout(skillTreeFeedbackTimerRef.current);
      }
      if (uniqueSkillFeedbackTimerRef.current !== null) {
        window.clearTimeout(uniqueSkillFeedbackTimerRef.current);
      }
      if (missionFeedbackTimerRef.current !== null) {
        window.clearTimeout(missionFeedbackTimerRef.current);
      }
      if (customizeFeedbackTimerRef.current !== null) {
        window.clearTimeout(customizeFeedbackTimerRef.current);
      }
      if (dailyFeedbackTimerRef.current !== null) {
        window.clearTimeout(dailyFeedbackTimerRef.current);
      }
      if (upgradeFeedbackTimerRef.current !== null) {
        window.clearTimeout(upgradeFeedbackTimerRef.current);
      }
      if (supplyFeedbackTimerRef.current !== null) {
        window.clearTimeout(supplyFeedbackTimerRef.current);
      }
      soundRef.current?.stopIntroAmbience();
      soundRef.current?.stopLobbyMusic(true);
      soundRef.current?.stopBattleMusic();
    };
  }, []);

  const showFeedback = useCallback((msg: string) => {
    setUnlockFeedback(msg);
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setUnlockFeedback(null);
      feedbackTimerRef.current = null;
    }, 2400);
  }, []);

  const showGearFeedback = useCallback((msg: string) => {
    setGearFeedback(msg);
    if (gearFeedbackTimerRef.current !== null) {
      window.clearTimeout(gearFeedbackTimerRef.current);
    }
    gearFeedbackTimerRef.current = window.setTimeout(() => {
      setGearFeedback(null);
      gearFeedbackTimerRef.current = null;
    }, 2400);
  }, []);

  const showWeaponFeedback = useCallback((msg: string) => {
    setWeaponFeedback(msg);
    if (weaponFeedbackTimerRef.current !== null) {
      window.clearTimeout(weaponFeedbackTimerRef.current);
    }
    weaponFeedbackTimerRef.current = window.setTimeout(() => {
      setWeaponFeedback(null);
      weaponFeedbackTimerRef.current = null;
    }, 2400);
  }, []);

  const showSkillTreeFeedback = useCallback((msg: string) => {
    setSkillTreeFeedback(msg);
    if (skillTreeFeedbackTimerRef.current !== null) {
      window.clearTimeout(skillTreeFeedbackTimerRef.current);
    }
    skillTreeFeedbackTimerRef.current = window.setTimeout(() => {
      setSkillTreeFeedback(null);
      skillTreeFeedbackTimerRef.current = null;
    }, 2600);
  }, []);

  const showUniqueSkillFeedback = useCallback((msg: string) => {
    setUniqueSkillFeedback(msg);
    if (uniqueSkillFeedbackTimerRef.current !== null) {
      window.clearTimeout(uniqueSkillFeedbackTimerRef.current);
    }
    uniqueSkillFeedbackTimerRef.current = window.setTimeout(() => {
      setUniqueSkillFeedback(null);
      uniqueSkillFeedbackTimerRef.current = null;
    }, 2800);
  }, []);

  const showMissionFeedback = useCallback((msg: string) => {
    setMissionFeedback(msg);
    if (missionFeedbackTimerRef.current !== null) {
      window.clearTimeout(missionFeedbackTimerRef.current);
    }
    missionFeedbackTimerRef.current = window.setTimeout(() => {
      setMissionFeedback(null);
      missionFeedbackTimerRef.current = null;
    }, 2400);
  }, []);

  const showCustomizeFeedback = useCallback((msg: string) => {
    setCustomizeFeedback(msg);
    if (customizeFeedbackTimerRef.current !== null) {
      window.clearTimeout(customizeFeedbackTimerRef.current);
    }
    customizeFeedbackTimerRef.current = window.setTimeout(() => {
      setCustomizeFeedback(null);
      customizeFeedbackTimerRef.current = null;
    }, 2400);
  }, []);

  const showUpgradeFeedback = useCallback((msg: string) => {
    setUpgradeFeedback(msg);
    if (upgradeFeedbackTimerRef.current !== null) {
      window.clearTimeout(upgradeFeedbackTimerRef.current);
    }
    upgradeFeedbackTimerRef.current = window.setTimeout(() => {
      setUpgradeFeedback(null);
      upgradeFeedbackTimerRef.current = null;
    }, 2400);
  }, []);

  const showSupplyFeedback = useCallback((msg: string) => {
    setSupplyFeedback(msg);
    if (supplyFeedbackTimerRef.current !== null) {
      window.clearTimeout(supplyFeedbackTimerRef.current);
    }
    supplyFeedbackTimerRef.current = window.setTimeout(() => {
      setSupplyFeedback(null);
      supplyFeedbackTimerRef.current = null;
    }, 2600);
  }, []);

  const pushScreen = useCallback((next: GameStatus) => {
    const cur = statusRef.current;
    if (cur !== next) {
      screenStackRef.current.push(cur);
    }
    setStatus(next);
    engineRef.current?.setStatus(next);
  }, []);

  const popScreen = useCallback((fallback: GameStatus = 'LOBBY') => {
    const prev = screenStackRef.current.pop() ?? fallback;
    setStatus(prev);
    engineRef.current?.setStatus(prev);
  }, []);

  const refreshBestTimes = useCallback((engine: ShadowKnightEngine) => {
    const map: Record<string, number | null> = {};
    for (const hId of getAllKnownHeroIds()) {
      map[hId] = engine.getBestTimeMs(hId);
    }
    setBestTimes(map);
  }, []);

  const requestFullscreenLandscape = useCallback(() => {
    try {
      const doc = document as Document & {
        webkitFullscreenElement?: Element | null;
      };
      const el = document.documentElement as HTMLElement & {
        webkitRequestFullscreen?: () => Promise<void> | void;
      };
      if (!doc.fullscreenElement && !doc.webkitFullscreenElement) {
        if (el.requestFullscreen) {
          Promise.resolve(el.requestFullscreen({ navigationUI: 'hide' })).catch(() => {
            try {
              Promise.resolve(el.requestFullscreen()).catch(() => {});
            } catch {
              // ignore fullscreen rejection inside iframes
            }
          });
        } else if (el.webkitRequestFullscreen) {
          Promise.resolve(el.webkitRequestFullscreen()).catch(() => {});
        }
      }
      const orientation = screen.orientation as ScreenOrientation & {
        lock?: (orientation: string) => Promise<void>;
      };
      orientation?.lock?.('landscape')?.catch?.(() => {});
      const nav = navigator as Navigator & {
        wakeLock?: { request: (type: 'screen') => Promise<unknown> };
      };
      nav.wakeLock?.request?.('screen')?.catch?.(() => {});
    } catch {
      // ignore unsupported or iframe-restricted APIs
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const sound = new SoundEngine(false);
    soundRef.current = sound;

    const engine = new ShadowKnightEngine(canvas, sound, {
      onHudUpdate: (snapshot) => setHud(snapshot),
      onChestOpen: (chest, snapshot) => {
        setChestRoll(chest);
        setChestFeedback(null);
        setHud(snapshot);
        setStatus('CHEST');
      },
      onShopOpen: (snapshot) => {
        setHud(snapshot);
        setSaveData(engine.getSaveData());
        setStatus('SHOP');
      },
      onRunEnd: (summary) => {
        setRunSummary(summary);
        setSaveData(engine.getSaveData());
        setLevelUpPayload(null);
        setDamagePopups([]);
        setStatus(summary.outcome);
        refreshBestTimes(engine);
      },
      onDamagePopup: (event) => {
        setDamagePopups((prev) => [...prev.slice(-22), event]);
        window.setTimeout(() => {
          setDamagePopups((prev) => prev.filter((item) => item.id !== event.id));
        }, 900);
      },
      onLevelUp: (payload) => {
        setLevelUpPayload(payload);
      },
    });
    engineRef.current = engine;
    engine.setStatus('INTRO');
    const loadedSave = engine.getSaveData();
    setSaveData(loadedSave);
    setMuted(!loadedSave.settings.sound);
    setMusicMuted(!loadedSave.settings.musicEnabled);
    refreshBestTimes(engine);
    engine.startLoop();

    let orientTimerId: number | null = null;
    const syncViewport = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
      engine.handleResize();
    };
    const onOrientationChange = () => {
      syncViewport();
      if (orientTimerId !== null) window.clearTimeout(orientTimerId);
      orientTimerId = window.setTimeout(syncViewport, 200);
    };

    window.addEventListener('resize', syncViewport);
    window.addEventListener('orientationchange', onOrientationChange);
    document.addEventListener('fullscreenchange', syncViewport);
    document.addEventListener('webkitfullscreenchange', syncViewport);

    return () => {
      if (orientTimerId !== null) window.clearTimeout(orientTimerId);
      window.removeEventListener('resize', syncViewport);
      window.removeEventListener('orientationchange', onOrientationChange);
      document.removeEventListener('fullscreenchange', syncViewport);
      document.removeEventListener('webkitfullscreenchange', syncViewport);
      engine.stopLoop();
      engineRef.current = null;
    };
  }, [refreshBestTimes]);

  useEffect(() => {
    window.onGameHit = (amt, comboN, screenX, screenY, crit) => {
      setHud((prev) => ({
        ...prev,
        hits: comboN,
        maxHits: Math.max(prev.maxHits, comboN),
      }));
      if (typeof screenX === 'number' && typeof screenY === 'number') {
        const id = --hitPopupSeqRef.current;
        const event: HudDamageEvent = {
          id,
          x: screenX,
          y: screenY,
          amount: `${amt}${crit ? '!' : ''}`,
          crit: Boolean(crit),
        };
        setDamagePopups((prev) => [...prev.slice(-22), event]);
        window.setTimeout(() => {
          setDamagePopups((prev) => prev.filter((item) => item.id !== id));
        }, 900);
      }
    };
    window.onPlayerHurt = (hp) => {
      setHud((prev) => ({
        ...prev,
        hp: Math.max(0, hp),
      }));
    };
    return () => {
      delete window.onGameHit;
      delete window.onPlayerHurt;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.handleResize();
  }, [isRotated, viewport.w, viewport.h]);

  useEffect(() => {
    const sound = soundRef.current;
    if (!sound) return;

    const fromPause = screenStackRef.current.includes('PAUSED');
    const isMenuStatus =
      status === 'LOBBY' ||
      status === 'SELECT' ||
      status === 'HERO_UPGRADE' ||
      status === 'BOSSES' ||
      status === 'SHOP_HUB' ||
      status === 'DAILY_REWARDS' ||
      status === 'PROFILE' ||
      status === 'GEAR' ||
      status === 'WEAPONS' ||
      status === 'SKILL_TREE' ||
      status === 'UNIQUE_SKILLS' ||
      status === 'MISSIONS' ||
      status === 'CUSTOMIZE' ||
      ((status === 'SETTINGS' || status === 'REALMS') && !fromPause);

    if (status === 'INTRO') {
      sound.stopLobbyMusic();
      sound.stopBattleMusic();
      sound.startIntroAmbience();
    } else if (status === 'PLAYING') {
      sound.stopIntroAmbience();
      sound.stopLobbyMusic();
      sound.startBattleMusic(hudRef.current.bossActive, hudRef.current.bossEnraged);
      sound.setBattleState(hudRef.current.bossActive, hudRef.current.bossEnraged, false);
    } else if (
      status === 'PAUSED' ||
      status === 'SHOP' ||
      status === 'CHEST' ||
      ((status === 'SETTINGS' || status === 'REALMS') && fromPause)
    ) {
      sound.stopIntroAmbience();
      sound.stopLobbyMusic();
      sound.setBattleState(hudRef.current.bossActive, hudRef.current.bossEnraged, true);
    } else if (status === 'VICTORY' || status === 'GAME_OVER') {
      sound.stopIntroAmbience();
      sound.stopLobbyMusic();
      sound.stopBattleMusic();
    } else if (isMenuStatus) {
      sound.stopIntroAmbience();
      sound.stopBattleMusic();
      sound.startLobbyMusic();
    }
  }, [status]);

  useEffect(() => {
    const sound = soundRef.current;
    if (!sound || status !== 'PLAYING') return;
    sound.setBattleState(hud.bossActive, hud.bossEnraged, false);
  }, [status, hud.bossActive, hud.bossEnraged]);

  const handleUnlockIntroAudio = useCallback(() => {
    const sound = soundRef.current;
    if (!sound) return;
    sound.unlock();
    if (statusRef.current === 'INTRO') {
      sound.startIntroAmbience();
    }
  }, []);

  const handleStartFromIntro = useCallback(() => {
    soundRef.current?.unlock();
    soundRef.current?.stopIntroAmbience();
    soundRef.current?.playIntroStart();
    requestFullscreenLandscape();
    screenStackRef.current = [];
    setStatus('LOBBY');
    engineRef.current?.setStatus('LOBBY');
    soundRef.current?.startLobbyMusic();
  }, [requestFullscreenLandscape]);

  const handleLaunchRunWithOptions = useCallback(
    (hero: HeroDef, options?: RunStartOptions) => {
      const engine = engineRef.current;
      if (!engine) return;
      soundRef.current?.unlock();
      soundRef.current?.playUiClick();
      soundRef.current?.stopLobbyMusic();
      requestFullscreenLandscape();

      screenStackRef.current = [];
      setUnlockFeedback(null);
      setSelectedHero(hero);
      setRunSummary(null);
      setLevelUpPayload(null);
      setDamagePopups([]);
      setStatus('PLAYING');
      engine.startNewRun(hero, options);
      setSaveData(engine.getSaveData());
    },
    [requestFullscreenLandscape]
  );

  const handlePlayWithHeroMode = useCallback(
    (mode: GameMode, heroKey?: string) => {
      const engine = engineRef.current;
      if (!engine) return;
      const updatedSave = engine.setMode(mode);
      setSaveData(updatedSave);
      const targetHero =
        (heroKey ? findAnyHeroById(heroKey) : undefined) ??
        heroRef.current;
      handleLaunchRunWithOptions(targetHero);
    },
    [handleLaunchRunWithOptions]
  );

  const handlePlayFromLobby = useCallback(() => {
    handlePlayWithHeroMode(engineRef.current?.getSaveData().mode ?? 'story', heroRef.current.id);
  }, [handlePlayWithHeroMode]);

  const handleUnlockHeroFromLobby = useCallback((hero: HeroDef) => {
    const engine = engineRef.current;
    if (!engine) return { unlocked: false, message: 'Engine unavailable' };
    soundRef.current?.unlock();
    const res = engine.unlockHero(hero.id);
    setSaveData(res.save);
    setSelectedHero(hero);
    engine.setPreviewHero(hero);
    return { unlocked: res.ok, message: res.message };
  }, []);

  useEffect(() => {
    if (status !== 'LOBBY') return;
    if (window.Lobby) {
      window.Lobby.onPlay = (mode, heroKey) => {
        handlePlayWithHeroMode(mode, heroKey);
      };
    }
  }, [handlePlayWithHeroMode, status]);

  const handleOpenCharactersFromLobby = useCallback(() => {
    soundRef.current?.unlock();
    soundRef.current?.playUiClick();
    if (engineRef.current) {
      setSaveData(engineRef.current.getSaveData());
    }
    setFocusedRosterId(activeRosterIdRef.current);
    pushScreen('SELECT');
  }, [pushScreen]);

  const handleBackToLobby = useCallback(() => {
    soundRef.current?.unlock();
    soundRef.current?.playUiClick();
    if (engineRef.current) {
      setSaveData(engineRef.current.getSaveData());
    }
    const equippedRoster = findRosterHeroById(activeRosterIdRef.current);
    const safeLobbyHero = equippedRoster
      ? toPlayableHeroDef(equippedRoster)
      : findAnyHeroById(heroRef.current.id) ?? PLAYABLE_ROSTER_HEROES[0];
    setSelectedHero(safeLobbyHero);
    engineRef.current?.setPreviewHero(safeLobbyHero);
    screenStackRef.current = [];
    setStatus('LOBBY');
    engineRef.current?.setStatus('LOBBY');
  }, []);

  const handleFocusHero = useCallback((hero: HeroDef) => {
    setSelectedHero(hero);
    if (findRosterHeroById(hero.id)) {
      setFocusedRosterId(hero.id);
      setActiveRosterId(hero.id);
    }
    engineRef.current?.setPreviewHero(hero);
  }, []);

  const handleFocusRosterHero = useCallback((rosterHero: RosterHeroDef) => {
    setFocusedRosterId(rosterHero.id);
  }, []);

  const handlePrevRosterHero = useCallback(() => {
    soundRef.current?.unlock();
    soundRef.current?.playUiClick();
    const idx = ROSTER_HEROES.findIndex(
      (h) => h.id === focusedRosterRef.current.id
    );
    const prev =
      ROSTER_HEROES[(idx - 1 + ROSTER_HEROES.length) % ROSTER_HEROES.length];
    handleFocusRosterHero(prev);
  }, [handleFocusRosterHero]);

  const handleNextRosterHero = useCallback(() => {
    soundRef.current?.unlock();
    soundRef.current?.playUiClick();
    const idx = ROSTER_HEROES.findIndex(
      (h) => h.id === focusedRosterRef.current.id
    );
    const next = ROSTER_HEROES[(idx + 1) % ROSTER_HEROES.length];
    handleFocusRosterHero(next);
  }, [handleFocusRosterHero]);

  const handleSelectRosterHero = useCallback(
    (rosterHero: RosterHeroDef) => {
      const engine = engineRef.current;
      if (!engine) return;
      soundRef.current?.unlock();
      const currentSave = engine.getSaveData();
      if (!currentSave.unlockedIds.includes(rosterHero.id)) {
        showFeedback(`Unlock ${rosterHero.name} first (${rosterHero.unlockCost}g).`);
        return;
      }
      soundRef.current?.playUiClick();
      setFocusedRosterId(rosterHero.id);
      setActiveRosterId(rosterHero.id);
      const playable = toPlayableHeroDef(rosterHero);
      setSelectedHero(playable);
      engine.setPreviewHero(playable);
      showFeedback(`${rosterHero.name} selected!`);
    },
    [showFeedback]
  );

  const handleUnlockRosterHero = useCallback(
    (rosterHero: RosterHeroDef) => {
      const engine = engineRef.current;
      if (!engine) return;
      soundRef.current?.unlock();
      const result = engine.unlockHero(rosterHero.id);
      setSaveData(result.save);
      setFocusedRosterId(rosterHero.id);
      if (result.ok) {
        setActiveRosterId(rosterHero.id);
        const playable = toPlayableHeroDef(rosterHero);
        setSelectedHero(playable);
        engine.setPreviewHero(playable);
      }
      showFeedback(result.message);
    },
    [showFeedback]
  );

  const handleBattleRosterHero = useCallback(
    (rosterHero: RosterHeroDef) => {
      const engine = engineRef.current;
      if (!engine) return;
      const currentSave = engine.getSaveData();
      if (!currentSave.unlockedIds.includes(rosterHero.id)) {
        handleUnlockRosterHero(rosterHero);
        return;
      }
      setFocusedRosterId(rosterHero.id);
      setActiveRosterId(rosterHero.id);
      handleLaunchRunWithOptions(toPlayableHeroDef(rosterHero));
    },
    [handleLaunchRunWithOptions, handleUnlockRosterHero]
  );

  const handleSelectOrUnlockHero = useCallback(
    (hero: HeroDef) => {
      const engine = engineRef.current;
      if (!engine) return;
      soundRef.current?.unlock();

      const currentSave = engine.getSaveData();
      if (!currentSave.unlockedIds.includes(hero.id)) {
        const result = engine.unlockHero(hero.id);
        setSaveData(result.save);
        setSelectedHero(hero);
        engine.setPreviewHero(hero);
        showFeedback(result.message);
        return;
      }

      handleLaunchRunWithOptions(hero);
    },
    [handleLaunchRunWithOptions, showFeedback]
  );

  const handleRestartRun = useCallback(() => {
    soundRef.current?.unlock();
    screenStackRef.current = [];
    setRunSummary(null);
    setLevelUpPayload(null);
    setDamagePopups([]);
    setStatus('PLAYING');
    engineRef.current?.restartLastRun();
  }, []);

  const handlePauseGame = useCallback(() => {
    if (statusRef.current !== 'PLAYING') return;
    setStatus('PAUSED');
    engineRef.current?.setStatus('PAUSED');
  }, []);

  const handleResumeGame = useCallback(() => {
    if (statusRef.current !== 'PAUSED') return;
    soundRef.current?.unlock();
    screenStackRef.current = [];
    setStatus('PLAYING');
    engineRef.current?.setStatus('PLAYING');
  }, []);

  const handleChooseHero = useCallback(() => {
    screenStackRef.current = [];
    setRunSummary(null);
    setLevelUpPayload(null);
    setDamagePopups([]);
    if (engineRef.current) {
      setSaveData(engineRef.current.getSaveData());
    }
    const safeLobbyHero =
      findAnyHeroById(heroRef.current.id) ?? PLAYABLE_ROSTER_HEROES[0];
    setSelectedHero(safeLobbyHero);
    engineRef.current?.setPreviewHero(safeLobbyHero);
    setStatus('LOBBY');
    engineRef.current?.setStatus('LOBBY');
  }, []);

  const handleBuyUpgrade = useCallback((key: ShopUpgradeKey) => {
    soundRef.current?.unlock();
    engineRef.current?.buyUpgrade(key);
  }, []);

  const handleNextStage = useCallback(() => {
    if (statusRef.current !== 'SHOP') return;
    soundRef.current?.unlock();
    setStatus('PLAYING');
    engineRef.current?.proceedFromShop();
  }, []);

  const handleDismissLevelUp = useCallback(() => {
    soundRef.current?.unlock();
    setLevelUpPayload(null);
    if (statusRef.current === 'PLAYING') {
      engineRef.current?.setStatus('PLAYING');
    }
  }, []);

  const handleContinueVictory = useCallback(() => {
    if (statusRef.current !== 'VICTORY') return;
    soundRef.current?.unlock();
    const engine = engineRef.current;
    if (!engine) return;
    setRunSummary(null);
    engine.continueFromVictory();
  }, []);

  const handleOpenChest = useCallback(() => {
    soundRef.current?.unlock();
    const engine = engineRef.current;
    if (!engine) return;
    const res = engine.claimPendingChest();
    setSaveData(res.save);
    if (res.message) {
      setChestFeedback(res.message);
    }
  }, []);

  const handleProceedFromChest = useCallback(
    (action: 'continue' | 'replay' | 'menu') => {
      soundRef.current?.unlock();
      const engine = engineRef.current;
      if (!engine) return;
      const wasFinal = chestRoll?.isFinalStage ?? false;
      setChestRoll(null);
      setChestFeedback(null);
      if (action === 'menu') {
        engine.proceedFromChest('menu');
        setSaveData(engine.getSaveData());
        engine.setStatus('LOBBY');
        setStatus('LOBBY');
        return;
      }
      if (wasFinal) {
        setStatus('PLAYING');
        engine.proceedFromChest(action);
        setSaveData(engine.getSaveData());
        return;
      }
      engine.proceedFromChest('continue');
      setSaveData(engine.getSaveData());
    },
    [chestRoll?.isFinalStage]
  );

  const handleToggleMute = useCallback(() => {
    soundRef.current?.unlock();
    setMuted((prev) => {
      const next = !prev;
      if (engineRef.current) {
        setSaveData(engineRef.current.updateSettings({ sound: !next }));
      } else {
        soundRef.current?.setMuted(next);
      }
      return next;
    });
  }, []);

  const handleToggleMusic = useCallback(() => {
    soundRef.current?.unlock();
    if (engineRef.current) {
      const currentEnabled = engineRef.current.getSaveData().settings.musicEnabled;
      const nextSave = engineRef.current.updateSettings({
        musicEnabled: !currentEnabled,
      });
      setSaveData(nextSave);
      setMusicMuted(!nextSave.settings.musicEnabled);
      return;
    }
    setMusicMuted((prev) => {
      const next = !prev;
      soundRef.current?.setMusicMuted(next);
      return next;
    });
  }, []);

  const handleSelectMode = useCallback((mode: GameMode) => {
    soundRef.current?.unlock();
    if (!engineRef.current) return;
    setSaveData(engineRef.current.setMode(mode));
  }, []);

  const handleSelectEndlessMap = useCallback((mapId: BattleMapId) => {
    soundRef.current?.unlock();
    if (!engineRef.current) return;
    setSaveData(engineRef.current.setEndlessMap(mapId));
  }, []);

  const handleOpenSettings = useCallback(() => {
    soundRef.current?.unlock();
    soundRef.current?.playUiClick();
    pushScreen('SETTINGS');
  }, [pushScreen]);

  const handleCloseSettings = useCallback(() => {
    popScreen('LOBBY');
  }, [popScreen]);

  const handleUpdateSettings = useCallback((partial: Partial<GameSettings>) => {
    soundRef.current?.unlock();
    if (!engineRef.current) return;
    const nextSave = engineRef.current.updateSettings(partial);
    setSaveData(nextSave);
    setMuted(!nextSave.settings.sound);
    setMusicMuted(!nextSave.settings.musicEnabled);
  }, []);

  const handleOpenGear = useCallback(() => {
    soundRef.current?.unlock();
    soundRef.current?.playUiClick();
    if (gearFeedbackTimerRef.current !== null) {
      window.clearTimeout(gearFeedbackTimerRef.current);
      gearFeedbackTimerRef.current = null;
    }
    setGearFeedback(null);
    if (engineRef.current) {
      setSaveData(engineRef.current.getSaveData());
    }
    pushScreen('GEAR');
  }, [pushScreen]);

  const handleCloseGear = useCallback(() => {
    if (gearFeedbackTimerRef.current !== null) {
      window.clearTimeout(gearFeedbackTimerRef.current);
      gearFeedbackTimerRef.current = null;
    }
    setGearFeedback(null);
    popScreen('LOBBY');
  }, [popScreen]);

  const handleEquipItem = useCallback(
    (index: number) => {
      soundRef.current?.unlock();
      const engine = engineRef.current;
      if (!engine) return;
      const res = engine.equipItem(index);
      setSaveData(res.save);
      if (res.message) showGearFeedback(res.message);
    },
    [showGearFeedback]
  );

  const handleUnequipSlot = useCallback(
    (slot: GearSlot) => {
      soundRef.current?.unlock();
      const engine = engineRef.current;
      if (!engine) return;
      const res = engine.unequipSlot(slot);
      setSaveData(res.save);
      if (res.message) showGearFeedback(res.message);
    },
    [showGearFeedback]
  );

  const handleSellItem = useCallback(
    (index: number) => {
      soundRef.current?.unlock();
      const engine = engineRef.current;
      if (!engine) return;
      const res = engine.sellItem(index);
      setSaveData(res.save);
      if (res.message) showGearFeedback(res.message);
    },
    [showGearFeedback]
  );

  const handleOpenWeapons = useCallback(() => {
    soundRef.current?.unlock();
    soundRef.current?.playUiClick();
    if (weaponFeedbackTimerRef.current !== null) {
      window.clearTimeout(weaponFeedbackTimerRef.current);
      weaponFeedbackTimerRef.current = null;
    }
    setWeaponFeedback(null);
    if (engineRef.current) {
      setSaveData(engineRef.current.getSaveData());
    }
    pushScreen('WEAPONS');
  }, [pushScreen]);

  const handleCloseWeapons = useCallback(() => {
    if (weaponFeedbackTimerRef.current !== null) {
      window.clearTimeout(weaponFeedbackTimerRef.current);
      weaponFeedbackTimerRef.current = null;
    }
    setWeaponFeedback(null);
    popScreen('LOBBY');
  }, [popScreen]);

  const handleBuyOrEquipWeapon = useCallback(
    (id: LegendaryWeaponId) => {
      soundRef.current?.unlock();
      const engine = engineRef.current;
      if (!engine) return;
      const res = engine.buyOrEquipWeapon(id);
      setSaveData(res.save);
      if (res.message) showWeaponFeedback(res.message);
    },
    [showWeaponFeedback]
  );

  const handleOpenSkillTree = useCallback(
    (hero: HeroDef) => {
      soundRef.current?.unlock();
      soundRef.current?.playUiClick();
      if (skillTreeFeedbackTimerRef.current !== null) {
        window.clearTimeout(skillTreeFeedbackTimerRef.current);
        skillTreeFeedbackTimerRef.current = null;
      }
      setSkillTreeFeedback(null);
      setSkillTreeHero(hero);
      if (engineRef.current) {
        setSaveData(engineRef.current.getSaveData());
      }
      pushScreen('SKILL_TREE');
    },
    [pushScreen]
  );

  const handleCloseSkillTree = useCallback(() => {
    if (skillTreeFeedbackTimerRef.current !== null) {
      window.clearTimeout(skillTreeFeedbackTimerRef.current);
      skillTreeFeedbackTimerRef.current = null;
    }
    setSkillTreeFeedback(null);
    popScreen('LOBBY');
  }, [popScreen]);

  const handleUnlockSkillNode = useCallback(
    (heroId: string, nodeId: SkillNodeId) => {
      soundRef.current?.unlock();
      const engine = engineRef.current;
      if (!engine) return;
      const res = engine.unlockSkillNode(heroId, nodeId);
      setSaveData(res.save);
      if (res.message) showSkillTreeFeedback(res.message);
    },
    [showSkillTreeFeedback]
  );

  const handleResetSkillTree = useCallback(
    (heroId: string) => {
      soundRef.current?.unlock();
      const engine = engineRef.current;
      if (!engine) return;
      const res = engine.resetSkillTree(heroId);
      setSaveData(res.save);
      if (res.message) showSkillTreeFeedback(res.message);
    },
    [showSkillTreeFeedback]
  );

  const handleOpenUniqueSkills = useCallback(
    (hero?: HeroDef) => {
      soundRef.current?.unlock();
      soundRef.current?.playUiClick();
      if (uniqueSkillFeedbackTimerRef.current !== null) {
        window.clearTimeout(uniqueSkillFeedbackTimerRef.current);
        uniqueSkillFeedbackTimerRef.current = null;
      }
      setUniqueSkillFeedback(null);
      if (hero) {
        setSelectedHero(hero);
        engineRef.current?.setPreviewHero(hero);
      }
      if (engineRef.current) {
        setSaveData(engineRef.current.getSaveData());
      }
      pushScreen('UNIQUE_SKILLS');
    },
    [pushScreen]
  );

  const handleCloseUniqueSkills = useCallback(() => {
    if (uniqueSkillFeedbackTimerRef.current !== null) {
      window.clearTimeout(uniqueSkillFeedbackTimerRef.current);
      uniqueSkillFeedbackTimerRef.current = null;
    }
    setUniqueSkillFeedback(null);
    popScreen('LOBBY');
  }, [popScreen]);

  const handleSpinSkillWheel = useCallback(
    (currency: 'free' | 'coins' | 'gems', heroId: string): SpinWheelResult | null => {
      soundRef.current?.unlock();
      const engine = engineRef.current;
      if (!engine) return null;
      const res = engine.spinSkillWheel(currency, heroId);
      setSaveData(res.save);
      if (res.message) showUniqueSkillFeedback(res.message);
      return res.result;
    },
    [showUniqueSkillFeedback]
  );

  const handleEquipUniqueSkill = useCallback(
    (heroId: string, skillId: string | null) => {
      soundRef.current?.unlock();
      const engine = engineRef.current;
      if (!engine) return;
      const res = engine.equipUniqueSkill(heroId, skillId);
      setSaveData(res.save);
      if (res.message) showUniqueSkillFeedback(res.message);
    },
    [showUniqueSkillFeedback]
  );

  const handleUpgradeUniqueSkill = useCallback(
    (skillId: string, heroId: string) => {
      soundRef.current?.unlock();
      const engine = engineRef.current;
      if (!engine) return;
      const res = engine.upgradeUniqueSkill(skillId, heroId);
      setSaveData(res.save);
      if (res.message) showUniqueSkillFeedback(res.message);
    },
    [showUniqueSkillFeedback]
  );

  const handlePlaySpinTick = useCallback(() => {
    soundRef.current?.playSpinTick();
  }, []);

  const handleOpenMissions = useCallback(() => {
    soundRef.current?.unlock();
    soundRef.current?.playUiClick();
    if (missionFeedbackTimerRef.current !== null) {
      window.clearTimeout(missionFeedbackTimerRef.current);
      missionFeedbackTimerRef.current = null;
    }
    setMissionFeedback(null);
    if (engineRef.current) {
      setSaveData(engineRef.current.refreshMissionsIfNeeded());
    }
    pushScreen('MISSIONS');
  }, [pushScreen]);

  const handleCloseMissions = useCallback(() => {
    if (missionFeedbackTimerRef.current !== null) {
      window.clearTimeout(missionFeedbackTimerRef.current);
      missionFeedbackTimerRef.current = null;
    }
    setMissionFeedback(null);
    popScreen('LOBBY');
  }, [popScreen]);

  const handleRefreshMissions = useCallback(() => {
    if (!engineRef.current) return;
    setSaveData(engineRef.current.refreshMissionsIfNeeded());
  }, []);

  const handleClaimMission = useCallback(
    (tab: 'daily' | 'weekly', missionId: string) => {
      soundRef.current?.unlock();
      const engine = engineRef.current;
      if (!engine) return;
      const res = engine.claimMission(tab, missionId);
      setSaveData(res.save);
      if (res.message) showMissionFeedback(res.message);
    },
    [showMissionFeedback]
  );

  const handleOpenCustomize = useCallback(
    (hero: HeroDef) => {
      soundRef.current?.unlock();
      soundRef.current?.playUiClick();
      if (customizeFeedbackTimerRef.current !== null) {
        window.clearTimeout(customizeFeedbackTimerRef.current);
        customizeFeedbackTimerRef.current = null;
      }
      setCustomizeFeedback(null);
      setCustomizeHero(hero);
      if (engineRef.current) {
        setSaveData(engineRef.current.getSaveData());
      }
      pushScreen('CUSTOMIZE');
    },
    [pushScreen]
  );

  const handleCloseCustomize = useCallback(() => {
    if (customizeFeedbackTimerRef.current !== null) {
      window.clearTimeout(customizeFeedbackTimerRef.current);
      customizeFeedbackTimerRef.current = null;
    }
    setCustomizeFeedback(null);
    popScreen('LOBBY');
  }, [popScreen]);

  const handleOpenDailyRewards = useCallback(() => {
    soundRef.current?.unlock();
    soundRef.current?.playUiClick();
    if (dailyFeedbackTimerRef.current !== null) {
      window.clearTimeout(dailyFeedbackTimerRef.current);
      dailyFeedbackTimerRef.current = null;
    }
    setDailyFeedback(null);
    if (engineRef.current) {
      setSaveData(engineRef.current.getSaveData());
    }
    pushScreen('DAILY_REWARDS');
  }, [pushScreen]);

  const handleCloseDailyRewards = useCallback(() => {
    setDailyFeedback(null);
    popScreen('LOBBY');
  }, [popScreen]);

  const handleClaimDailyReward = useCallback(() => {
    soundRef.current?.unlock();
    const engine = engineRef.current;
    if (!engine) return;
    const res = engine.claimDailyReward();
    setSaveData(res.save);
    setDailyFeedback(res.message);
    if (dailyFeedbackTimerRef.current !== null) {
      window.clearTimeout(dailyFeedbackTimerRef.current);
    }
    dailyFeedbackTimerRef.current = window.setTimeout(() => {
      setDailyFeedback(null);
      dailyFeedbackTimerRef.current = null;
    }, 2800);
  }, []);

  const handleOpenProfile = useCallback(() => {
    soundRef.current?.unlock();
    soundRef.current?.playUiClick();
    if (engineRef.current) {
      setSaveData(engineRef.current.getSaveData());
    }
    pushScreen('PROFILE');
  }, [pushScreen]);

  const handleCloseProfile = useCallback(() => {
    popScreen('LOBBY');
  }, [popScreen]);

  const handleOpenHeroUpgrade = useCallback(
    (hero: HeroDef) => {
      soundRef.current?.unlock();
      soundRef.current?.playUiClick();
      setSelectedHero(hero);
      engineRef.current?.setPreviewHero(hero);
      setUpgradeFeedback(null);
      if (engineRef.current) {
        setSaveData(engineRef.current.getSaveData());
      }
      pushScreen('HERO_UPGRADE');
    },
    [pushScreen]
  );

  const handleCloseHeroUpgrade = useCallback(() => {
    setUpgradeFeedback(null);
    popScreen('LOBBY');
  }, [popScreen]);

  const handleUnlockHeroInUpgrade = useCallback(
    (hero: HeroDef) => {
      const engine = engineRef.current;
      if (!engine) return;
      soundRef.current?.unlock();
      const res = engine.unlockHero(hero.id);
      setSaveData(res.save);
      setSelectedHero(hero);
      engine.setPreviewHero(hero);
      showUpgradeFeedback(res.message);
    },
    [showUpgradeFeedback]
  );

  const handleUpgradeHeroStat = useCallback(
    (heroId: string, stat: HeroUpgradeStatKey) => {
      const engine = engineRef.current;
      if (!engine) return;
      soundRef.current?.unlock();
      const res = engine.upgradeHeroStat(heroId, stat);
      setSaveData(res.save);
      showUpgradeFeedback(res.message);
    },
    [showUpgradeFeedback]
  );

  const handleOpenRealms = useCallback(() => {
    soundRef.current?.unlock();
    soundRef.current?.playUiClick();
    if (engineRef.current) {
      setSaveData(engineRef.current.getSaveData());
    }
    pushScreen('REALMS');
  }, [pushScreen]);

  const handleCloseRealms = useCallback(() => {
    popScreen('LOBBY');
  }, [popScreen]);

  const handleOpenBosses = useCallback(() => {
    soundRef.current?.unlock();
    soundRef.current?.playUiClick();
    if (engineRef.current) {
      setSaveData(engineRef.current.getSaveData());
    }
    pushScreen('BOSSES');
  }, [pushScreen]);

  const handleCloseBosses = useCallback(() => {
    popScreen('LOBBY');
  }, [popScreen]);

  const handleOpenSupplyShop = useCallback(() => {
    soundRef.current?.unlock();
    soundRef.current?.playUiClick();
    setSupplyFeedback(null);
    if (engineRef.current) {
      setSaveData(engineRef.current.getSaveData());
    }
    pushScreen('SHOP_HUB');
  }, [pushScreen]);

  const handleCloseSupplyShop = useCallback(() => {
    setSupplyFeedback(null);
    popScreen('LOBBY');
  }, [popScreen]);

  const handleBuySupplyOffer = useCallback(
    (offerId: SupplyOfferId, heroId: string) => {
      const engine = engineRef.current;
      if (!engine) return;
      soundRef.current?.unlock();
      const res = engine.buySupplyOffer(offerId, heroId);
      setSaveData(res.save);
      showSupplyFeedback(res.message);
    },
    [showSupplyFeedback]
  );

  const handleUnlockOrEquipCustom = useCallback(
    (heroId: string, category: CustomizeTab, optionId: CustomOptionId) => {
      soundRef.current?.unlock();
      const engine = engineRef.current;
      if (!engine) return;
      const res = engine.unlockOrEquipCustom(heroId, category, optionId);
      setSaveData(res.save);
      if (res.message) showCustomizeFeedback(res.message);
    },
    [showCustomizeFeedback]
  );

  const handleResetProgress = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const resetSave = engine.resetProgress();
    setSaveData(resetSave);
    setFocusedRosterId(ROSTER_HEROES[0].id);
    setActiveRosterId(ROSTER_HEROES[0].id);
    setSelectedHero(PLAYABLE_ROSTER_HEROES[0]);
    setSkillTreeHero(PLAYABLE_ROSTER_HEROES[0]);
    setCustomizeHero(PLAYABLE_ROSTER_HEROES[0]);
    engine.setPreviewHero(PLAYABLE_ROSTER_HEROES[0]);
    refreshBestTimes(engine);
    setGearFeedback(null);
    setWeaponFeedback(null);
    setSkillTreeFeedback(null);
    setUniqueSkillFeedback(null);
    setMissionFeedback(null);
    setCustomizeFeedback(null);
    setUpgradeFeedback(null);
    setSupplyFeedback(null);
    showFeedback('Progress reset');
  }, [refreshBestTimes, showFeedback]);

  useEffect(() => {
    const heldKeys = new Set<string>();

    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const currentStatus = statusRef.current;

      if (key === 'escape' && currentStatus === 'SETTINGS') {
        e.preventDefault();
        handleCloseSettings();
        return;
      }

      if (key === 'escape' && currentStatus === 'GEAR') {
        e.preventDefault();
        handleCloseGear();
        return;
      }

      if (key === 'escape' && currentStatus === 'WEAPONS') {
        e.preventDefault();
        handleCloseWeapons();
        return;
      }

      if (key === 'escape' && currentStatus === 'SKILL_TREE') {
        e.preventDefault();
        handleCloseSkillTree();
        return;
      }

      if (key === 'escape' && currentStatus === 'UNIQUE_SKILLS') {
        e.preventDefault();
        handleCloseUniqueSkills();
        return;
      }

      if (key === 'escape' && currentStatus === 'MISSIONS') {
        e.preventDefault();
        handleCloseMissions();
        return;
      }

      if (key === 'escape' && currentStatus === 'CUSTOMIZE') {
        e.preventDefault();
        handleCloseCustomize();
        return;
      }

      if (key === 'escape' && currentStatus === 'DAILY_REWARDS') {
        e.preventDefault();
        handleCloseDailyRewards();
        return;
      }

      if (key === 'escape' && currentStatus === 'PROFILE') {
        e.preventDefault();
        handleCloseProfile();
        return;
      }

      if (key === 'escape' && currentStatus === 'HERO_UPGRADE') {
        e.preventDefault();
        handleCloseHeroUpgrade();
        return;
      }

      if (key === 'escape' && currentStatus === 'REALMS') {
        e.preventDefault();
        handleCloseRealms();
        return;
      }

      if (key === 'escape' && currentStatus === 'BOSSES') {
        e.preventDefault();
        handleCloseBosses();
        return;
      }

      if (key === 'escape' && currentStatus === 'SHOP_HUB') {
        e.preventDefault();
        handleCloseSupplyShop();
        return;
      }

      if (key === 'escape' || key === 'p') {
        if (currentStatus === 'PLAYING') {
          e.preventDefault();
          handlePauseGame();
          return;
        }
        if (currentStatus === 'PAUSED') {
          e.preventDefault();
          handleResumeGame();
          return;
        }
      }

      if (currentStatus === 'INTRO') {
        if (key === 'enter' || key === ' ') {
          e.preventDefault();
          handleStartFromIntro();
        }
        return;
      }

      if (currentStatus === 'LOBBY') {
        if (key === 'enter') {
          e.preventDefault();
          handlePlayFromLobby();
        }
        return;
      }

      if (currentStatus === 'SELECT') {
        if (key === 'escape') {
          e.preventDefault();
          handleBackToLobby();
          return;
        }
        if (/^[1-9]$/.test(key)) {
          const hero = ROSTER_HEROES[Number(key) - 1];
          if (hero) {
            e.preventDefault();
            handleFocusRosterHero(hero);
          }
          return;
        }
        if (key === 'arrowleft' || key === 'a') {
          e.preventDefault();
          handlePrevRosterHero();
          return;
        }
        if (key === 'arrowright' || key === 'd') {
          e.preventDefault();
          handleNextRosterHero();
          return;
        }
        if (key === 'enter' || key === ' ') {
          e.preventDefault();
          const current = focusedRosterRef.current;
          const isUnlocked = engineRef.current
            ?.getSaveData()
            .unlockedIds.includes(current.id);
          if (isUnlocked) {
            handleSelectRosterHero(current);
          } else {
            handleUnlockRosterHero(current);
          }
          return;
        }
      }

      if (currentStatus === 'SHOP' && key === 'enter') {
        e.preventDefault();
        handleNextStage();
        return;
      }

      if (currentStatus === 'VICTORY' && key === 'enter') {
        e.preventDefault();
        handleContinueVictory();
        return;
      }

      if (currentStatus === 'GAME_OVER' && key === 'enter') {
        e.preventDefault();
        handleRestartRun();
        return;
      }

      if (currentStatus !== 'PLAYING') return;

      if (levelUpPayloadRef.current && (key === 'enter' || key === ' ')) {
        e.preventDefault();
        handleDismissLevelUp();
        return;
      }

      const engine = engineRef.current;
      if (!engine) return;
      soundRef.current?.unlock();

      const isRepeat = heldKeys.has(key);
      heldKeys.add(key);

      if (key === 'arrowleft' || key === 'a') {
        engine.setMoveLeft(true);
      } else if (key === 'arrowright' || key === 'd') {
        engine.setMoveRight(true);
      } else if (key === 'arrowup' || key === 'w' || key === ' ') {
        e.preventDefault();
        engine.setJump(true, !isRepeat);
      } else if (key === 'j') {
        engine.setAttackHeld(true, !isRepeat);
      } else if ((key === 'k' || key === 'shift') && !isRepeat) {
        if (window.Game?.actions) window.Game.actions.dash();
        else engine.triggerDash();
      } else if (key === 'u' && !isRepeat) {
        if (window.Game?.actions) window.Game.actions.s1();
        else engine.triggerSkill('1');
      } else if (key === 'i' && !isRepeat) {
        if (window.Game?.actions) window.Game.actions.s2();
        else engine.triggerSkill('2');
      } else if (key === 'o' && !isRepeat) {
        if (window.Game?.actions) window.Game.actions.s3();
        else engine.triggerSkill('3');
      } else if ((key === 'l' || key === 'm') && !isRepeat) {
        if (window.Game?.actions) window.Game.actions.ult();
        else engine.triggerUlt();
      } else if ((key === 'e' || key === 'h') && !isRepeat) {
        if (window.Game?.actions) window.Game.actions.uniqueSkill();
        else engine.triggerUniqueSkill();
      } else if (/^[1-6]$/.test(key) && !isRepeat) {
        const elKey = ELEMENT_KEYS[Number(key) - 1];
        if (elKey) {
          window.Game?.setElement(elKey);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      heldKeys.delete(key);
      const engine = engineRef.current;
      if (!engine) return;

      if (key === 'arrowleft' || key === 'a') {
        engine.setMoveLeft(heldKeys.has('arrowleft') || heldKeys.has('a'));
      } else if (key === 'arrowright' || key === 'd') {
        engine.setMoveRight(heldKeys.has('arrowright') || heldKeys.has('d'));
      } else if (key === 'arrowup' || key === 'w' || key === ' ') {
        const stillJump =
          heldKeys.has('arrowup') ||
          heldKeys.has('w') ||
          heldKeys.has(' ');
        engine.setJump(stillJump, false);
      } else if (key === 'j') {
        engine.setAttackHeld(false, false);
      }
    };

    const onBlur = () => {
      heldKeys.clear();
      engineRef.current?.clearHeldInputs();
    };

    const onTouchStart = () => {
      setHasTouch(true);
      setShowTouchControls(true);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        requestFullscreenLandscape();
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden && statusRef.current === 'PLAYING') {
        handlePauseGame();
      }
    };

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    document.addEventListener('contextmenu', onContextMenu);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      document.removeEventListener('contextmenu', onContextMenu);
    };
  }, [
    handleBackToLobby,
    handleCloseBosses,
    handleCloseCustomize,
    handleCloseDailyRewards,
    handleCloseGear,
    handleCloseHeroUpgrade,
    handleCloseMissions,
    handleCloseProfile,
    handleCloseRealms,
    handleCloseSettings,
    handleCloseSkillTree,
    handleCloseSupplyShop,
    handleCloseUniqueSkills,
    handleCloseWeapons,
    handleContinueVictory,
    handleDismissLevelUp,
    handleFocusRosterHero,
    handleNextRosterHero,
    handleNextStage,
    handlePauseGame,
    handlePlayFromLobby,
    handlePrevRosterHero,
    handleRestartRun,
    handleResumeGame,
    handleSelectRosterHero,
    handleStartFromIntro,
    handleUnlockRosterHero,
    requestFullscreenLandscape,
  ]);

  const handleCanvasPointerDown = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (statusRef.current !== 'PLAYING') return;
    if (e.pointerType === 'touch') {
      setShowTouchControls(true);
      return;
    }
    soundRef.current?.unlock();
    engineRef.current?.setAttackHeld(true, true);
  }, []);

  const handleCanvasPointerUp = useCallback(() => {
    engineRef.current?.setAttackHeld(false, false);
  }, []);

  const handleTriggerSkill = useCallback((slot: SkillSlot) => {
    soundRef.current?.unlock();
    engineRef.current?.triggerSkill(slot);
  }, []);

  const handleTriggerDash = useCallback(() => {
    soundRef.current?.unlock();
    engineRef.current?.triggerDash();
  }, []);

  const handleTriggerUlt = useCallback(() => {
    soundRef.current?.unlock();
    engineRef.current?.triggerUlt();
  }, []);

  const handleTriggerUniqueSkill = useCallback(() => {
    soundRef.current?.unlock();
    engineRef.current?.triggerUniqueSkill();
  }, []);

  return (
    <main className="relative h-full w-full overflow-hidden bg-[#000000]">
      <div
        className={
          isRotated
            ? 'fixed top-0 overflow-hidden bg-[#050508]'
            : 'relative h-full w-full overflow-hidden bg-[#050508]'
        }
        style={
          isRotated
            ? {
                left: `${viewport.w}px`,
                width: `${viewport.h}px`,
                height: `${viewport.w}px`,
                transformOrigin: '0 0',
                transform: 'rotate(90deg)',
              }
            : undefined
        }
      >
        <canvas
          id="world"
          ref={canvasRef}
          onPointerDown={handleCanvasPointerDown}
          onPointerUp={handleCanvasPointerUp}
          onPointerCancel={handleCanvasPointerUp}
          className="block h-full w-full"
        />

        {status === 'INTRO' && (
          <LogoIntroScreen
            muted={muted}
            onToggleMute={handleToggleMute}
            onUnlockAudio={handleUnlockIntroAudio}
            onStart={handleStartFromIntro}
          />
        )}

        {(status === 'LOBBY' ||
          (screenStackRef.current[0] === 'LOBBY' &&
            (status === 'DAILY_REWARDS' ||
              status === 'PROFILE' ||
              status === 'SETTINGS' ||
              status === 'GEAR' ||
              status === 'WEAPONS' ||
              status === 'MISSIONS' ||
              status === 'SKILL_TREE' ||
              status === 'UNIQUE_SKILLS' ||
              status === 'CUSTOMIZE' ||
              status === 'SHOP_HUB'))) && (
          <MainLobbyScreen
            selectedHero={selectedHero}
            saveData={saveData}
            muted={muted}
            musicMuted={musicMuted}
            onPlay={handlePlayFromLobby}
            onSelectHero={handleFocusHero}
            onUnlockHero={handleUnlockHeroFromLobby}
            onOpenCharacters={handleOpenCharactersFromLobby}
            onOpenWeapons={handleOpenWeapons}
            onOpenArmory={handleOpenGear}
            onOpenUniqueSkills={() => handleOpenUniqueSkills()}
            onOpenMissions={handleOpenMissions}
            onOpenDailyRewards={handleOpenDailyRewards}
            onOpenHeroUpgrade={handleOpenHeroUpgrade}
            onOpenRealms={handleOpenRealms}
            onOpenBosses={handleOpenBosses}
            onOpenSupplyShop={handleOpenSupplyShop}
            onOpenSettings={handleOpenSettings}
            onOpenProfile={handleOpenProfile}
            onSelectMode={handleSelectMode}
            onSelectEndlessMap={handleSelectEndlessMap}
            onToggleMute={handleToggleMute}
            onToggleMusic={handleToggleMusic}
          />
        )}

        {status === 'SELECT' && (
          <HeroSelect
            focusedRosterHero={focusedRosterHero}
            activeRosterId={activeRosterId}
            saveData={saveData}
            unlockFeedback={unlockFeedback}
            muted={muted}
            musicMuted={musicMuted}
            showTouchHint={hasTouch}
            onFocusRosterHero={handleFocusRosterHero}
            onSelectRosterHero={handleSelectRosterHero}
            onUnlockRosterHero={handleUnlockRosterHero}
            onBattleRosterHero={handleBattleRosterHero}
            onPrevRosterHero={handlePrevRosterHero}
            onNextRosterHero={handleNextRosterHero}
            onSelectMode={handleSelectMode}
            onSelectEndlessMap={handleSelectEndlessMap}
            onOpenGear={handleOpenGear}
            onOpenWeapons={handleOpenWeapons}
            onOpenMissions={handleOpenMissions}
            onOpenHeroUpgrade={handleOpenHeroUpgrade}
            onOpenRealms={handleOpenRealms}
            onOpenBosses={handleOpenBosses}
            onOpenSupplyShop={handleOpenSupplyShop}
            onOpenSkillTree={handleOpenSkillTree}
            onOpenUniqueSkills={(hero) => handleOpenUniqueSkills(hero)}
            onOpenCustomize={handleOpenCustomize}
            onOpenSettings={handleOpenSettings}
            onToggleMute={handleToggleMute}
            onToggleMusic={handleToggleMusic}
            onBackToLobby={handleBackToLobby}
          />
        )}

        {status === 'HERO_UPGRADE' && (
          <CharacterUpgradeScreen
            hero={selectedHero}
            saveData={saveData}
            bestTimes={bestTimes}
            feedback={upgradeFeedback}
            onSelectHero={handleFocusHero}
            onUnlockHero={handleUnlockHeroInUpgrade}
            onUpgradeStat={handleUpgradeHeroStat}
            onOpenSkillTree={handleOpenSkillTree}
            onOpenCustomize={handleOpenCustomize}
            onOpenRealms={handleOpenRealms}
            onBattleNow={(hero) => handleLaunchRunWithOptions(hero)}
            onBack={handleCloseHeroUpgrade}
          />
        )}

        {status === 'REALMS' && (
          <RealmSelectScreen
            selectedHero={selectedHero}
            saveData={saveData}
            onSelectMode={handleSelectMode}
            onSelectEndlessMap={handleSelectEndlessMap}
            onLaunchRun={handleLaunchRunWithOptions}
            onOpenBosses={handleOpenBosses}
            onBack={handleCloseRealms}
          />
        )}

        {status === 'BOSSES' && (
          <BossSelectScreen
            selectedHero={selectedHero}
            saveData={saveData}
            onChallengeBoss={handleLaunchRunWithOptions}
            onBack={handleCloseBosses}
          />
        )}

        {status === 'PROFILE' && (
          <PlayerProfileModal
            selectedHero={selectedHero}
            saveData={saveData}
            bestTimes={bestTimes}
            onOpenSkillTree={handleOpenSkillTree}
            onOpenCustomize={handleOpenCustomize}
            onClose={handleCloseProfile}
          />
        )}

        {status === 'PLAYING' && (
          <GameHud
            hud={hud}
            muted={muted}
            showTouchControls={showTouchControls}
            rotated={isRotated}
            buttonSize={saveData.settings.buttonSize}
            hudBaseEm={Math.max(
              8.5,
              Math.min(15.5, (isRotated ? viewport.w : viewport.h) / 31)
            )}
            damagePopups={damagePopups}
            levelUpPayload={levelUpPayload}
            onDismissLevelUp={handleDismissLevelUp}
            onUnlockAudio={() => soundRef.current?.unlock()}
            onToggleMute={handleToggleMute}
            onPause={handlePauseGame}
            onTriggerSkill={handleTriggerSkill}
            onTriggerDash={handleTriggerDash}
            onTriggerUlt={handleTriggerUlt}
            onTriggerUniqueSkill={handleTriggerUniqueSkill}
            onTouchJoystick={(dx, dy) => {
              soundRef.current?.unlock();
              engineRef.current?.setJoystick(dx, dy);
            }}
            onTouchJump={(held, justPressed) => {
              soundRef.current?.unlock();
              engineRef.current?.setJump(held, justPressed);
            }}
            onTouchAttack={(held, justPressed) => {
              soundRef.current?.unlock();
              engineRef.current?.setAttackHeld(held, justPressed);
            }}
          />
        )}

        <Overlays
          status={status}
          heroColor={selectedHero.color}
          selectedHero={selectedHero}
          skillTreeHero={skillTreeHero}
          customizeHero={customizeHero}
          hud={hud}
          chestRoll={chestRoll}
          chestFeedback={chestFeedback}
          runSummary={runSummary}
          saveData={saveData}
          gearFeedback={gearFeedback}
          weaponFeedback={weaponFeedback}
          skillTreeFeedback={skillTreeFeedback}
          uniqueSkillFeedback={uniqueSkillFeedback}
          missionFeedback={missionFeedback}
          dailyFeedback={dailyFeedback}
          customizeFeedback={customizeFeedback}
          supplyFeedback={supplyFeedback}
          settings={saveData.settings}
          musicMuted={musicMuted}
          onToggleMusic={handleToggleMusic}
          onUpdateSettings={handleUpdateSettings}
          onResetProgress={handleResetProgress}
          onCloseSettings={handleCloseSettings}
          onEquipItem={handleEquipItem}
          onUnequipSlot={handleUnequipSlot}
          onSellItem={handleSellItem}
          onCloseGear={handleCloseGear}
          onBuyOrEquipWeapon={handleBuyOrEquipWeapon}
          onCloseWeapons={handleCloseWeapons}
          onUnlockSkillNode={handleUnlockSkillNode}
          onResetSkillTree={handleResetSkillTree}
          onCloseSkillTree={handleCloseSkillTree}
          onPlaySpinTick={handlePlaySpinTick}
          onSpinSkillWheel={handleSpinSkillWheel}
          onEquipUniqueSkill={handleEquipUniqueSkill}
          onUpgradeUniqueSkill={handleUpgradeUniqueSkill}
          onCloseUniqueSkills={handleCloseUniqueSkills}
          onClaimMission={handleClaimMission}
          onClaimDailyReward={handleClaimDailyReward}
          onRefreshMissions={handleRefreshMissions}
          onCloseMissions={handleCloseMissions}
          onCloseDailyRewards={handleCloseDailyRewards}
          onUnlockOrEquipCustom={handleUnlockOrEquipCustom}
          onCloseCustomize={handleCloseCustomize}
          onBuySupplyOffer={handleBuySupplyOffer}
          onOpenWeaponsFromShop={handleOpenWeapons}
          onOpenGearFromShop={handleOpenGear}
          onCloseSupplyShop={handleCloseSupplyShop}
          onOpenChest={handleOpenChest}
          onProceedFromChest={handleProceedFromChest}
          onBuyUpgrade={handleBuyUpgrade}
          onNextStage={handleNextStage}
          onContinueVictory={handleContinueVictory}
          onResumeGame={handleResumeGame}
          onRestartRun={handleRestartRun}
          onOpenSettingsFromPause={handleOpenSettings}
          onOpenRealmsFromPause={handleOpenRealms}
          onChooseHero={handleChooseHero}
        />
      </div>
    </main>
  );
}
