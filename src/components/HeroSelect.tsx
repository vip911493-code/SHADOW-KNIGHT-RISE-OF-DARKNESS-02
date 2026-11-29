import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Music,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ROSTER_HEROES,
  RosterHeroDef,
  getRosterHeroRarity,
  getRosterHeroStats,
} from '../game/characterRoster';
import { BATTLE_MAPS, BattleMapId } from '../game/maps';
import { getRosterImageAsset, hasRasterPortrait } from '../game/rosterAssets';
import { GameMode, HeroDef, SaveData } from '../game/types';
import { CharacterCard2D } from './CharacterCard2D';
import { CharacterPreviewStage } from './CharacterPreviewStage';
import { HeroArtwork2D } from './HeroArtwork2D';
import { PurchaseConfirmModal, PurchaseConfirmPayload } from './PurchaseConfirmModal';

type RosterFilter = 'all' | 'exclusive' | 'unlocked' | 'locked' | 'legendary';

const DESIGN_W = 1600;
const DESIGN_H = 900;
const PER_PAGE = 9;

interface HeroSelectProps {
  focusedRosterHero: RosterHeroDef;
  activeRosterId: string;
  saveData: SaveData;
  unlockFeedback: string | null;
  muted: boolean;
  musicMuted?: boolean;
  showTouchHint?: boolean;
  onFocusRosterHero: (hero: RosterHeroDef) => void;
  onSelectRosterHero: (hero: RosterHeroDef) => void;
  onUnlockRosterHero: (hero: RosterHeroDef) => void;
  onBattleRosterHero: (hero: RosterHeroDef) => void;
  onPrevRosterHero: () => void;
  onNextRosterHero: () => void;
  onSelectMode: (mode: GameMode) => void;
  onSelectEndlessMap: (mapId: BattleMapId) => void;
  onOpenGear: () => void;
  onOpenWeapons: () => void;
  onOpenMissions: () => void;
  onOpenHeroUpgrade: (hero: HeroDef) => void;
  onOpenRealms: () => void;
  onOpenBosses: () => void;
  onOpenSupplyShop: () => void;
  onOpenSkillTree: (hero: HeroDef) => void;
  onOpenUniqueSkills: (hero: HeroDef) => void;
  onOpenCustomize: (hero: HeroDef) => void;
  onOpenSettings: () => void;
  onToggleMute: () => void;
  onToggleMusic?: () => void;
  onBackToLobby?: () => void;
}

