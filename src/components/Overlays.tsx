import React from 'react';
import { ChestRewardRoll } from '../game/chest';
import { CustomOptionId, CustomizeTab } from '../game/customization';
import { GearSlot } from '../game/gear';
import { SkillNodeId } from '../game/skillTree';
import {
  GameSettings,
  GameStatus,
  HeroDef,
  HudSnapshot,
  RunSummary,
  SaveData,
  ShopUpgradeKey,
} from '../game/types';
import { LegendaryWeaponId } from '../game/weapons';
import { SpinWheelResult } from '../game/uniqueSkills';
import { BattleShopModal } from './BattleShopModal';
import { CustomizeModal } from './CustomizeModal';
import { InventoryScreen } from './InventoryScreen';
import { MissionsRewardsScreen } from './MissionsRewardsScreen';
import { PauseModal } from './PauseModal';
import { SettingsModal } from './SettingsModal';
import { SkillTreeModal } from './SkillTreeModal';
import { SupplyOfferId, SupplyShopModal } from './SupplyShopModal';
import { TreasureChestModal } from './TreasureChestModal';
import { UniqueSkillModal } from './UniqueSkillModal';
import { VictoryDefeatModal } from './VictoryDefeatModal';

interface OverlaysProps {
  status: GameStatus;
  heroColor: string;
  selectedHero: HeroDef;
  skillTreeHero: HeroDef;
  customizeHero: HeroDef;
  hud: HudSnapshot;
  chestRoll: ChestRewardRoll | null;
  chestFeedback: string | null;
  runSummary: RunSummary | null;
  saveData: SaveData;
  gearFeedback: string | null;
  weaponFeedback: string | null;
  skillTreeFeedback: string | null;
  uniqueSkillFeedback: string | null;
  missionFeedback: string | null;
  dailyFeedback: string | null;
  customizeFeedback: string | null;
  supplyFeedback: string | null;
  settings: GameSettings;
  musicMuted: boolean;
  onToggleMusic: () => void;
  onUpdateSettings: (partial: Partial<GameSettings>) => void;
  onResetProgress: () => void;
  onCloseSettings: () => void;
  onEquipItem: (index: number) => void;
  onUnequipSlot: (slot: GearSlot) => void;
  onSellItem: (index: number) => void;
  onCloseGear: () => void;
  onBuyOrEquipWeapon: (id: LegendaryWeaponId) => void;
  onPurchaseEquipment: (itemId: string) => void;
  onEquipEquipment: (itemId: string) => void;
  onUpgradeEquipment: (itemId: string) => void;
  onCloseWeapons: () => void;
  onUnlockSkillNode: (heroId: string, nodeId: SkillNodeId) => void;
  onResetSkillTree: (heroId: string) => void;
  onCloseSkillTree: () => void;
  onPlaySpinTick?: () => void;
  onSpinSkillWheel: (
    currency: 'free' | 'coins' | 'gems',
    heroId: string
  ) => SpinWheelResult | null;
  onEquipUniqueSkill: (heroId: string, skillId: string | null) => void;
  onUpgradeUniqueSkill: (skillId: string, heroId: string) => void;
  onCloseUniqueSkills: () => void;
  onClaimMission: (tab: 'daily' | 'weekly', missionId: string) => void;
  onClaimDailyReward: () => void;
  onRefreshMissions: () => void;
  onCloseMissions: () => void;
  onCloseDailyRewards: () => void;
  onUnlockOrEquipCustom: (
    heroId: string,
    category: CustomizeTab,
    optionId: CustomOptionId
  ) => void;
  onCloseCustomize: () => void;
  onBuySupplyOffer: (offerId: SupplyOfferId, heroId: string) => void;
  onOpenWeaponsFromShop: () => void;
  onOpenGearFromShop: () => void;
  onCloseSupplyShop: () => void;
  onOpenChest: () => void;
  onProceedFromChest: (action: 'continue' | 'replay' | 'menu') => void;
  onBuyUpgrade: (key: ShopUpgradeKey) => void;
  onNextStage: () => void;
  onContinueVictory: () => void;
  onResumeGame: () => void;
  onRestartRun: () => void;
  onOpenSettingsFromPause: () => void;
  onOpenRealmsFromPause: () => void;
  onChooseHero: () => void;
}

export const Overlays: React.FC<OverlaysProps> = ({
  status,
  heroColor,
  selectedHero,
  skillTreeHero,
  customizeHero,
  hud,
  chestRoll,
  chestFeedback,
  runSummary,
  saveData,
  gearFeedback,
  weaponFeedback,
  skillTreeFeedback,
  uniqueSkillFeedback,
  missionFeedback,
  dailyFeedback,
  customizeFeedback,
  supplyFeedback,
  settings,
  musicMuted,
  onToggleMusic,
  onUpdateSettings,
  onResetProgress,
  onCloseSettings,
  onEquipItem,
  onUnequipSlot,
  onSellItem,
  onCloseGear,
  onBuyOrEquipWeapon,
  onPurchaseEquipment,
  onEquipEquipment,
  onUpgradeEquipment,
  onCloseWeapons,
  onUnlockSkillNode,
  onResetSkillTree,
  onCloseSkillTree,
  onPlaySpinTick,
  onSpinSkillWheel,
  onEquipUniqueSkill,
  onUpgradeUniqueSkill,
  onCloseUniqueSkills,
  onClaimMission,
  onClaimDailyReward,
  onRefreshMissions,
  onCloseMissions,
  onCloseDailyRewards,
  onUnlockOrEquipCustom,
  onCloseCustomize,
  onBuySupplyOffer,
  onOpenWeaponsFromShop,
  onOpenGearFromShop,
  onCloseSupplyShop,
  onOpenChest,
  onProceedFromChest,
  onBuyUpgrade,
  onNextStage,
  onContinueVictory,
  onResumeGame,
  onRestartRun,
  onOpenSettingsFromPause,
  onOpenRealmsFromPause,
  onChooseHero,
}) => {
  if (status === 'SETTINGS') {
    return (
      <SettingsModal
        heroColor={heroColor}
        settings={settings}
        musicMuted={musicMuted}
        onToggleMusic={onToggleMusic}
        onUpdateSettings={onUpdateSettings}
        onResetProgress={onResetProgress}
        onClose={onCloseSettings}
      />
    );
  }

  if (status === 'GEAR' || status === 'WEAPONS') {
    return (
      <InventoryScreen
        initialTab={status === 'WEAPONS' ? 'weapons' : 'gear'}
        heroColor={heroColor}
        saveData={saveData}
        gearFeedback={gearFeedback}
        weaponFeedback={weaponFeedback}
        onEquipItem={onEquipItem}
        onUnequipSlot={onUnequipSlot}
        onSellItem={onSellItem}
        onBuyOrEquipWeapon={onBuyOrEquipWeapon}
        onPurchaseEquipment={onPurchaseEquipment}
        onEquipEquipment={onEquipEquipment}
        onUpgradeEquipment={onUpgradeEquipment}
        onClose={status === 'WEAPONS' ? onCloseWeapons : onCloseGear}
      />
    );
  }

  if (status === 'SKILL_TREE') {
    return (
      <SkillTreeModal
        hero={skillTreeHero}
        saveData={saveData}
        feedback={skillTreeFeedback}
        onUnlockNode={onUnlockSkillNode}
        onResetTree={onResetSkillTree}
        onClose={onCloseSkillTree}
      />
    );
  }

  if (status === 'UNIQUE_SKILLS') {
    return (
      <UniqueSkillModal
        selectedHero={selectedHero}
        saveData={saveData}
        feedback={uniqueSkillFeedback}
        onPlaySpinTick={onPlaySpinTick}
        onSpinWheel={onSpinSkillWheel}
        onEquipSkill={onEquipUniqueSkill}
        onUpgradeSkill={onUpgradeUniqueSkill}
        onClose={onCloseUniqueSkills}
      />
    );
  }

  if (status === 'MISSIONS' || status === 'DAILY_REWARDS') {
    return (
      <MissionsRewardsScreen
        initialTab={status === 'DAILY_REWARDS' ? 'rewards' : 'daily'}
        heroColor={heroColor}
        saveData={saveData}
        missionFeedback={missionFeedback}
        dailyFeedback={dailyFeedback}
        onClaimMission={onClaimMission}
        onClaimDailyReward={onClaimDailyReward}
        onCheckReset={onRefreshMissions}
        onClose={status === 'DAILY_REWARDS' ? onCloseDailyRewards : onCloseMissions}
      />
    );
  }

  if (status === 'CUSTOMIZE') {
    return (
      <CustomizeModal
        hero={customizeHero}
        saveData={saveData}
        feedback={customizeFeedback}
        onUnlockOrEquip={onUnlockOrEquipCustom}
        onClose={onCloseCustomize}
      />
    );
  }

  if (status === 'SHOP_HUB') {
    return (
      <SupplyShopModal
        selectedHero={selectedHero}
        saveData={saveData}
        feedback={supplyFeedback}
        onBuyOffer={onBuySupplyOffer}
        onOpenWeapons={onOpenWeaponsFromShop}
        onOpenGear={onOpenGearFromShop}
        onClose={onCloseSupplyShop}
      />
    );
  }

  if (status === 'CHEST' && chestRoll) {
    return (
      <TreasureChestModal
        chest={chestRoll}
        heroColor={heroColor}
        bankTotal={saveData.bank}
        gemsTotal={saveData.gems}
        chestFeedback={chestFeedback}
        onOpenChest={onOpenChest}
        onProceed={onProceedFromChest}
      />
    );
  }

  if (status === 'SHOP') {
    return (
      <BattleShopModal
        heroColor={heroColor}
        hud={hud}
        onBuyUpgrade={onBuyUpgrade}
        onNextStage={onNextStage}
      />
    );
  }

  if (status === 'PAUSED') {
    return (
      <PauseModal
        heroColor={heroColor}
        hud={hud}
        onResume={onResumeGame}
        onRestart={onRestartRun}
        onOpenSettings={onOpenSettingsFromPause}
        onOpenRealms={onOpenRealmsFromPause}
        onExitLobby={onChooseHero}
      />
    );
  }

  if ((status === 'VICTORY' || status === 'GAME_OVER') && runSummary) {
    return (
      <VictoryDefeatModal
        outcome={status}
        summary={runSummary}
        saveData={saveData}
        onContinueVictory={onContinueVictory}
        onRetry={onRestartRun}
        onMainMenu={onChooseHero}
      />
    );
  }

  return null;
};