export const HeroSelect: React.FC<HeroSelectProps> = ({
  focusedRosterHero,
  activeRosterId,
  saveData,
  unlockFeedback,
  muted,
  musicMuted = false,
  onFocusRosterHero,
  onSelectRosterHero,
  onUnlockRosterHero,
  onBattleRosterHero,
  onPrevRosterHero,
  onNextRosterHero,
  onSelectMode,
  onSelectEndlessMap,
  onOpenGear,
  onOpenHeroUpgrade,
  onOpenSupplyShop,
  onOpenSkillTree,
  onOpenUniqueSkills,
  onOpenSettings,
  onToggleMute,
  onToggleMusic,
  onBackToLobby,
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.6);
  const [filter, setFilter] = useState<RosterFilter>('all');
  const [page, setPage] = useState(0);
  const [confirmPayload, setConfirmPayload] =
    useState<PurchaseConfirmPayload | null>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const updateScale = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w <= 0 || h <= 0) return;
      const next = Math.min(w / DESIGN_W, h / DESIGN_H);
      setScale(next);
    };

    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    window.addEventListener('resize', updateScale);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, []);

  const unlockedCount = useMemo(
    () =>
      ROSTER_HEROES.filter((h) => saveData.unlockedIds.includes(h.id)).length,
    [saveData.unlockedIds]
  );

  const exclusiveCount = useMemo(
    () => ROSTER_HEROES.filter((h) => h.isExclusiveLegendary).length,
    []
  );

  const legendaryCount = useMemo(
    () =>
      ROSTER_HEROES.filter((h) => {
        const rarityLabel = getRosterHeroRarity(h).label;
        return h.isUltraRare || rarityLabel === 'LEGENDARY' || rarityLabel === 'MYTHIC';
      }).length,
    []
  );

  const filteredHeroes = useMemo(() => {
    if (filter === 'exclusive') {
      return ROSTER_HEROES.filter((h) => h.isExclusiveLegendary);
    }
    if (filter === 'unlocked') {
      return ROSTER_HEROES.filter((h) => saveData.unlockedIds.includes(h.id));
    }
    if (filter === 'locked') {
      return ROSTER_HEROES.filter((h) => !saveData.unlockedIds.includes(h.id));
    }
    if (filter === 'legendary') {
      return ROSTER_HEROES.filter((h) => {
        const rarityLabel = getRosterHeroRarity(h).label;
        return h.isUltraRare || rarityLabel === 'LEGENDARY' || rarityLabel === 'MYTHIC';
      });
    }
    return ROSTER_HEROES;
  }, [filter, saveData.unlockedIds]);

  const totalPages = Math.max(1, Math.ceil(filteredHeroes.length / PER_PAGE));
  const safePage = Math.min(page, totalPages - 1);
  const pageHeroes = filteredHeroes.slice(
    safePage * PER_PAGE,
    safePage * PER_PAGE + PER_PAGE
  );

  useEffect(() => {
    setPage(0);
  }, [filter]);

  useEffect(() => {
    const idx = filteredHeroes.findIndex((h) => h.id === focusedRosterHero.id);
    if (idx >= 0) {
      const targetPage = Math.floor(idx / PER_PAGE);
      setPage(targetPage);
    }
  }, [focusedRosterHero.id, filteredHeroes]);

  const focusedUnlocked = saveData.unlockedIds.includes(focusedRosterHero.id);
  const focusedStats = getRosterHeroStats(focusedRosterHero, saveData);

  const openHeroPurchaseConfirm = (hero: RosterHeroDef) => {
    const stats = getRosterHeroStats(hero, saveData);
    const rarity = getRosterHeroRarity(hero);
    setConfirmPayload({
      title: hero.name,
      subtitle: `${hero.title} · ${hero.weaponLabel}`,
      rarityLabel: rarity.label,
      rarityColor: rarity.color,
      price: hero.unlockCost,
      statsSummary: [
        `HP ${stats.health.toLocaleString('en-US')}`,
        `ATK ${stats.attack.toLocaleString('en-US')}`,
        `DEF ${stats.defense}%`,
        `SPD ${hero.moveSpeed}`,
        `PWR ${stats.power.toLocaleString('en-US')}`,
      ],
      description: `Unlocks ${hero.name} as a permanently playable Shadow Knight hero with ${hero.skills.map((s) => s.name).join(', ')}.`,
      icon: hasRasterPortrait(hero.id) ? (
        <img
          src={getRosterImageAsset(hero.id)}
          alt={hero.name}
          className="h-full w-full object-contain"
        />
      ) : (
        <HeroArtwork2D hero={hero} variant="full" className="h-full w-full" />
      ),
      onConfirm: () => onUnlockRosterHero(hero),
    });
  };

  const handleCardAction = (hero: RosterHeroDef) => {
    onFocusRosterHero(hero);
    if (saveData.unlockedIds.includes(hero.id)) {
      onSelectRosterHero(hero);
    } else {
      openHeroPurchaseConfirm(hero);
    }
  };

  const handleToggleFullscreen = () => {
    try {
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      } else {
        document.documentElement.requestFullscreen?.().catch(() => {});
      }
    } catch {
      // ignore fullscreen rejection inside iframes
    }
  };

  return (
    <div ref={rootRef} className="sk-select-root screen-enter">
      <div
        className="sk-select-canvas"
        style={{ transform: `scale(${scale})` }}
      >
        {/* Top Bar */}
        <header className="sk-select-top">
          {onBackToLobby && (
            <button
              type="button"
              onClick={onBackToLobby}
              aria-label="Back to Main Menu"
              className="sk-select-back"
            >
              <ArrowLeft className="h-7 w-7" aria-hidden="true" />
              <span>Back</span>
            </button>
          )}

          <div className="sk-select-title">
            <div className="sk-select-title-main">SHADOW KNIGHT</div>
            <div className="sk-select-title-sub">RISE OF DARKNESS</div>
          </div>

          <div className="sk-select-top-right">
            <button
              type="button"
              onClick={onOpenSupplyShop}
              aria-label="Gold balance, open shop"
              className="sk-select-cur"
            >
              <span
                className="text-3xl leading-none"
                style={{ color: '#ffb020', textShadow: '0 0 10px #ff9a00' }}
              >
                ●
              </span>
              <span>{saveData.bank.toLocaleString('en-US')}</span>
              <b className="sk-select-cur-plus">+</b>
            </button>

            <button
              type="button"
              onClick={onOpenSupplyShop}
              aria-label="Gems balance, open shop"
              className="sk-select-cur"
            >
              <span
                className="text-3xl leading-none"
                style={{ color: '#3fb6ff', textShadow: '0 0 10px #3fb6ff' }}
              >
                ◆
              </span>
              <span>{saveData.gems.toLocaleString('en-US')}</span>
              <b className="sk-select-cur-plus">+</b>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Settings"
              className="sk-select-icon"
            >
              <Settings className="h-7 w-7" aria-hidden="true" />
            </button>

            {onToggleMusic && (
              <button
                type="button"
                onClick={onToggleMusic}
                aria-label={musicMuted || muted ? 'Turn music ON' : 'Turn music OFF'}
                aria-pressed={!(musicMuted || muted)}
                className={`sk-select-icon ${musicMuted || muted ? 'opacity-55' : ''}`}
              >
                <Music className="h-7 w-7" aria-hidden="true" />
                {(musicMuted || muted) && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute h-[3px] w-7 -rotate-45 rounded bg-red-400"
                  />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className="sk-select-icon"
            >
              {muted ? (
                <VolumeX className="h-7 w-7" aria-hidden="true" />
              ) : (
                <Volume2 className="h-7 w-7" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label="Toggle Fullscreen"
              className="sk-select-icon"
            >
              <Maximize2 className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Main Body: Left 3x3 Paginated Roster + Right Full-Body Side Panel */}
        <main className="sk-select-body">
          <section aria-label="40 Hero Roster" className="sk-select-left">
            {/* Filter & Mode Tabs */}
            <div className="sk-select-tabs">
              <div className="sk-select-tabgroup">
                {(
                  [
                    { key: 'all', label: `All (${ROSTER_HEROES.length})` },
                    { key: 'exclusive', label: `10 Legends (${exclusiveCount})` },
                    { key: 'unlocked', label: `Unlocked (${unlockedCount})` },
                    {
                      key: 'locked',
                      label: `Locked (${ROSTER_HEROES.length - unlockedCount})`,
                    },
                    { key: 'legendary', label: `Ultra/Leg (${legendaryCount})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFilter(tab.key)}
                    className={filter === tab.key ? 'on-gold' : ''}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="sk-select-tabgroup">
                <button
                  type="button"
                  onClick={() => onSelectMode('story')}
                  className={saveData.mode === 'story' ? 'on-red' : ''}
                >
                  Story
                </button>
                <button
                  type="button"
                  onClick={() => onSelectMode('endless')}
                  className={saveData.mode === 'endless' ? 'on-red' : ''}
                >
                  Endless ∞
                </button>
              </div>
            </div>

            {/* Endless Realm Selector Strip when Endless Mode Active */}
            {saveData.mode === 'endless' && (
              <div className="mb-2.5 grid grid-cols-4 gap-2 shrink-0">
                {BATTLE_MAPS.map((map) => {
                  const activeMap = saveData.endlessMap === map.id;
                  return (
                    <button
                      key={map.id}
                      type="button"
                      onClick={() => onSelectEndlessMap(map.id)}
                      className="flex items-center justify-between rounded-lg border px-3 py-1 text-left transition-colors"
                      style={{
                        background: `linear-gradient(135deg, ${map.skyTop}dd, ${map.skyBottom}cc)`,
                        borderColor: activeMap
                          ? map.accent
                          : 'rgba(255,255,255,0.16)',
                      }}
                    >
                      <span
                        className="text-lg font-semibold truncate"
                        style={{ color: activeMap ? map.accent : '#f4f4f5' }}
                      >
                        {map.name}
                      </span>
                      <span className="text-sm text-zinc-300/80 truncate ml-1">
                        {map.hazardLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* 3x3 Character Cards Grid */}
            {pageHeroes.length === 0 ? (
              <div className="flex flex-1 items-center justify-center text-2xl text-zinc-400">
                No heroes match this filter.
              </div>
            ) : (
              <div className="sk-select-grid">
                {pageHeroes.map((hero) => {
                  const unlocked = saveData.unlockedIds.includes(hero.id);
                  const stats = getRosterHeroStats(hero, saveData);
                  return (
                    <CharacterCard2D
                      key={hero.id}
                      hero={hero}
                      stats={stats}
                      focused={hero.id === focusedRosterHero.id}
                      selected={hero.id === activeRosterId}
                      unlocked={unlocked}
                      canAfford={saveData.bank >= hero.unlockCost}
                      onFocus={(h) => onFocusRosterHero(h)}
                      onAction={handleCardAction}
                    />
                  );
                })}
              </div>
            )}

            {/* Pagination Footer */}
            <div className="sk-select-pager">
              <button
                type="button"
                disabled={safePage === 0}
                aria-label="Previous page"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                <ChevronLeft className="h-7 w-7" aria-hidden="true" />
              </button>
              <span className="font-semibold tracking-wider text-zinc-100">
                {safePage + 1} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages - 1}
                aria-label="Next page"
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              >
                <ChevronRight className="h-7 w-7" aria-hidden="true" />
              </button>
            </div>
          </section>

          {/* Right Dedicated Details Panel */}
          <CharacterPreviewStage
            hero={focusedRosterHero}
            stats={focusedStats}
            totalCount={ROSTER_HEROES.length}
            unlocked={focusedUnlocked}
            isSelected={focusedRosterHero.id === activeRosterId}
            saveData={saveData}
            unlockFeedback={unlockFeedback}
            onPrevHero={onPrevRosterHero}
            onNextHero={onNextRosterHero}
            onSelectHero={onSelectRosterHero}
            onUnlockHero={openHeroPurchaseConfirm}
            onBattleHero={onBattleRosterHero}
            onOpenEquip={onOpenGear}
            onOpenHeroUpgrade={onOpenHeroUpgrade}
            onOpenSkillTree={onOpenSkillTree}
            onOpenUniqueSkills={onOpenUniqueSkills}
          />
        </main>
      </div>

      <PurchaseConfirmModal
        payload={confirmPayload}
        currentGold={saveData.bank}
        onClose={() => setConfirmPayload(null)}
      />
    </div>
  );
};
